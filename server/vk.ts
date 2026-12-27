import {createHash,randomBytes} from 'node:crypto'
import type {FastifyInstance} from 'fastify'
import type pg from 'pg'
import {readFile} from 'node:fs/promises'

const androidId = '54997886'
const redirectFor = (android:boolean) => android ? 'vk'+androidId+'://vk.ru/blank.html' : 'http://localhost'
const random = () => randomBytes(32).toString('hex')
const digest = (str:string) => createHash('sha256').update(str).digest('hex')
type Attempt = {state:string,verifier:string,until:number,device?:string,transferProfile?:string,android:boolean}
type Answer = {ticket:string,state:string,code:string,device_id:string}

export async function registerVK(app:FastifyInstance,db:pg.Pool,client:string,request=fetch,androidOnly=false) {
    if (!androidOnly && !/^[1-9]\d{0,11}$/.test(client)) throw new Error('Invalid VK_APP_ID')
    await db.query(`CREATE TABLE IF NOT EXISTS vk_accounts (
        subject text PRIMARY KEY, profile bigint NOT NULL REFERENCES profiles(id)
    );
    ALTER TABLE vk_accounts ADD COLUMN IF NOT EXISTS platform text NOT NULL DEFAULT 'web';
    ALTER TABLE vk_accounts DROP CONSTRAINT IF EXISTS vk_accounts_profile_key;
    CREATE UNIQUE INDEX IF NOT EXISTS vk_profile_platform ON vk_accounts(profile,platform)`)
    const attempts = new Map<string,Attempt>()
    if (!androidOnly) {
        const sdk = await readFile(new URL('./node_modules/@vkid/sdk/dist-sdk/umd/index.js',import.meta.url))
        app.get('/vk-sdk.js',async (_,reply)=>reply.type('application/javascript').send(sdk))
    }
    const secretField = {type:'string',pattern:'^[0-9a-f]{64}$'}
    app.post<{Body:{session?:string,transferCode?:string,platform?:'android'|'web'}}>('/api/vk/start',{schema:{body:{
        type:'object',additionalProperties:false,properties:{platform:{enum:['android','web']},session:secretField,transferCode:secretField}
    }}},async (req,reply)=>{
        if (androidOnly && req.body.platform!=='android') return reply.code(400).send()
        for (const [k,v] of attempts) if (v.until<=Date.now()) attempts.delete(k)
        if (attempts.size>=256) return reply.code(429).send()
        const device = req.body.session && digest(req.body.session)
        if (device && !(await db.query('SELECT 1 FROM devices WHERE digest=$1',[device])).rowCount)
            return reply.code(401).send()
        const ticket=random(),state=random(),verifier=random()
        const android = req.body.platform==='android'
        let transfer
        if (req.body.transferCode) {
            if (!req.body.platform || device) return reply.code(400).send()
            const {rows} = await db.query(`SELECT id, snapshot->'battleStage' AS stage,
                jsonb_array_length(snapshot->'ownedCharacters') AS heroes
                FROM profiles JOIN vk_accounts ON id=profile
                WHERE recovery=$1 AND platform=$2 AND snapshot IS NOT NULL`,[digest(req.body.transferCode),android?'web':'android'])
            if (!rows.length) return reply.code(404).send()
            transfer=rows[0]
        }
        const redirectUrl = redirectFor(android)
        attempts.set(ticket,{state,verifier,device,transferProfile:transfer?.id,android,until:Date.now()+300000})
        return {ticket,state,preview:transfer && {stage:transfer.stage,heroes:transfer.heroes},app:Number(android ? androidId : client),redirectUrl,
            codeChallenge:createHash('sha256').update(verifier).digest('base64url')}
    })
    const field = {type:'string',minLength:1,maxLength:2048}
    app.post<{Body:Answer}>('/api/vk/finish',{schema:{body:{
        type:'object',additionalProperties:false,required:['ticket','state','code','device_id'],
        properties:{ticket:field,state:field,code:field,device_id:field}
    }}},async (req,reply)=>{
        const {ticket,state,code,device_id}=req.body
        const attempt=attempts.get(ticket)
        attempts.delete(ticket)
        if (!attempt || attempt.until<=Date.now() || attempt.state!==state) return reply.code(401).send()
        const platform=attempt.android ? 'android' : 'web'
        const appId=attempt.android ? androidId : client
        const redirectUrl=redirectFor(attempt.android)
        const params=new URLSearchParams({grant_type:'authorization_code',client_id:appId,redirect_uri:redirectUrl,
            code_verifier:attempt.verifier,state,device_id})
        let identity
        try {
            const res=await request('https://id.vk.ru/oauth2/auth?'+params,{
                method:'POST',body:new URLSearchParams({code}),redirect:'error',signal:AbortSignal.timeout(6000)
            })
            if (!res.ok) return reply.code(401).send()
            identity=await res.json()
        } catch {
            return reply.code(502).send()
        }
        if (!identity?.access_token || identity.state!==state || !/^[1-9]\d{0,18}$/.test(String(identity.user_id)))
            return reply.code(401).send()
        const subject=digest(appId+':'+identity.user_id)
        if (attempt.transferProfile) {
            await db.query(`INSERT INTO vk_accounts(subject,profile,platform)
                SELECT $1,id,$3 FROM profiles WHERE id=$2 AND snapshot IS NOT NULL
                ON CONFLICT DO NOTHING`,[subject,attempt.transferProfile,platform])
        }
        if (attempt.device) {
            const result=await db.query(`INSERT INTO vk_accounts(subject,profile,platform) SELECT $1,profile,$3 FROM devices WHERE digest=$2
                ON CONFLICT DO NOTHING`,[subject,attempt.device,platform])
            if (result.rowCount) return {linked:true}
            const existing=await db.query(`SELECT subject FROM vk_accounts JOIN devices USING(profile)
                WHERE digest=$1 AND platform=$2`,[attempt.device,platform])
            if (existing.rowCount) {
                if (existing.rows[0].subject===subject) return {linked:true}
                return reply.code(409).send()
            }
        }
        const session=random()
        const result=await db.query(`WITH d AS (
            INSERT INTO devices(digest,profile) SELECT $1,profile FROM vk_accounts WHERE subject=$2
                AND ($3::bigint IS NULL OR profile=$3) RETURNING profile
        ) SELECT snapshot,revision,floor(extract(epoch from now()-saved_at))::int AS elapsed
          FROM profiles JOIN d ON id=d.profile`,[digest(session),subject,attempt.transferProfile])
        if (!result.rowCount) return reply.code(attempt.transferProfile ? 409 : 404).send()
        return {session,...result.rows[0]}
    })
}
