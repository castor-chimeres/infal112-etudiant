const test=require('node:test')
const assert=require('node:assert/strict')
const {app}=require('../dist/app')
test('A7 démarre à zéro',async t=>{
  const api=await app()
  t.after(()=>api.close())
  const read=async()=> (await api.inject('/api/adventurers/A7/balance')).json().points
  assert.equal(await read(),0)
  const post=(quest,validationId)=>api.inject({url:'/api/quests/'+quest+'/validations',method:'POST',payload:{adventurerId:'A7',validationId}})
  assert.equal((await post(42,'V1')).json().state,'completed')
  assert.equal(await read(),50)
  assert.equal((await post(43,'V2')).statusCode,422)
  assert.equal(await read(),50)
})

