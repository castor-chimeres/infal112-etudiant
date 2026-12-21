const test=require('node:test')
const assert=require('node:assert/strict')
const {app}=require('../dist/app')
test('A7 démarre à zéro',async t=>{
  const api=await app()
  t.after(()=>api.close())
  const read=async()=> (await api.inject('/api/adventurers/A7/balance')).json().points
  assert.equal(await read(),0)
  // TODO acceptation puis refus
})
