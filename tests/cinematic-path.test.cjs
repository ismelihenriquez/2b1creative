const {test}=require('node:test');
const assert=require('node:assert/strict');
const {sample,titles,cuts,stops}=require('../experience/cinematic-path.js');
test('the six approved chapters progress through seven reversible shots',()=>{
  assert.equal(titles.length,6);
  const frames=Array.from({length:10001},(_,i)=>sample(i/10000));
  assert.deepEqual([...new Set(frames.map(f=>f.chapterIndex))],[0,1,2,3,4,5]);
  assert.deepEqual(stops.map(p=>sample(p).room),['home','home','studio','studio','atelier','home','gallery','gallery']);
  for(let i=10000;i>=0;i--){
    const frame=frames[i];
    assert.deepEqual(frame,sample(i/10000));
    for(const key of ['local','camera','wipe','door'])assert.ok(frame[key]>=0&&frame[key]<=1,key);
    if(i&&frame.shot===frames[i-1].shot)assert.ok(Math.abs(frame.camera-frames[i-1].camera)<.005)
  }
});
test('the entrance opens before the camera crosses it and ends on the discovery starting pose',()=>{
  assert.equal(sample(.30).door,0);assert.equal(sample(.355).door,1);
  assert.ok(sample(.40499).camera>.999);
  assert.equal(sample(.405).camera,0);
  assert.ok(Math.abs(sample(.17999).camera-sample(.18).camera)<.001);
});
test('paper, shutter, screen match and gallery cuts are covered in either direction',()=>{
  assert.deepEqual(cuts,[.30,.52,.675,.81]);
  for(const [index,p] of cuts.entries())for(const delta of [-.00001,0,.00001]){
    const frame=sample(p+delta);assert.equal(frame.wipe,1);assert.equal(frame.cut,index)
  }
  assert.equal(sample(-1).progress,0);assert.equal(sample(2).progress,1);
  assert.equal(sample(1).wipe,0);assert.equal(sample(1).room,'gallery');
});
