export type QuestCompleted = { adventurerId:string, questId:string, validationId:string }
export function accepts(event: QuestCompleted) {
  return false // TODO règle d'acceptation
}
