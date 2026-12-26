import test,{before,after} from 'node:test'
import assert from 'node:assert/strict'
import {server} from '../server.mjs'
const app = server()
let base
before(async () => {
  await new Promise(resolve => app.listen(0,'127.0.0.1',resolve))
  base = 'http://127.0.0.1:' + app.address().port + '/api/'
})
after(() => app.close())
const post = data => fetch(base+'recommendations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
test('network and health',async () => {
  assert.equal((await (await fetch(base+'health')).json()).ok,true)
  assert.equal((await (await fetch(base+'network')).json()).people.length,25)
})
test('GET rankings and POST custom graph',async () => {
  const data = await (await fetch(base+'users/1/recommendations?algorithm=both')).json()
  assert.equal(data.identical,true)
  assert.deepEqual(data.bfs.rows[0],{id:6,count:4,mutual:[2,3,4,5]})
  const custom = await (await post({target:1,graph:{size:3,edges:[[1,2],[2,3]]},algorithm:'naive'})).json()
  assert.deepEqual(custom.naive.rows,[{id:3,count:1,mutual:[2]}])
})
test('new connections rerank both endpoints without altering the seed',async () => {
  for(const [target,friend] of [[1,6],[6,1]]) {
    const result = await (await post({target,additions:[[1,6]],algorithm:'both'})).json()
    assert.ok(result.identical && result.friends.includes(friend))
    assert.ok(!result.bfs.rows.some(r=>r.id===friend))
    if(target===1) assert.ok(result.bfs.rows.some(r=>r.id===16))
    assert.ok(!(await (await post({target})).json()).friends.includes(friend))
  }
})
test('validation and isolated profile',async () => {
  for(const body of [{},{target:'1'},{target:1,algorithm:'bad'},{target:1,additions:[[1,1]]},{target:1,graph:{size:1001,edges:[]}}, {target:1,graph:{size:4,edges:[[1,7]]}}]) assert.equal((await post(body)).status,400)
  assert.equal((await post({target:999})).status,404)
  assert.equal((await fetch(base+'recommendations')).status,405)
  assert.deepEqual((await (await post({target:25})).json()).bfs.rows,[])
})
