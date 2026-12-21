import {Pool} from 'pg'
import {app} from './app'

async function start(){
  const port=process.env.PGPORT ?? '5432'
  if(!/^\d+$/.test(port)|| +port<1 || +port>65535) throw Error()
  const db=process.env.PGHOST ? new Pool({port:+port,connectionTimeoutMillis:3000}) : undefined
  db?.on('error',()=>console.error('PostgreSQL unavailable'))
  const server=await app(db)
  await server.listen({host:'0.0.0.0',port:3000})
}
start().catch(()=>{console.error('Invalid configuration or database unavailable');process.exit(1)})
