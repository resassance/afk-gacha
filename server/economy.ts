const count = {type:'integer',minimum:0,maximum:Number.MAX_SAFE_INTEGER}
const coins = {...count,type:'number'}
const bounded = (maximum:number) => ({...count,maximum})
const fields = (keys:string) => Object.fromEntries(keys.split(' ').map(key=>[key,count]))
const group = (properties:Record<string,unknown>) => ({type:'object',properties,required:Object.keys(properties)})
const mapOf = (rule:object) => ({type:'object',additionalProperties:rule})
const dayKeys = ['dutyDays','delveDays','raidDays','trialDays']
const chapters = [
    [7,3,0,0,1], [14,7,2,0,1], [30,14,8,0,2],
    [60,30,0,5,2], [90,0,30,12,3], [180,100,60,30,4]
]
const guildComets = [1,1,2,2,3,4,6]
const guildMarks = [15,25,40,60,90,120,180]
const guildCoins = [1500,3000,6000,12000,22000,38000,65000]
const guildStages = [4,15,30,60,100,160,230]
const guildGoals:[string,number][]=[['bosses',1],['won',1],['towerWins',3],['parries',5],['trialsWon',1],['towerWins',15],['trialsWon',5]]
export const story:[string,number,number][]=[
    ['pulls',1,200],['kills',3,300],['skills',1,200],['equip',1,300],['bosses',1,500],['pulls',10,500],['stages',10,1000],
    ['won',1,400],['found',1,450],['upgrades',2,550],['towerWins',1,600],['raids',1,800],
    ['won',5,900],['found',3,950],['towerWins',5,1000],['shards',30,1200],['forgeCount',1,1500],
    ['upgrades',10,1800],['bosses',20,2000],['days',6,2200],['towerWins',15,2500],['found',8,3500],['parries',5,3750],['trialsWon',2,5000]
]
const medalGoals:Record<string,number[]>={
    parries:[1,5,15,50,100],trialsWon:[1,3,7,15,30],stages:[10,30,60,100,200],
    bosses:[1,10,50,100,500],collected:[5,12,18,23,28],pulls:[10,50,100,300,1000],
    won:[1,5,15,40,100],found:[1,2,4,6,8],towerWins:[1,5,15,30,60],raids:[1,3,10,25,50],
    upgrades:[1,5,20,50,100],days:[3,9,21,42,90],stars5:[1,3,10,25,50],
    spent:[500,5000,50000,500000,5000000],dutyDays:[7,21,45,90,180],delveDays:[7,14,30,60,120],
    raidDays:[5,14,28,56,90],trialDays:[3,7,14,30,60]
}
const artifactIds = ['blade','heart','gem','spark','mark','guard','ash','sun']
const heroes:Record<string,[number,number,number,number,string?]>={
    lily:[1,0.05,0.20,0.02],
    aria:[1,0.06,0.16,0.02],
    mia:[1,0.04,0.24,0.03],
    nina:[1,0.02,0.30,0.04],
    saya:[1,0.08,0.12,0.01],
    rose:[2,0.12,0.48,0.10],
    kira:[2,0.15,0.40,0.08],
    rem:[2,0.16,0.36,0.05],
    rin:[2,0.10,0.55,0.15],
    noelle:[2,0.07,0.70,0.04],
    claudia:[3,0.45,1.55,0.40],
    elena:[3,0.55,1.25,0.30],
    lucy:[3,0.35,1.75,0.55],
    asuna:[3,0.65,1.05,0.25],
    morgana:[3,0.30,2.00,0.70],
    valkyrie:[4,1.40,6.10,2.0,'double_bm'],
    selina:[4,2.10,4.40,1.5,'gold_fever'],
    aquella:[4,0.95,7.50,3.0,'ocean_wealth'],
    yolanda:[4,1.10,8.00,1.0,'fortress'],
    freya:[5,3.80,22.00,10.0,'god_blessing'],
    kaneka:[5,5.20,18.00,8.0,'overdrive'],
    esdeath:[5,4.10,26.00,15.0,'imperial_tax'],
    tiamat:[5,6.50,31.00,6.0,'dragon_rage'],
    mythic_oneclick:[6,15.0,80.0,50.0,'m_active'],
    mythic_loot:[6,12.0,90.0,60.0,'m_active'],
    mythic_autoheal:[6,10.0,150.0,40.0,'m_auto'],
    mythic_shop_bag:[6,14.0,70.0,100.0,'m_shop'],
    mythic_cdr_buff:[6,18.0,100.0,50.0,'m_buff'],
}
const heroIds=Object.keys(heroes)
const hero = group({id:{enum:heroIds},count:{...bounded(10),minimum:1},stars:{...bounded(6),minimum:1},
    baseAtk:coins,baseHp:coins,baseGold:coins})
const item = group({id:{type:'string',pattern:'^gear_[crelm][123]$'},instanceId:{type:'string',minLength:1},
    rarity:{enum:['common','rare','epic','legendary','mythic']},type:{enum:['atk','hp','gold']},bonus:coins})
const daily = group({day:count,bonus:{type:'boolean'},tasks:{type:'array',minItems:3,maxItems:3,items:group({claimed:{type:'boolean'}})}})
const chronicle = group({chapter:bounded(chapters.length),counts:mapOf(count),last:mapOf(count)})
export const economyFields = {
    gold:coins, battleStage:{...count,minimum:1}, energy:bounded(100), pity:bounded(59),
    mythicTimer:bounded(1800),mythicCooldowns:mapOf(bounded(600)),
    ownedCharacters:{type:'array',maxItems:heroIds.length,items:hero},
    gearInventory:{type:'array',maxItems:1250,items:item},
    pendingDrop:{anyOf:[item,{type:'null'}]},
    journey:group(fields('pulls kills bosses skills completed best')),
    guild:group({marks:count,claimed:bounded(7),caravan:bounded(7),workshop:bounded(7),infirmary:bounded(7)}),
    wishes:group({comets:count,tickets:bounded(13),paid:count,todayPaid:count,rare:bounded(11),pieces:mapOf(bounded(4))}),
    dailyReward:group({lastClaimDay:{type:'string',pattern:'^(?:|[0-9]{4}-[0-9]{2}-[0-9]{2})$'},streakDay:bounded(7),powerDoubles:count}),
    atlas:group({...fields('dust shards tower reef tomb raids days trialsWon parries forgeCount upgrades stars5 strength endurance'),
        spent:coins,levels:mapOf({...bounded(10),minimum:1}),medals:mapOf(bounded(5)),chronicle,daily,
        equipped:{type:'array',maxItems:2,uniqueItems:true,items:{enum:artifactIds}}})
}

type Counts=Record<string,number>
export type Save={
    gold:number
    battleStage:number
    savedCampState?:{hasDroppedGear:boolean}|null
    mythicTimer:number
    mythicCooldowns:Counts
    ownedCharacters:Array<{id:string,count:number,stars:number,baseAtk:number,baseHp:number,baseGold:number,passive?:string}>
    gearInventory:Array<{id:string,instanceId:string,rarity:string,type:string,bonus:number,level?:number,pct?:number,baseBonus?:number}>
    pendingDrop:Save['gearInventory'][number]|null
    journey:Counts
    guild:Counts
    wishes:{tickets:number,comets:number,paid:number,todayPaid:number,pieces:Counts}
    dailyReward:{lastClaimDay:string,streakDay:number,powerDoubles:number}
    atlas:{
        dust:number,shards:number,tower:number,reef:number,tomb:number,raids:number,days:number,trialsWon:number,
        forgeCount:number,spent:number,levels:Counts,medals:Counts,equipped:string[],stars5:number,parries:number,upgrades:number,
        chronicle:{chapter:number,counts:Counts,last:Counts},
        daily:{day:number,bonus:boolean,tasks:Array<{claimed:boolean}>}
    }
}

const maxBonus:Record<string,number[]> = {
    common:[.06,.15,.03],rare:[.20,.50,.10],epic:[1.1,2.8,.6],legendary:[5.5,14,3],mythic:[28,75,15]
}
const dayOf = (date:string) => date ? Date.parse(date+'T00:00:00Z')/86400000 : 0
const sum = (values:number[]) => values.reduce((a,b)=>a+b,0)

function validInventory(save:Save){
    const {ownedCharacters,gearInventory,wishes,atlas}=save
    if(new Set(ownedCharacters.map(h=>h.id)).size!==ownedCharacters.length)return false
    const items=save.pendingDrop?[...gearInventory,save.pendingDrop]:gearInventory
    if(new Set(items.map(g=>g.instanceId)).size!==items.length)return false
    for(const h of ownedCharacters){
        const [stars,atk,hp,gold,passive]=heroes[h.id]
        if(h.stars!==stars || h.baseAtk!==atk || h.baseHp!==hp || h.baseGold!==gold || h.passive!==passive)return false
        if(stars===6 && h.count!==1)return false
    }
    for(const [id,n] of Object.entries(wishes.pieces)){
        const stars=heroes[id]?.[0]
        if(n>=(stars===3?3:stars===4?5:0))return false
    }
    if(Object.keys(atlas.levels).some(id=>!artifactIds.includes(id)) || atlas.equipped.some(id=>!atlas.levels[id]))return false
    return items.every(g=>{
        const type=['atk','hp','gold'].indexOf(g.type)
        const level=g.level??0
        const max=maxBonus[g.rarity][type]
        return g.id==='gear_'+g.rarity[0]+(type+1) && Number.isInteger(level) && level>=0 && level<=5 &&
            (g.pct??0)===(g.rarity==='mythic'?[25,30,20][type]:0) && g.bonus<=max*(1+.25*level)+.00005 &&
            (g.baseBonus===undefined || (Number.isFinite(g.baseBonus) && g.baseBonus>=0 && g.baseBonus<=max))
    })
}

type Allowance={seconds:number,gold:number}
const passiveGoldPerSecond=Math.ceil((1+.9+.32*7)*1.5*2)
const initial:Allowance={seconds:2,gold:2*passiveGoldPerSecond}
const guildGains=(values:number[],before:Save,after:Save)=>sum(values.slice(before.guild.claimed,after.guild.claimed))

function chapterGains(before:Save,after:Save){
    const old=before.atlas.chronicle, next=after.atlas.chronicle
    const a=after.atlas,b=before.atlas
    const events:Counts={dutyDays:a.days-b.days,delveDays:a.reef+a.tomb-b.reef-b.tomb,
        raidDays:a.raids-b.raids,trialDays:a.trialsWon-b.trialsWon}
    if(next.chapter<old.chapter)return -1
    for(const key of dayKeys){
        const days=(next.counts[key]??0)-(old.counts[key]??0)
        const last=old.last[key]??0, current=next.last[key]??0
        if(days<0 || days>events[key] || current<last || current>after.atlas.daily.day)return -1
        if(days>0 && (current<=last || days>current-Math.max(last,before.atlas.daily.day-1)))return -1
    }
    let earned=0
    for(const goals of chapters.slice(old.chapter,next.chapter)){
        if(dayKeys.some((key,i)=>(next.counts[key]??0)<goals[i]))return -1
        earned+=goals[4]
    }
    return earned
}

function dailyGains(before:Save,after:Save){
    const old=before.atlas.daily, next=after.atlas.daily
    const days=next.day-old.day
    const tasks=after.atlas.days-before.atlas.days
    const claims=(d:typeof next)=>d.tasks.filter(t=>t.claimed).length
    if(days<0 || tasks<0 || (next.bonus && claims(next)!==3))return null
    if(!days && ((old.bonus && !next.bonus) || old.tasks.some((t,i)=>t.claimed && !next.tasks[i].claimed)))return null
    if(tasks>3*days+claims(next)-claims(old) || tasks<claims(next)-(days?0:claims(old)))return null
    const prev=dayOf(before.dailyReward.lastClaimDay), current=dayOf(after.dailyReward.lastClaimDay)
    if(!Number.isFinite(current) || current<prev)return null
    const gifts=current===prev?0:current-Math.max(prev,old.day-1)
    if(gifts<0 || (!gifts && before.dailyReward.streakDay!==after.dailyReward.streakDay))return null
    const bonus=Math.min(days+Number(next.bonus),Math.floor((tasks+claims(old))/3))-Number(old.bonus)
    const seventhDays=gifts?Math.floor((before.dailyReward.streakDay%7+gifts)/7):0
    return {tasks,bonus,gifts,seventhDays}
}

export function checkEconomy(next:Save,old:Save|null,credit:Allowance|null,elapsed:number,today:number):Allowance|null {
    const a=next.atlas, w=next.wishes, j=next.journey
    if(!validInventory(next) || w.paid>j.pulls || w.todayPaid>w.paid || j.bosses>j.kills)return null
    if(next.guild.claimed && j.best<guildStages[next.guild.claimed-1])return null
    const progress:Counts={...a.chronicle.counts,parries:a.parries,trialsWon:a.trialsWon,stages:j.best,
        kills:j.kills,skills:j.skills,shards:a.shards,forgeCount:a.forgeCount,
        bosses:j.bosses,collected:next.ownedCharacters.length,pulls:j.pulls,won:a.reef+a.tomb,
        found:Object.keys(a.levels).length,towerWins:a.tower,raids:a.raids,upgrades:a.upgrades,
        days:a.days,stars5:a.stars5,spent:a.spent}
    for(const [name,rank] of Object.entries(a.medals)){
        if(!Object.hasOwn(medalGoals,name) || (rank && !(progress[name]>=medalGoals[name][rank-1])))return null
    }
    if(a.daily.day>today+1 || !(dayOf(next.dailyReward.lastClaimDay)<=today+1))return null
    if(!old)return initial
    const b=old.atlas, prior=old.wishes
    const days=dailyGains(old,next)
    const tickets=chapterGains(old,next)
    if(!days || tickets<0 || w.tickets>prior.tickets+tickets)return null
    if(next.dailyReward.powerDoubles!==old.dailyReward.powerDoubles || next.guild.claimed<old.guild.claimed)return null
    if(['kills','bosses','completed','pulls','best','skills'].some(k=>j[k]<old.journey[k]))return null
    if(a.tower<b.tower || a.shards<b.shards || a.spent<b.spent || a.raids<b.raids || a.reef<b.reef || a.tomb<b.tomb)return null
    const pulls=j.pulls-old.journey.pulls, paid=w.paid-prior.paid
    const kills=j.kills-old.journey.kills, floors=a.tower-b.tower
    const runs=a.reef-b.reef+a.tomb-b.tomb
    const spent=a.spent-b.spent
    const beginner=Math.min(paid,Math.max(0,10-prior.paid))
    if(paid<0 || paid>pulls || spent<beginner*100+(paid-beginner)*2000 || floors+runs>kills)return null
    const raids=a.raids-b.raids
    if(a.trialsWon-b.trialsWon>runs || j.bosses-old.journey.bosses>kills || a.forgeCount<b.forgeCount)return null
    if(j.completed>story.length+6*Math.floor(j.kills/15) || j.best>Math.max(old.journey.best,old.battleStage)+2*kills)return null
    if(guildGoals.slice(old.guild.claimed,next.guild.claimed).some(([key,goal])=>progress[key]<goal))return null
    const quests=story.slice(old.journey.completed,j.completed)
    if(quests.some(([key,goal])=>key!=='equip' && progress[key]<goal))return null
    const completed=j.completed-old.journey.completed
    const questGold=sum(quests.map(q=>q[2]))+800*(completed-quests.length)
    const available=credit??initial
    const seconds=available.seconds+elapsed-Math.max(kills,raids,pulls-paid)
    if(seconds<0)return null

    const comets=Math.floor(j.pulls/10)-Math.floor(old.journey.pulls/10)+
        Math.floor(a.tower/3)-Math.floor(b.tower/3)+guildGains(guildComets,old,next)+days.bonus+2*days.seventhDays
    if(w.comets>prior.comets+comets)return null
    const medalKeys=new Set([...Object.keys(a.medals),...Object.keys(b.medals)])
    let medals=0
    for(const key of medalKeys){
        const rank=a.medals[key]??0, prev=b.medals[key]??0
        if(rank<prev)return null
        medals+=3*(rank*(rank+1)-prev*(prev+1))/2
    }
    const exchanged=prior.comets+comets-w.comets
    const marks=20*pulls+15*exchanged+15*floors+5*runs+medals+20*tickets+
        guildGains(guildMarks,old,next)+15*(days.gifts+days.bonus)
    if(next.guild.marks>old.guild.marks+marks || a.dust-b.dust>a.shards-b.shards)return null

    const marksSpent=old.guild.marks+marks-next.guild.marks
    const mythicRewards=Math.floor(elapsed/1800)+Number(next.mythicTimer<old.mythicTimer)
    const copies=Math.min(Math.floor(spent/50),Math.floor(marksSpent/15))
    const roster=new Map(next.ownedCharacters.map(h=>[h.id,h.count]))
    if(old.ownedCharacters.some(h=>(roster.get(h.id)??0)<h.count))return null
    const size=(s:Save,mythic:boolean)=>sum(s.ownedCharacters.filter(h=>(h.stars===6)===mythic).map(h=>h.count))
    if(size(next,true)-size(old,true)>mythicRewards+days.gifts)return null
    if(size(next,false)-size(old,false)>pulls+copies+exchanged+prior.tickets+tickets-w.tickets)return null
    const stage=Math.max(j.best,old.journey.best,1)
    const killGold=1000+Math.ceil((17+145*Math.log1p((stage-1)/65))*2.5*2*2.35)
    const cooldownDrops=(id:string,period:number)=>next.ownedCharacters.some(h=>h.id===id)?
        Math.floor(elapsed/period)+Number((next.mythicCooldowns[id]??0)>(old.mythicCooldowns[id]??0)):0
    const gifts=cooldownDrops('mythic_oneclick',270)+2*cooldownDrops('mythic_loot',270)+cooldownDrops('mythic_autoheal',540)
    const crafted=Math.min(a.forgeCount-b.forgeCount,Math.floor(spent/100),Math.floor(marksSpent/10))
    const stock=(s:Save)=>s.gearInventory.length+Number(!!s.pendingDrop)
    const campDrop=old.battleStage%5===0 && !old.savedCampState?.hasDroppedGear &&
        (next.battleStage!==old.battleStage || next.savedCampState?.hasDroppedGear===true)
    const camps=kills+Number(campDrop)
    const shop=next.ownedCharacters.some(h=>h.id==='mythic_shop_bag')?Math.floor(spent/120000):0
    const sold=stock(old)-stock(next)+kills+camps+crafted+days.gifts+gifts+shop
    if(sold<0)return null
    const shards=45*runs+(2+Math.floor(a.tower/5))*floors+20*raids+3*days.tasks+10*days.bonus+
        medals+12*tickets+2*completed+5*sold
    if(a.shards-b.shards>shards)return null
    const rewardGold=killGold*kills+questGold+2500*Math.max(0,sold-crafted)+Math.min(2500*crafted,spent)+3000*mythicRewards+
        200*days.tasks+25000*days.gifts+guildGains(guildCoins,old,next)
    const gold=available.gold+elapsed*passiveGoldPerSecond-Math.max(0,next.gold-old.gold+spent-rewardGold)
    if(!Number.isFinite(gold) || gold<0)return null
    return {seconds,gold}
}
