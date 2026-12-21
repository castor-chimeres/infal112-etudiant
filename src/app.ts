import Fastify from 'fastify'
import type {Pool} from 'pg'
import {accepts, QuestCompleted} from './catalogue'
import {rewards} from './rewards'

export async function app(db?:Pool) {
  const api=Fastify()
  const ledger=await rewards(db)
  const marker=process.env.MARKER || 'local'
  api.setErrorHandler((err,req,res)=>res.code((err as Error & {statusCode?:number}).statusCode===400?400:503).send({error:'request failed'}))
  api.get('/health',async()=>{
    await db?.query('SELECT 1')
    return {marker}
  })
  api.post<{Params:{questId:string},Body:Pick<QuestCompleted,'adventurerId'|'validationId'>}>('/api/quests/:questId/validations',{
    schema:{body:{type:'object',required:['adventurerId','validationId'],properties:{
      adventurerId:{type:'string',pattern:'^[A-Z][0-9]{1,10}$'},
      validationId:{type:'string',pattern:'^V[0-9]{1,10}$'}
    }}}
  },async(req,res)=>{
    const event={...req.params,adventurerId:req.body.adventurerId,validationId:req.body.validationId}
    if(!accepts(event)) return res.code(422).send({state:'refused'})
    await ledger.credit(event)
    return {state:'completed',validationId:event.validationId,...await ledger.balance(event.adventurerId)}
  })
  api.get<{Params:{id:string}}>('/api/adventurers/:id/balance',async req=>({marker,...await ledger.balance(req.params.id)}))
  return api
}
