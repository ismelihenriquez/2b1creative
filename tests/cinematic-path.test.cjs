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
test('the page follows the scroll the same at any refresh rate, softly, and settles', () => {
  const run = (fps, seconds, state, to) => { for (let i = 0; i < fps * seconds; i++) state = follow(state, to, 1 / fps); return state; };
  const at = [30, 60, 120].map(fps => run(fps, .2, { at: 0, lead: 0 }, 100).at);
  for (const y of at) assert.ok(Math.abs(y - at[0]) < 1e-9 && y > 70 && y < 100);
  // One wheel notch moves nothing by more than a fifth of itself in a frame, where the raw scroll moves it all at once.
  let state = { at: 0, lead: 0 }, largest = 0;
  for (let i = 0; i < 60; i++) { const next = follow(state, 100, 1 / 60); assert.ok(next.at >= state.at && next.at <= 100); largest = Math.max(largest, next.at - state.at); state = next; }
  assert.ok(largest < 20, String(largest));
  assert.deepEqual(state, { at: 100, lead: 100 }, 'settled, so the loop can stop');
  assert.ok(follow({ at: 0, lead: 0 }, 5000, 1 / 60, 900).at >= 4100, 'a jump never leaves the page a screen behind');
});
