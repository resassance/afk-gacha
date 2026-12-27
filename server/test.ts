import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile} from 'node:fs/promises'
import {createHash,randomBytes} from 'node:crypto'
import EmbeddedPostgres from 'embedded-postgres'
import {chromium, type Page} from 'playwright-core'
import {createGame} from './index.ts'
import {story} from './economy.ts'

const key = () => randomBytes(32).toString('hex')
const fixture = JSON.parse(await readFile(new URL('../tests/legacy-v2.json',import.meta.url),'utf8'))
const saveKey = 'waifu_idle_save_v2'

test('arena', {timeout:480000},async t=>{
    const config = {user:'postgres',password:key(),port:55000+process.pid%5000}
    const databaseDir = await mkdtemp('/tmp/arena-db-')
    const postgres = new EmbeddedPostgres({...config,databaseDir,persistent:false,
        postgresFlags:['-k',databaseDir,'-h','127.0.0.1'],onLog:()=>{}})
    await postgres.initialise()
    await postgres.start()
    let vkUser = 123
    const challenges = new Map<string,string>()
    const app = await createGame({...config,host:'127.0.0.1',database:'postgres'},'12345678',async (input,init)=>{
        const url = new URL(String(input))
        assert.equal(url.origin+url.pathname,'https://id.vk.ru/oauth2/auth')
        const android=url.searchParams.get('client_id')==='54997886'
        assert.equal(url.searchParams.get('redirect_uri'),android?'vk54997886://vk.ru/blank.html':'http://localhost')
        const state=url.searchParams.get('state')!
        const verifier=url.searchParams.get('code_verifier')!
        assert.equal(createHash('sha256').update(verifier).digest('base64url'),challenges.get(state))
        assert.equal(String(init?.body),'code=synthetic')
        return Response.json({state,user_id:vkUser,access_token:'test-only'})
    })
    t.after(async ()=>{await app.close();await postgres.stop()})
    const url = await app.listen({host:'127.0.0.1',port:0})
    const api = (name:string,payload:object)=>app.inject({method:'POST',url:'/api/'+name,payload})
    await t.test('private test deployment rejects VK and unauthenticated requests',async t=>{
        const host='arena.example.org', testKey=key()
        const remote=await createGame({...config,host:'127.0.0.1',database:'postgres'},'',fetch,host,testKey)
        t.after(()=>remote.close())
        const headers={host,'x-arena-test':testKey}
        assert.equal((await remote.inject('/health')).statusCode,200)
        const start={method:'POST' as const,url:'/api/vk/start',payload:{platform:'android'}}
        assert.equal((await remote.inject({...start,headers:{host}})).statusCode,403)
        assert.equal((await remote.inject({...start,headers:{...headers,host:'localhost'}})).statusCode,403)
        assert.equal((await remote.inject({...start,headers:{...headers,origin:'https://other.example'}})).statusCode,403)
        const proxyHeaders={...headers,host:'internal','x-forwarded-host':host}
        assert.equal((await remote.inject({method:'POST',url:'/api/guest',headers:proxyHeaders,payload:{}})).statusCode,200)
        assert.equal((await remote.inject({...start,headers,payload:{platform:'web'}})).statusCode,404)
        assert.equal((await remote.inject({...start,headers})).statusCode,404)
        assert.equal((await remote.inject({url:'/vk-sdk.js',headers})).statusCode,404)
    })
    await t.test('retry, concurrent saves, reset and stale device',async ()=>{
        const {session} = (await api('guest',{})).json()
        const code = key()
        assert.equal((await api('bind',{session,code})).statusCode,200)
        assert.equal((await api('restore',{code:key()})).statusCode,401)
        const snapshot = {...fixture,saveVersion:3}
        const first = {session,revision:0,requestId:key(),snapshot}
        assert.equal((await api('save',{...first,snapshot:{...snapshot,purchases:[1]}})).statusCode,400)
        for (const res of await Promise.all([api('save',first),api('save',first)]))
            assert.deepEqual(res.json(),{revision:1})
        const remote = (await api('restore',{code})).json()
        assert.deepEqual(remote.snapshot,snapshot)
        const race = await Promise.all([session,remote.session].map(session=>api('save',{...first,session,revision:1,requestId:key()})))
        assert.deepEqual(race.map(r=>r.statusCode).sort(),[200,409])
        const reset = {session,revision:2,requestId:key(),snapshot:null}
        assert.equal((await api('save',reset)).json().revision,3)
        assert.equal((await api('save',reset)).json().revision,3)
        assert.equal((await api('save',{...first,revision:2,snapshot:{...snapshot,lastActiveAt:9e15}})).statusCode,409)
        assert.equal((await api('restore',{code})).json().snapshot,null)
    })
    await t.test('economy rejects invalid imports and unsupported increases without consuming the revision',async ()=>{
        const {session}=(await api('guest',{})).json()
        const base={...fixture,saveVersion:3,battleStage:5,savedCampState:null}
        const save=(snapshot:object|null,revision=0)=>api('save',{session,revision,requestId:key(),snapshot})
        for(const snapshot of [
            {...base,gold:1e30}, {...base,pity:60}, {...base,energy:101},
            {...base,ownedCharacters:[...base.ownedCharacters,base.ownedCharacters[0]]},
            {...base,ownedCharacters:[{...base.ownedCharacters[0],count:11}]},
            {...base,ownedCharacters:[{...base.ownedCharacters[0],baseGold:9000}]},
            {...base,ownedCharacters:[{...base.ownedCharacters[0],id:'unknown'}]},
            {...base,gearInventory:[...base.gearInventory,base.gearInventory[0]]},
            {...base,gearInventory:[{...base.gearInventory[0],bonus:100}]},
            {...base,pendingDrop:base.gearInventory[0]},
            {...base,guild:{...base.guild,marks:-1}},
            {...base,atlas:{...base.atlas,dust:1.5}},
            {...base,wishes:{...base.wishes,tickets:'1'}},
            {...base,wishes:{...base.wishes,pieces:{freya:999}}},
        ]) assert.equal((await save(snapshot)).statusCode,400)
        assert.deepEqual((await save(base)).json(),{revision:1})
        const invalid=[
            {...base,gold:base.gold+1e7,lastActiveAt:9e15},
            {...base,journey:{...base.journey,kills:1000000}},
            {...base,wishes:{...base.wishes,tickets:base.wishes.tickets+1}},
            {...base,wishes:{...base.wishes,comets:base.wishes.comets+1}},
            {...base,guild:{...base.guild,marks:base.guild.marks+1}},
            {...base,atlas:{...base.atlas,dust:base.atlas.dust+1}},
            {...base,atlas:{...base.atlas,dust:base.atlas.dust+1,shards:base.atlas.shards+1}},
            {...base,atlas:{...base.atlas,medals:{stages:5}}},
            {...base,journey:{...base.journey,completed:500}},
            {...base,journey:{...base.journey,completed:2}},
            {...base,ownedCharacters:base.ownedCharacters.map((h:object)=>({...h,count:2}))},
            {...base,atlas:{...base.atlas,daily:{...base.atlas.daily,day:9999999}}},
            {...base,atlas:{...base.atlas,chronicle:{...base.atlas.chronicle,chapter:3}}},
            {...base,atlas:{...base.atlas,chronicle:{...base.atlas.chronicle,chapter:0}}}
        ]
        assert.equal((await save({...base,wishes:{}},1)).statusCode,400)
        for(const [i,snapshot] of invalid.entries()){
            const response=await save(snapshot,1)
            assert.equal(response.statusCode,409,'invalid change '+i)
            assert.deepEqual(response.json(),{error:'invalid_progress',revision:1})
        }
        const after=(await api('current',{session})).json()
        assert.equal(after.revision,1)
        assert.deepEqual(after.snapshot,base)
        const earned=structuredClone(base)
        earned.atlas.chronicle.chapter++
        earned.wishes.tickets++
        earned.guild.marks+=20
        earned.atlas.dust+=12
        earned.atlas.shards+=12
        const claim={session,revision:1,requestId:key(),snapshot:earned}
        for(let i=0;i<2;i++)assert.deepEqual((await api('save',claim)).json(),{revision:2})
        assert.equal((await save({...earned,wishes:{...earned.wishes,tickets:earned.wishes.tickets+1}},2)).statusCode,409)
        assert.equal((await save(base,1)).statusCode,409)
        earned.journey.pulls+=2
        earned.wishes.paid+=2
        earned.wishes.comets++
        assert.equal((await save(earned,2)).statusCode,409)
        earned.gold-=200
        earned.atlas.spent+=200
        assert.deepEqual((await save(earned,2)).json(),{revision:3})
        earned.guild.marks+=15
        assert.equal((await save(earned,3)).statusCode,409)
        earned.wishes.comets--
        assert.deepEqual((await save(earned,3)).json(),{revision:4})
        earned.savedCampState={timeLeft:5,hasDroppedGear:true}
        earned.gearInventory.push({...base.gearInventory[0],instanceId:'camp-drop'})
        assert.deepEqual((await save(earned,4)).json(),{revision:5})
        earned.gearInventory.push({...base.gearInventory[0],instanceId:'camp-repeat'})
        assert.equal((await save(earned,5)).statusCode,409)
        assert.equal((await save(null,5)).statusCode,200)
    })
    await t.test('VK ID state, replay, duplicate link and new device',async ()=>{
        const guest=async ()=>(await api('guest',{})).json().session
        const start=async (session?:string,platform="web")=>{
            const {ticket,state,codeChallenge}=(await api('vk/start',{session,platform})).json()
            challenges.set(state,codeChallenge)
            return {ticket,state,code:'synthetic',device_id:'test'}
        }
        const session=await guest()
        const answer=await start(session)
        assert.equal((await api('vk/finish',{...answer,state:key()})).statusCode,401)
        assert.equal((await api('vk/finish',answer)).statusCode,401)
        assert.equal((await api('vk/finish',await start())).statusCode,404)
        const link=await start(session)
        assert.equal((await api('vk/finish',link)).statusCode,200)
        assert.equal((await api('vk/finish',link)).statusCode,401)
        assert.equal((await api('vk/finish',await start(session))).json().linked,true)
        vkUser=456
        assert.equal((await api('vk/finish',await start(session))).statusCode,409)
        vkUser=123
        const snapshot={...fixture,saveVersion:3}
        await api('save',{session,snapshot,requestId:key(),revision:0})
        const restored=(await api('vk/finish',await start(await guest()))).json()
        assert.deepEqual(restored.snapshot,snapshot)
        assert.notEqual(restored.session,session)
        assert.equal(restored.access_token,undefined)
        assert.equal((await api('vk/finish',await start(undefined,'android'))).statusCode,404)
        const code=key()
        assert.equal((await api('bind',{session,code})).statusCode,200)
        const phone=(await api('restore',{code})).json()
        vkUser=789
        assert.equal((await api('vk/finish',await start(phone.session,'android'))).json().linked,true)
        const reinstall=(await api('vk/finish',await start(await guest(),'android'))).json()
        assert.deepEqual(reinstall.snapshot,snapshot)
        assert.equal((await api('save',{session:reinstall.session,snapshot,revision:1,requestId:key()})).json().revision,2)
        assert.equal((await api('current',{session})).json().revision,2)
        vkUser=123
        assert.equal((await api('vk/finish',await start(phone.session,'android'))).statusCode,409)
    })
    await t.test('reset during transfer cannot bind an Android account',async ()=>{
        const {session}=(await api('guest',{})).json()
        const code=key()
        const authenticate=async (params:object, beforeFinish?:()=>Promise<void>)=>{
            const {ticket,state,codeChallenge}=(await api('vk/start',params)).json()
            challenges.set(state,codeChallenge)
            await beforeFinish?.()
            return api('vk/finish',{ticket,state,code:'synthetic',device_id:'test'})
        }
        vkUser=950
        assert.equal((await authenticate({session,platform:'web'})).statusCode,200)
        await api('save',{session,revision:0,requestId:key(),snapshot:{...fixture,saveVersion:3}})
        await api('bind',{session,code})
        const response=await authenticate({platform:'android',transferCode:code},async ()=>{
            assert.equal((await api('save',{session,revision:1,requestId:key(),snapshot:null})).statusCode,200)
        })
        assert.equal(response.statusCode,409)
        assert.equal((await authenticate({platform:'android'})).statusCode,404)
    })
    const browser = await chromium.launch({channel:'chrome'})
    const errors:string[]=[]
    async function device(android=false){
        const page = await browser.newPage({viewport:{width:375,height:740},reducedMotion:'reduce'})
        page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
        page.setDefaultTimeout(8000)
        page.setDefaultNavigationTimeout(30000)
        await page.context().route('https://**/*',async route=>{
            const target=new URL(route.request().url())
            if (['id.vk.ru','api.vk.ru'].includes(target.hostname) && route.request().method()==='POST') return route.fulfill({json:{response:1},
                headers:{'Access-Control-Allow-Origin':url,'Access-Control-Allow-Credentials':'true'}})
            if (target.hostname!=='id.vk.ru' || target.pathname!=='/authorize') return route.abort()
            const state=target.searchParams.get('state')!
            challenges.set(state,target.searchParams.get('code_challenge')!)
            await route.fulfill({contentType:'text/html',body:`<script>
                const state=new URLSearchParams(location.search).get('state')
                window.opener.postMessage({action:'oauth2_authorize_response'+state,
                    payload:{state,code:'synthetic',device_id:'test'}},${JSON.stringify(url)})
            </script>`})
        })
        if (android) {
            await page.route(url+'/',async route=>{
                const response=await route.fetch()
                const body=(await response.text()).replace('data-profiles="local"','data-profiles="android"')
                await route.fulfill({response,body})
            })
            await page.exposeFunction('testAuth',(state:string,challenge:string)=>{
                challenges.set(state,challenge)
                return {state,code:'synthetic',device_id:'test'}
            })
            await page.addInitScript(()=>{
                Object.assign(window,{Capacitor:{
                    getPlatform:()=>'android',
                    nativePromise:async (plugin:string,method:string,options:any)=>{
                        if(plugin==='ArenaAuth') return (window as any).testAuth(options.state,options.codeChallenge)
                        const response=await fetch(new URL(options.url).pathname,{
                            method:'POST',headers:options.headers,body:JSON.stringify(options.data)
                        })
                        return {status:response.status,data:await response.json().catch(()=>null)}
                    }
                }})
            })
        }
        await page.goto(url)
        await ready(page)
        return page
    }
    async function ready(page:Page){
        await page.waitForFunction('gameBooted')
        await page.evaluate("paused=true;byId('daily-modal').style.display='none';byId('onboarding-modal').style.display='none'")
    }
    t.after(()=>browser.close())
    await t.test('game catalog matches the server limits for heroes and relics',async ()=>{
        const page=await device()
        try {
            assert.deepEqual(await page.evaluate('story'),story)
            const catalog=await page.evaluate(`({
                ownedCharacters:Object.values(CHARACTER_BY_ID).map(h=>({...h,count:1})),
                gearInventory:Object.entries(GEAR_POOLS).flatMap(([rarity,items])=>
                    items.map(g=>({...g,rarity,instanceId:g.id,bonus:g.maxBonus})))
            })`) as object
            const {session}=(await api('guest',{})).json()
            const snapshot={...fixture,saveVersion:3,...catalog}
            assert.equal((await api('save',{session,revision:0,requestId:key(),snapshot})).statusCode,200)
        } finally {
            await page.close()
        }
    })
    await t.test('summons and exchanges sync, a rejected balance preserves both copies',async ()=>{
        const page=await device(true)
        try {
            await page.evaluate("player.gold=1e30;profileAction('sync')")
            assert.equal(await page.evaluate("profileStatus==='rejected' && !profile.pending && profile.dirty"),true)
            await page.evaluate("player.gold=1000;profileAction('sync')")
            assert.equal(await page.evaluate('profile.revision'),1)
            const session=await page.evaluate('profile.session')
            await page.evaluate("handlePulls(10);closeModal();profileAction('sync')")
            assert.equal(await page.evaluate('profileStatus'),'saved')
            const earned=(await api('current',{session})).json()
            assert.equal(earned.snapshot.wishes.comets,1)
            await page.evaluate("tradeComet();profileAction('sync')")
            const spent=(await api('current',{session})).json()
            assert.equal(spent.snapshot.wishes.comets,0)
            assert.equal(spent.snapshot.guild.marks,earned.snapshot.guild.marks+15)
            await page.evaluate("sky().comets+=10;profileAction('sync')")
            assert.equal(await page.evaluate("newerSave && profileStatus==='conflict' && sky().comets===10"),true)
            const saved=(await api('current',{session})).json()
            assert.equal(saved.revision,spent.revision)
            assert.deepEqual(saved.snapshot,spent.snapshot)
        } finally {
            await page.close()
        }
    })
    await t.test('music follows battles, respects mute and stops in the background',async ()=>{
        const page=await device(true)
        try {
            await page.evaluate("paused=false;toggleSettings()")
            await page.keyboard.press('Enter')
            const playing=(name:string)=>page.waitForFunction(`
                currentMusic===musicTracks.get('${name}') && currentMusic?.currentTime>0 &&
                !currentMusic.paused && currentMusic.loop && currentMusic.volume===player.settings.musicVolume/100 &&
                [...musicTracks.values()].filter(track=>!track.paused).length===1
            `,null,{timeout:15000})
            await playing('campaign')
            await page.click('#sound')
            assert.equal(await page.evaluate('!currentMusic.paused && !player.settings.sound'),true)
            await page.focus('#musicVolume')
            await page.keyboard.press('ArrowRight')
            assert.equal(await page.evaluate('player.settings.musicVolume'),40)
            await page.click('#music')
            assert.equal(await page.evaluate('currentMusic.paused && byId("musicVolume").disabled'),true)
            await page.click('#sound')
            await page.waitForFunction('sounds.chime.currentTime>0')
            assert.equal(await page.evaluate('currentMusic.paused && Object.values(sounds).every(s=>s.readyState>=2)'),true)
            await page.click('#music')
            await page.evaluate("toggleSettings();openHall('guild')")
            await playing('guild')
            for(const mode of ['reef','tomb','tower','raid']){
                await page.evaluate(`startRun('${mode}')`)
                await playing(mode==='reef'?'dungeon':mode)
                await page.evaluate('finishRun()')
            }
            await playing('campaign')
            await page.evaluate('window.arenaActivityPaused(true)')
            assert.equal(await page.evaluate('[...musicTracks.values(),...Object.values(sounds)].every(s=>s.paused)'),true)
            await page.evaluate('window.arenaActivityPaused(false)')
            await playing('campaign')
            await page.evaluate('pauseBattle()')
            assert.equal(await page.evaluate('currentMusic.paused'),true)
            await page.reload()
            await ready(page)
            assert.equal(await page.evaluate('player.settings.music && player.settings.musicVolume'),40)
            assert.deepEqual(errors,[])
        } finally {
            await page.close()
        }
    })
    await t.test('captain spells and goddess actions play distinct effects only when enabled',async ()=>{
        const page=await device(true)
        try {
            await page.keyboard.press('Enter')
            await page.waitForFunction('canvasVisible')
            await page.evaluate(`
                player.settings.music=false
                player.settings.auto=false
                player.ownedCharacters=Object.values(CHARACTER_BY_ID).map(h=>({...h,count:1}))
                player.lineup=['mythic_autoheal','rose','lily','aria','saya']
                currentEnemy.hp=currentEnemy.maxHp=1e9
                player.gold=200000
                paused=false
                player.squadCurrentHp=1
            `)
            await page.waitForFunction('sounds.revive?.currentTime>0')
            await page.evaluate(`
                for(const hero of [...schools.map(s=>s.heroes.split(' ')[0]),...Object.keys(signatureSpells)]){
                    player.lineup=[hero]
                    player.captain=hero
                    player.energy=100
                    castSpell()
                    stopEffects()
                }
                useMythicAbility('mythic_oneclick')
                useMythicAbility('mythic_loot')
                buyMythicArtifact('hp')
            `)
            await page.waitForFunction(`
                [...schools.map(s=>s.id),...Object.keys(signatureSpells)].every(id=>sounds['spell-'+id]?.readyState>=2) &&
                ['annihilate','fortune','relic'].every(id=>sounds[id]?.currentTime>0)
            `,null,{timeout:15000})
            assert.equal(await page.evaluate('new Set(Object.values(sounds).map(s=>s.src)).size'),24)
            assert.equal(await page.evaluate(`
                stopEffects()
                player.settings.sound=false
                currentEnemy.hp=1e9
                player.energy=100
                castSpell()
                Object.values(sounds).every(s=>s.paused)
            `),true)
        } finally {
            await page.close()
        }
    })
    await t.test('browser to Android transfer, cancel, conflicting account and clean Android sign-in',async ()=>{
        vkUser=810
        const web=await device()
        await web.evaluate(([key,data])=>{
            localStorage.setItem(key,data)
        },[saveKey,JSON.stringify({...fixture,lastActiveAt:Date.now()})])
        await web.evaluate('resettingProgress=true')
        await web.reload()
        await ready(web)
        await web.evaluate("toggleSettings();byId('profile-panel').open=true")
        await web.click('#vk-login')
        await web.waitForFunction('profile?.vk && !profileBusy')
        await web.evaluate("profileAction('bind')")
        const code=await web.evaluate('profile.code') as string
        const original=await web.evaluate('player') as typeof fixture
        await web.close()
        assert.equal((await api('vk/start',{transferCode:code,platform:'web'})).statusCode,404)
        const phone=await device(true)
        await phone.evaluate("toggleSettings();byId('profile-panel').open=true")
        await phone.click('#profile-recovery summary')
        await phone.fill('#profile-key',key())
        await phone.click('#web-transfer button')
        await phone.waitForFunction("profileStatus==='transferMissing'")
        await phone.fill('#profile-key',code)
        await phone.click('#web-transfer button')
        await phone.click('#confirm-btn-no')
        await phone.waitForFunction("profileStatus==='kept' && !profile")
        vkUser=789
        await phone.click('#web-transfer button')
        await phone.click('#confirm-btn-yes')
        await phone.waitForFunction("profileStatus==='vkConflict' && !profile")
        assert.equal(await phone.evaluate('player.battleStage'),1)
        vkUser=811
        await phone.click('#web-transfer button')
        await Promise.all([phone.waitForEvent('load',{timeout:30000}),phone.click('#confirm-btn-yes')])
        await ready(phone)
        assert.equal(await phone.evaluate('profile.vk && profile.bound && !!localStorage.getItem(SAVE_KEY+"_before_restore")'),true)
        const session=await phone.evaluate('profile.session')
        await phone.close()
        const expected=(await api('current',{session})).json().snapshot
        const clean=await device(true)
        let received
        await clean.route('**/api/vk/finish',async route=>{
            const response=await route.fetch()
            received=(await response.json()).snapshot
            await route.fulfill({response})
        })
        await clean.evaluate("toggleSettings();byId('profile-panel').open=true")
        await Promise.all([clean.waitForEvent('load',{timeout:30000}),clean.click('#vk-login')])
        await ready(clean)
        assert.deepEqual(received,expected)
        const restored=await clean.evaluate('player') as typeof fixture
        for(const field of ['battleStage','ownedCharacters','lineup','captain','gearInventory','pity','guild','atlas','journey','wishes','expedition'])
            assert.deepEqual(restored[field],original[field],field)
        assert.equal(await clean.evaluate('profile.vk'),true)
        await clean.close()
    })
    await t.test('Android to browser, both clean sign-ins, refresh and offline conflict',async ()=>{
        vkUser=910
        const phone=await device(true)
        const settings="toggleSettings();byId('profile-panel').open=true"
        await phone.evaluate("player.battleStage=8;"+settings)
        await phone.click('#vk-login')
        await phone.waitForFunction('profile?.vk && !profileBusy')
        await phone.evaluate("profileAction('bind')")
        const code=await phone.evaluate('profile.code') as string
        await phone.evaluate('clearTimeout(profileTimer)')
        vkUser=911
        const web=await device()
        await web.evaluate(settings)
        await web.click('#profile-recovery summary')
        await web.fill('#profile-key',code)
        await web.click('#web-transfer button')
        assert.match(await web.innerText('#confirm-text'),/Android.*8/)
        await Promise.all([web.waitForEvent('load',{timeout:30000}),web.click('#confirm-btn-yes')])
        await ready(web)
        assert.equal(await web.evaluate('profile.vk && player.battleStage===8'),true)
        await web.evaluate("player.battleStage=11;profileAction('sync')")
        await phone.reload()
        await ready(phone)
        assert.equal(await phone.evaluate('profile.vk && player.battleStage===11 && !newerSave'),true)
        await phone.evaluate("player.battleStage=12;profileAction('sync')")
        await Promise.all([web.waitForEvent('load',{timeout:30000}),web.evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")])
        await ready(web)
        assert.equal(await web.evaluate('player.battleStage'),12)
        await web.evaluate("player.battleStage=13;saveGame();clearTimeout(profileTimer)")
        await phone.evaluate("player.battleStage=14;profileAction('sync')")
        await web.reload()
        await ready(web)
        assert.equal(await web.evaluate("newerSave && player.battleStage===13 && profileStatus==='conflict'"),true)
        await web.close()
        await phone.close()
        for(const android of [false,true]) {
            vkUser=android?910:911
            const clean=await device(android)
            await clean.evaluate(settings)
            await Promise.all([clean.waitForEvent('load',{timeout:30000}),clean.click('#vk-login')])
            await ready(clean)
            assert.equal(await clean.evaluate('profile.vk && player.battleStage===14 && !profile.code'),true)
            await clean.close()
        }
    })
    await t.test('Android resumes before the background save response arrives',async ()=>{
        vkUser=999
        const phone=await device(true)
        try {
            await phone.evaluate("toggleSettings();byId('profile-panel').open=true")
            await phone.click('#vk-login')
            await phone.waitForFunction('profile?.vk && !profileBusy')
            await phone.evaluate("profileAction('bind')")
            const code=await phone.evaluate('profile.code') as string
            let saved!:()=>void, release!:()=>void
            const committed=new Promise<void>(resolve=>{saved=resolve})
            const released=new Promise<void>(resolve=>{release=resolve})
            await phone.route('**/api/save',async route=>{
                const response=await route.fetch()
                saved()
                await released
                await route.fulfill({response})
            },{times:1})
            await phone.evaluate("player.settings.sound=false;window.arenaActivityPaused(true)")
            await committed
            const remote=(await api('restore',{code})).json()
            assert.equal(remote.snapshot.settings.sound,false)
            remote.snapshot.settings.sound=true
            const {snapshot,revision,session}=remote
            assert.equal((await api('save',{session,revision,snapshot,requestId:key()})).statusCode,200)
            const loaded=phone.waitForEvent('load',{timeout:20000})
            await phone.evaluate("window.arenaActivityPaused(false)")
            release()
            await loaded
            await ready(phone)
            assert.equal(await phone.evaluate('player.settings.sound && !newerSave && profile.revision'),revision+1)
        } finally {
            await phone.close()
        }
    })
    await t.test('lost Android response, later Web save and local changes after upload',async ()=>{
        vkUser=1010
        const phone=await device(true)
        try {
            await phone.evaluate("toggleSettings();byId('profile-panel').open=true")
            await phone.click('#vk-login')
            await phone.waitForFunction('profile?.vk && !profileBusy')
            await phone.evaluate("profileAction('bind')")
            const code=await phone.evaluate('profile.code') as string
            for (const changed of [false,true]) {
                await phone.route('**/api/save',async route=>{
                    await route.fetch()
                    await route.abort()
                },{times:1})
                await phone.evaluate("player.settings.sound=false;profileAction('sync')")
                assert.equal(await phone.evaluate('!!profile.pending'),true)
                const {snapshot,revision,session}=(await api('restore',{code})).json()
                assert.equal(snapshot.settings.sound,false)
                assert.equal((await api('current',{session})).json().lastRequest,null)
                snapshot.settings.sound=true
                assert.equal((await api('save',{session,revision,snapshot,requestId:key()})).statusCode,200)
                if (changed) await phone.evaluate("player.journey.pulls=42;saveGame()")
                await phone.evaluate('resettingProgress=true')
                await phone.reload()
                await ready(phone)
                assert.equal(await phone.evaluate('!!profile.pending'),false)
                assert.equal(await phone.evaluate('newerSave'),changed)
                assert.equal(await phone.evaluate('player.settings.sound'),!changed)
                if (changed) assert.equal(await phone.evaluate('player.journey.pulls'),42)
            }
        } finally {
            await phone.close()
        }
    })
    await t.test('legacy backup, link, interrupted sync, clean restore and conflict',async ()=>{
        vkUser=456
        const first=await device()
        await first.evaluate("player.battleStage=7;toggleSettings();byId('profile-panel').open=true")
        await first.click('#vk-login')
        await first.waitForFunction('profile?.vk && !profileBusy')
        assert.equal(await first.isVisible('#vk-login'),false)
        assert.equal(await first.locator('dialog').count(),0)
        await first.reload()
        await ready(first)
        assert.equal(await first.evaluate("profile.vk && player.battleStage===7"),true)
        await first.close()
        const fresh=await device()
        await fresh.evaluate("toggleSettings();byId('profile-panel').open=true")
        await Promise.all([fresh.waitForEvent('load',{timeout:30000}),fresh.click('#vk-login')])
        await ready(fresh)
        assert.equal(await fresh.evaluate("profile.vk && player.battleStage===7 && !!localStorage.getItem(SAVE_KEY+'_before_restore')"),true)
        await fresh.close()
        const a=await device()
        await a.evaluate("player.journey.pulls=1;toggleSettings();byId('profile-panel').open=true")
        await a.click('#vk-login')
        await a.waitForSelector('#confirm-btn-no')
        assert.match(await a.innerText('#confirm-text'),/этап 7|stage 7/)
        await a.click('#confirm-btn-no')
        await a.waitForFunction('!profileBusy')
        assert.equal(await a.evaluate("!profile.vk && player.battleStage===1"),true)
        await a.click('#vk-login')
        await Promise.all([a.waitForEvent('load',{timeout:30000}),a.click('#confirm-btn-yes')])
        await ready(a)
        assert.equal(await a.evaluate("profile.vk && player.battleStage===7"),true)
        await a.evaluate(([key,data])=>{
            localStorage.setItem(key,'broken')
            localStorage.setItem(key+'_backup',data)
        },[saveKey,JSON.stringify({...fixture,lastActiveAt:Date.now()})])
        await a.evaluate('resettingProgress=true')
        await a.reload()
        await ready(a)
        assert.equal(await a.evaluate('recoveredProgress && chronicleReady()'),true)
        await a.evaluate("toggleSettings();byId('profile-panel').open=true;profileAction('bind')")
        const code=await a.evaluate('profile?.code') as string
        assert.equal(await a.evaluate('profile.bound'),true)
        await a.locator('#profile-panel').scrollIntoViewIfNeeded()
        assert.equal(await a.evaluate("byId('profile-panel').scrollWidth<=byId('profile-panel').clientWidth"), true)
        await a.route('**/api/save',async route=>{
            await route.fetch()
            await route.abort()
        },{times:1})
        await a.evaluate("profileAction('sync')")
        assert.equal(await a.evaluate('profileStatus'),'failed')
        await a.evaluate("profileAction('sync')")
        assert.equal(await a.evaluate('profile.revision'),3)
        const client=postgres.getPgClient()
        await client.connect()
        await client.query("UPDATE profiles SET saved_at=now()-interval '4 hours' WHERE snapshot IS NOT NULL")
        await client.end()
        const b=await device()
        await b.clock.setFixedTime(new Date())
        const recovery=b.waitForResponse(response=>response.url()===url+'/api/restore')
        await b.evaluate("toggleSettings();byId('profile-panel').open=true")
        await b.click('#profile-recovery summary')
        await b.fill('#profile-key',code)
        await b.click('#profile-restore')
        const {elapsed,snapshot}=await (await recovery).json()
        await Promise.all([b.waitForEvent('load',{timeout:30000}),b.click('#confirm-btn-yes')])
        await ready(b)
        const restored=await b.evaluate('player') as typeof fixture
        for (const field of ['ownedCharacters','lineup','captain','gearInventory','pity','guild','atlas','wishes','expedition'])
            assert.deepEqual(restored[field],await a.evaluate('player.'+field),field)
        assert.ok(elapsed>=14400 && elapsed<14700)
        const income = await b.evaluate('caravanIncome('+elapsed+').earned') as number
        assert.ok(income>0)
        assert.equal(restored.gold,snapshot.gold + income)
        assert.equal(await b.evaluate('chronicleReady()'),true)
        await b.evaluate("claimChronicle(1);claimChronicle(1);profileAction('sync')")
        assert.equal(await b.evaluate('sky().tickets'),fixture.wishes.tickets+1)
        await a.evaluate("Date.now=()=>9000000000000;profileAction('sync')")
        assert.equal(await a.evaluate('profileStatus'),'conflict')
        await a.click('#profile-sync')
        await a.click('#confirm-btn-no')
        await a.waitForFunction('!profileBusy')
        assert.equal(await a.evaluate("newerSave && profileStatus==='conflict'"),true)
        const server=(await api('restore',{code})).json()
        assert.equal(server.snapshot.wishes.tickets,fixture.wishes.tickets+1)
        assert.equal(server.snapshot.gold,restored.gold)
        await b.evaluate("profileAction('sync')")
        assert.equal((await api('restore',{code})).json().snapshot.gold,restored.gold)
        await b.route('**/api/save',async route=>{
            await route.fetch()
            await route.abort()
        },{times:1})
        await b.evaluate("eraseProgress();")
        await b.evaluate("profileAction('sync')")
        assert.equal((await api('restore',{code})).json().snapshot,null)
        await Promise.all([b.waitForEvent('load',{timeout:30000}),b.evaluate("eraseProgress()")])
        await ready(b)
        assert.equal(await b.evaluate('player.expedition == null && !profile && player.pity===0'),true)
        await b.evaluate(([key])=>{
            localStorage.setItem(key, JSON.stringify({saveVersion:99,gold:42}))
        },[saveKey])
        await b.evaluate('resettingProgress=true')
        await b.reload()
        await b.waitForFunction('unsupportedSave')
        assert.equal(await b.evaluate('JSON.parse(localStorage.waifu_idle_save_v2).saveVersion'),99)
        assert.deepEqual(errors,[])
    })
})
