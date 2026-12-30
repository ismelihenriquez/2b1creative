const {test} = require('node:test');
const assert = require('node:assert/strict');
const {availability, packages} = require('../experience/packages.js').offer;
const config = require('../experience/promo-config.json');
const now = Date.parse('2027-01-01T04:59:59Z');
const state = change=>availability({...config,launchSpotsSold:0,additionalSpotsReleased:false,...change},now);

test('shared initial capacity counts genuine purchases',()=>{
  assert.equal(state({launchSpotsSold:3}).left,7);
  assert.equal(state({launchSpotsSold:10}).status,'sold');
});
test('five extra spots are owner-controlled and cannot extend time',()=>{
  const plus = {...config,launchSpotsSold:10,additionalSpotsReleased:true};
  assert.equal(state(plus).left,5);
  assert.equal(state({...plus,launchSpotsSold:15}).status,'sold');
  assert.equal(availability(plus,now+1000).status,'expired');
});
test('malformed data or repeated links fail closed',()=>{
  for(const data of [{launchSpotsSold:-1},{launchSpotsSold:11},{stripeLinks:{}},{stripeLinks:{...config.stripeLinks,scene:config.stripeLinks.signature}},{promotionDeadline:'invalid'}])
    assert.equal(state(data).status,'unavailable');
});
const vm = require('node:vm');
const script = require('node:fs').readFileSync(require.resolve('../experience/funnel.js'),'utf8');
async function funnel(tier, change, agreed=true) {
  let current={...config,launchSpotsSold:0,additionalSpotsReleased:false};
  const calls=[], events=[];
  const make = ()=>({querySelector:()=>({}),dataset:{},elements:{tier:{}},classList:{add(){}},replaceChildren(){},style:{setProperty(){}},
    addEventListener(type,fn){this[type]=fn;},showModal(){this.open=true;},reset(){},reportValidity(){return agreed;}});
  const selectors = {};
  const get = s=>selectors[s] ||= make();
  const button = make();
  button.dataset.tier=tier;
  const fake = {querySelector:get,querySelectorAll:s=>s==='[data-tier]'?[button]:[],createElement:make,addEventListener(){}};
  const window = {offer:{packages,availability:c=>availability(c,now)},dataLayer:events};
  vm.runInNewContext(script,{window,document:fake,AbortController,clearTimeout,setTimeout,setInterval(){},
    location:{assign:url=>calls.push(url)},fetch:async()=>({ok:true,json:async()=>current}),
    IntersectionObserver:class {observe(){}}});
  await new Promise(resolve=>setImmediate(resolve));
  button.click();
  assert.equal(calls.length,0);
  assert.equal(get('#interest').hidden,true);
  current={...current,...change};
  await get('#agreement').submit({preventDefault(){}});
  return {calls,events};
}
for (const tier of Object.keys(packages)) test(tier+' routes only its acknowledged payment, with anonymous analytics',async()=>{
  const {calls,events}=await funnel(tier);
  assert.deepEqual(calls,[config.stripeLinks[tier]]);
  assert.deepEqual(JSON.parse(JSON.stringify(events)),[{event:'checkout_started',tier}]);
  assert.deepEqual((await funnel(tier,{},false)).calls,[]);
});
test('a sellout during acknowledgment prevents checkout',async()=>{
  assert.deepEqual((await funnel('signature',{launchSpotsSold:10})).calls,[]);
});
