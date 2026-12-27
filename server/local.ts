import {mkdir, readFile, writeFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {resolve} from 'node:path'
import EmbeddedPostgres from 'embedded-postgres'
import {createGame} from './index.ts'

process.umask(0o077)
const host = resolve('.local')
await mkdir(host,{recursive:true})
const file = resolve(host,'password')
if (!existsSync(file)) await writeFile(file,randomBytes(32).toString('hex'),{flag:'wx'})
const config = {user:'postgres',password:await readFile(file,'utf8'),port:55432}
const databaseDir = resolve(host,'db')
const db = new EmbeddedPostgres({...config,databaseDir,authMethod:'scram-sha-256',
    postgresFlags:['-k',host,'-c','listen_addresses='],onLog:()=>{}})
if (!existsSync(resolve(databaseDir,'PG_VERSION'))) await db.initialise()
await db.start()
try {
    const app = await createGame({...config,host,database:'postgres'},process.env.VK_APP_ID ?? '54997885')
    console.log(await app.listen({host:'127.0.0.1',port:3000}))
    const stop = async () => {
        await app.close()
        await db.stop()
    }
    process.once('SIGINT',stop)
    process.once('SIGTERM',stop)
} catch (error) {
    await db.stop()
    throw error
}
