import type {QuestCompleted} from './catalogue'
import type {Pool} from 'pg'

export async function rewards(db?:Pool) {
  const entries:QuestCompleted[]=[]
  return {
    async credit(event:QuestCompleted) {
      // TODO enregistrer le gain
    },
    async balance(id:string) {
      return {points:0, credits:0}
    }
  }
}
