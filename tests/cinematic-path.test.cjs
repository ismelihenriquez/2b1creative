const {test}=require('node:test');
const assert=require('node:assert/strict');
const {sample,titles,cuts,stops,shots,follow}=require('../experience/cinematic-path.js');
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
test('paper, column, screen match and gallery cuts are covered in either direction',()=>{
  assert.deepEqual(cuts,[.30,.52,.675,.81]);
  for(const [index,p] of cuts.entries())for(const delta of [-.00001,0,.00001]){
    const frame=sample(p+delta);assert.equal(frame.wipe,1);assert.equal(frame.cut,index)
  }
  assert.equal(sample(-1).progress,0);assert.equal(sample(2).progress,1);
  assert.equal(sample(1).wipe,0);assert.equal(sample(1).room,'gallery');
});
test('overlaps keep both shots moving, including when scrubbing in reverse',()=>{
  for(const [cut,first,second] of [[.30,1,2],[.52,3,4],[.81,5,6]]){
    const before=shots(cut-.01),half=shots(cut),after=shots(cut+.01);
    assert.equal(half.first.shot,first);
    assert.equal(half.second.shot,second);
    assert.equal(half.mix,.5);
    for(const view of ['first','second']){
      assert.ok(before[view].local<half[view].local);
      assert.ok(after[view].local>half[view].local);
    }
    assert.ok(before.mix<half.mix && half.mix<after.mix);
    assert.deepEqual(shots(cut-.01),before);
    assert.deepEqual(shots(cut,true),{first:sample(cut)});
  }
  assert.equal(shots(.675).second,undefined);
  assert.equal(shots(.675).first.shot,5);
  assert.equal(shots(.674999).first.shot,4);
  assert.ok(shots(.355).first.door>.99);
});
test('camera follows scroll consistently across refresh rates, and skips long jumps',()=>{
  for(const fps of [30,60,120]){
    let p=.4;
    for(let i=0;i<fps/5;i++)p=follow(p,.5,1/fps);
    assert.ok(Math.abs(p-(.5-.1*Math.exp(-.2/.082)))<1e-8);
    assert.ok(follow(p,.4,1/fps)<p);
    for(let i=0;i<fps;i++)p=follow(p,.5,1/fps);
    assert.equal(p,.5);
    assert.equal(follow(p,1,1/fps),1);
    assert.equal(follow(1,0,1/fps),0);
  }
});
