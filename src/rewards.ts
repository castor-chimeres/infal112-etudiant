import type {QuestCompleted} from './catalogue'
import type {Pool} from 'pg'

export async function rewards(db?:Pool) {
  const entries:(QuestCompleted & {points:number})[]=[]
  await db?.query('CREATE TABLE IF NOT EXISTS credits (player text, quest text, validation text, points integer)')
  return {
    async credit(event:QuestCompleted) {
      const points=50
      if(db) await db.query('INSERT INTO credits VALUES ($1,$2,$3,$4)',
        [event.adventurerId,event.questId,event.validationId,points])
      else entries.push({...event,points})
    },
    async balance(id:string):Promise<{points:number,credits:number}> {
      if(db) return (await db.query('SELECT coalesce(sum(points),0)::int AS points,count(*)::int AS credits FROM credits WHERE player=$1',[id])).rows[0]
      const rows=entries.filter(e=>e.adventurerId===id)
      return {points:rows.reduce((sum,e)=>sum+e.points,0),credits:rows.length}
    }
  }
}
