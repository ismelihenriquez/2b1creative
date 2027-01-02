const {test} = require('node:test');
const assert = require('node:assert/strict');
const {availability, packages, remaining} = require('../experience/packages.js').offer;
const config = require('../experience/promo-config.json');
const end = Date.parse('2027-01-16T04:59:00Z');
const now=end-1000;
const sample={...config,mode:'manual',launchSpotsSold:0};
const state=change=>availability({...sample,...change},now);

test('January cutoff is 11:59 pm New York and stops exactly at the boundary',()=>{
  assert.equal(Date.parse(config.promotionDeadline),end);
  assert.equal(config.timeZone,'America/New_York');
  assert.equal(availability(sample,now).status,'active');
  assert.equal(availability(sample,end).status,'expired');
  assert.deepEqual(remaining(end,now),['00','00','00','01']);
  assert.deepEqual(remaining(end,end+1000),['00','00','00','00']);
  assert.deepEqual(remaining(end,end-93784000),['01','02','03','04']);
});
test('one shared capacity, historical counts separate, no unverified live count',()=>{
  assert.equal(config.history.yearEnd2026.launchSpotsSold,2);
  assert.equal(state({launchSpotsSold:14}).status,'active');
  assert.equal(state({launchSpotsSold:15}).status,'sold');
  assert.equal(state({launchSpotsSold:16}).status,'sold');
  assert.equal(state({mode:'preview'}).status,'unavailable');
  assert.equal(state({launchSpotsSold:null}).status,'unavailable');
  assert.equal(availability(sample,NaN).status,'unavailable');
});
test('malformed data or repeated links fail closed',()=>{
  for (const data of [{launchSpotsSold:-1},{launchSpots:10},{stripeLinks:{}},{stripeLinks:{...config.stripeLinks,scene:config.stripeLinks.signature}},{promotionDeadline:'invalid'}])
    assert.equal(state(data).status,'unavailable');
});
const vm = require('node:vm');
const script = require('node:fs').readFileSync(require.resolve('../experience/funnel.js'),'utf8');
async function funnel(tier, change, agreed=true, at=now) {
  let current={...sample}, clock=now;
  const calls=[], events=[];
  const make = ()=>({querySelector:()=>({}),dataset:{},elements:{tier:{}},classList:{add(){}},replaceChildren(){},style:{setProperty(){}},
    addEventListener(type,fn){this[type]=fn;},showModal(){this.open=true;},reset(){},reportValidity(){return agreed;}});
  const selectors = {};
  const get = s=>selectors[s] ||= make();
  const button = make();
  button.dataset.tier=tier;
  const fake = {documentElement:make(),querySelector:get,querySelectorAll:s=>s==='[data-tier]'?[button]:[],createElement:make,addEventListener(){}};
  const window = {addEventListener(){},offer:{packages,availability,remaining},dataLayer:events};
  vm.runInNewContext(script,{window,document:fake,AbortController,clearTimeout,setTimeout(){},setInterval(){},performance:{now:()=>0},
    location:{hostname:"www.2b1creative.com",assign:url=>calls.push(url)},fetch:async()=>({ok:true,headers:{get:k=>k==="date"?new Date(clock).toUTCString():null},json:async()=>current}),
    IntersectionObserver:class {observe(){}}});
  await new Promise(resolve=>setImmediate(resolve));
  button.click();
  assert.equal(calls.length,0);
  assert.equal(get('#interest').hidden,true);
  current={...current,...change};clock=at;
  await get('#agreement').submit({preventDefault(){}});
  return {calls,events,wait:get("#interest"),pay:get("#agreement")};
}
for (const tier of Object.keys(packages)) test(tier+' routes only its acknowledged payment, with anonymous analytics',async()=>{
  const {calls,events}=await funnel(tier);
  assert.deepEqual(calls,[config.stripeLinks[tier]]);
  assert.deepEqual(JSON.parse(JSON.stringify(events)),[{event:'checkout_started',tier}]);
  assert.deepEqual((await funnel(tier,{},false)).calls,[]);
});
test('a sellout during acknowledgment prevents checkout',async()=>{
  for (const tier of Object.keys(packages)) {
    const result=await funnel(tier,{launchSpotsSold:15});
    assert.deepEqual(result.calls,[]);
    assert.ok(result.pay.hidden && !result.wait.hidden);
    assert.equal(result.wait.elements.tier.value,tier);
    result.wait.submit();
    assert.deepEqual(JSON.parse(JSON.stringify(result.events)),[{event:'waitlist',tier}]);
  }
});

test('server cutoff at the final click switches the open modal to waitlist',async()=>{
  const result=await funnel('scene',{},true,end);
  assert.deepEqual(result.calls,[]);
  assert.ok(result.pay.hidden && !result.wait.hidden);
  assert.equal(result.wait.elements.tier.value,'scene');
});
