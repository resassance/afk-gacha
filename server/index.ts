import {registerVK} from './vk.ts'
import {checkEconomy, economyFields, type Save} from './economy.ts'
import Fastify from 'fastify'
import pg from 'pg'
import { createHash, randomBytes } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'

const hash = (value: string) => createHash('sha256').update(value).digest('hex')
const secret = () => randomBytes(32).toString('hex')
const token = { type: 'string', pattern: '^[0-9a-f]{64}$' }
const schema = (properties: Record<string, unknown>) => ({
    body: { type: 'object', required: Object.keys(properties), properties, additionalProperties: false }
})

export async function createGame(config: pg.PoolConfig, vkAppId=process.env.VK_APP_ID, vkFetch=fetch, publicHost=process.env.ARENA_HOST, testKey=process.env.ARENA_TEST_KEY) {
    if (publicHost && (!testKey || !new RegExp(token.pattern).test(testKey))) throw new Error('Set ARENA_TEST_KEY')
    const app = Fastify({ ajv: { customOptions: { removeAdditional: false, coerceTypes: false } } })
    const db = new pg.Pool(config)
    app.addHook('onClose', async () => db.end())
    await db.query(`
        CREATE TABLE IF NOT EXISTS profiles (
            id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            recovery text UNIQUE,
            revision integer NOT NULL DEFAULT 0,
            snapshot jsonb,
            saved_at timestamptz NOT NULL DEFAULT now(),
            mutation text
        );
        CREATE TABLE IF NOT EXISTS devices (
            digest text PRIMARY KEY,
            profile bigint NOT NULL REFERENCES profiles(id)
        );
        ALTER TABLE devices ADD COLUMN IF NOT EXISTS last_request text;
        ALTER TABLE devices ADD COLUMN IF NOT EXISTS last_revision integer;
        ALTER TABLE profiles ADD COLUMN IF NOT EXISTS economy_credit jsonb`)

    app.addHook('onRequest', async (req,reply) => {
        reply.header('Cache-Control','no-store')
        if (publicHost) {
            if (req.url === '/health') return
            const host = req.headers['x-forwarded-host'] || req.hostname
            if (host!==publicHost || req.headers.origin || req.headers['x-arena-test']!==testKey) {
                console.warn('Rejected test request', {hostMismatch:host!==publicHost,origin:!!req.headers.origin,
                    keyMismatch:req.headers['x-arena-test']!==testKey})
                return reply.code(403).send()
            }
            return
        }
        const local=/^(localhost|127\.0\.0\.1)$/.test(req.hostname)
        if (!local || (req.headers.origin && req.headers.origin!=='http://'+req.host))
            return reply.code(403).send()
    })
    app.get('/health',async ()=>{await db.query('SELECT 1');return {ok:true}})
    if (publicHost) {
        if (vkAppId) await registerVK(app,db,vkAppId,vkFetch,true)
    } else {
        const root = new URL('../', import.meta.url)
        const types: Record<string,string> = {
            js:'application/javascript', css:'text/css', png:'image/png', wav:'audio/wav',
            webp:'image/webp', ttf:'font/ttf', mp3:'audio/mpeg'
        }
        for (const name of await readdir(root)) {
            if (/^[a-z-]+\.(js|css)$/.test(name) && name !== 'sw.js')
                app.get('/'+name, async (_,reply) => reply.type(types[name.split('.')[1]]).send(await readFile(new URL(name,root))))
        }
        app.get('/assets/*', async (req,reply) => {
            const path = (req.params as {'*':string})['*']
            if (!/^(world|characters|mobs|gears)\/[\w.-]+\.(png|webp|wav|ttf|mp3)$/.test(path)) return reply.code(404).send()
            return reply.type(types[path.split('.').at(-1)!]).send(await readFile(new URL('assets/'+path,root)))
        })
        let html = (await readFile(new URL('index.html',root),'utf8')).replace('<html lang="ru">','<html lang="ru" data-profiles="local" data-platform="none">')
        if (vkAppId) {
            await registerVK(app,db,vkAppId,vkFetch)
            html=html.replace('<script src="profiles.js">','<script src="/vk-sdk.js"></script><script src="profiles.js">')
        }
        app.get('/',async (_,reply)=>reply.type('text/html; charset=utf-8').send(html))
    }
    app.post('/api/guest', {schema:schema({})}, async () => {
        const session = secret()
        await db.query('WITH p AS (INSERT INTO profiles DEFAULT VALUES RETURNING id) INSERT INTO devices(digest,profile) SELECT $1,id FROM p',[hash(session)])
        return {session,revision:0}
    })
    app.post<{Body:{session:string,code:string}}>('/api/bind',{schema:schema({session:token,code:token})},async (req,reply)=>{
        const {session,code} = req.body
        const result = await db.query(`UPDATE profiles SET recovery=$1 WHERE id=(SELECT profile FROM devices WHERE digest=$2)
            AND (recovery IS NULL OR recovery=$1) RETURNING revision`,[hash(code),hash(session)])
        return result.rows[0] ?? reply.code(409).send()
    })
    app.post<{Body:{code:string}}>('/api/restore',{schema:schema({code:token})},async (req,reply)=>{
        const session = secret()
        const result = await db.query(`WITH d AS (
            INSERT INTO devices(digest,profile) SELECT $1,id FROM profiles WHERE recovery=$2 RETURNING profile
        ) SELECT snapshot,revision,extract(epoch from now()-saved_at)::int AS elapsed
          FROM profiles JOIN d ON id=d.profile`,[hash(session),hash(req.body.code)])
        if (!result.rowCount) return reply.code(401).send()
        return {session,...result.rows[0]}
    })

    app.post<{Body:{session:string}}>('/api/current',{schema:schema({session:token})},async (req,reply)=>{
        const result=await db.query(`SELECT snapshot,revision,last_request AS "lastRequest",last_revision AS "lastRevision",floor(extract(epoch from now()-saved_at))::int AS elapsed
            FROM profiles JOIN devices ON id=profile WHERE digest=$1`,[hash(req.body.session)])
        return result.rows[0] ?? reply.code(401).send()
    })

    const snapshot = {
        type:'object', additionalProperties:false,
        required:['saveVersion',...Object.keys(economyFields)],
        properties:{
            saveVersion:{const:3}, ...economyFields,
            ...Object.fromEntries(('squadCurrentHp bossWinStreak maxBossWinStreak timeAlive totalTimeAlive savedCampState goldBoostSec settings lastActiveAt captain lineup encounter expedition blessing').split(' ').map(k=>[k,{}]))
        }
    }
    const write = schema({session:token,revision:{type:'integer',minimum:0},requestId:token,snapshot:{anyOf:[snapshot,{type:'null'}]}})
    type Write = {session:string,revision:number,requestId:string,snapshot:Save|null}
    app.post<{Body:Write}>('/api/save',{schema:write},async (req,reply)=>{
        const {session,revision,snapshot} = req.body
        const mutation = hash(JSON.stringify(req.body))
        const digest = hash(session)
        let credit=null
        if(snapshot){
            const {rows:[prior]}=await db.query(`SELECT snapshot,economy_credit,
                    GREATEST(0,extract(epoch FROM now()-saved_at))::float8 AS elapsed,
                    floor(extract(epoch FROM now())/86400)::int AS today
                FROM profiles JOIN devices ON profile=id WHERE digest=$1 AND revision=$2`,[digest,revision])
            if(prior){
                credit=checkEconomy(snapshot,prior.snapshot,prior.economy_credit,prior.elapsed,prior.today)
                if(!credit){
                    if(prior.snapshot)return reply.code(409).send({error:'invalid_progress',revision})
                    return reply.code(400).send({error:'invalid_progress'})
                }
            }
        }
        const result = await db.query(`WITH saved AS (
                UPDATE profiles SET snapshot=$1, revision=revision+1, mutation=$2, saved_at=clock_timestamp(),economy_credit=$6
                WHERE id=(SELECT profile FROM devices WHERE digest=$3) AND revision=$4
                    AND ($1::jsonb IS NULL OR $6::jsonb IS NOT NULL) RETURNING revision
            )
            UPDATE devices SET last_request=$5, last_revision=saved.revision
            FROM saved WHERE digest=$3 RETURNING saved.revision`,
            [snapshot,mutation,digest,revision,req.body.requestId,credit])
        if (result.rowCount) return result.rows[0]
        const {rows:[current]} = await db.query('SELECT revision,mutation FROM profiles JOIN devices ON profile=id WHERE digest=$1',[digest])
        if (!current) return reply.code(401).send()
        if (current.mutation === mutation) return {revision:current.revision}
        return reply.code(409).send({revision:current.revision})
    })
    return app
}

if (import.meta.main) {
    const config: pg.PoolConfig = {connectionString:process.env.DATABASE_URL}
    if (process.env.ARENA_HOST) {
        if (!config.connectionString || !process.env.ARENA_DB_CA) throw new Error('Set DATABASE_URL and ARENA_DB_CA')
        const url = new URL(config.connectionString)
        url.search = ''
        config.connectionString = url.href
        config.ssl = {ca:Buffer.from(process.env.ARENA_DB_CA,'base64').toString(),rejectUnauthorized:true}
        config.max = 4
        config.connectionTimeoutMillis = 8000
    }
    const app = await createGame(config)
    console.log(await app.listen({host:process.env.HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1'),port:Number(process.env.PORT || 3000)}))
}
