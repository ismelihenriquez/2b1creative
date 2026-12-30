const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {reconcile, report, scope, unsure} = require('../experience/brief-model.js').briefModel;
const page = name => readFileSync(require.resolve('../experience/'+name+'index.html'),'utf8');
const keys = a => reconcile(a).flatMap(p=>p.items.map(q=>q.key));
const contact = ['name','business','email','phone'];
test('first step is only contact info, no legacy platform or copy questionnaire',()=>{
  assert.deepEqual(reconcile({})[0].items.map(i=>i.key),contact);
  assert.doesNotMatch(page('onboarding/'), /desired-pages|copy-approach|needs-commerce/);
});
for(const [business,site,reference] of [
  [['Service-based business'],'Yes',true],[['Other'],'No',false],[['E-commerce'],'Yes',false],
  [['Software or SaaS','Service-based business'],'Yes',true],[['Personal brand or creator'],'No',false],
  [['Hospitality'],'Yes',false]
]) test('adaptive brief for '+business,()=>{
  const data={types:business,industry:'Custom',site,research:reference?'Use my website as a reference':'Use my website and my additional information',domain:'No',description:'Example',url:'https://example.com'};
  const active=keys(data);
  assert.equal(active.includes('description'),!reference);
  assert.equal(active.includes('url'),site==='Yes');
  assert.equal(active.includes('domain'),site==='No');
  assert.equal(active.includes('address'),false);
  assert.deepEqual(report(data).company.types,business);
  assert.equal(report(data).company.industry,'Custom');
});
test('priorities track real selections and custom answers',()=>{
  const a={actions:['Contact our team','Other'],actionsOther:'Visit',priority:'Visit'};
  assert.equal(report(a).actions.priority,'Visit');
  a.actions=['Book a reservation','Purchase products or services'];
  assert.ok(!report(a).actions.priority);
  assert.ok(!a.actionsOther);
  a.actions=[unsure];
  assert.equal(report(a).actions.priority,unsure);
});
test('no essay or edgy humor prompt for a professional customer granting freedom',()=>{
  const a={vision:'I have a vision',tone:['Witty'],must:'Blue',strong:'No'};
  assert.equal(report(a).limits.strong,'No');
  a.tone=['Professional'];a.vision='Surprise me!';
  assert.ok(!keys(a).includes('must'));
  assert.ok(!a.strong && !a.must);
});
test('two contacts and asset references survive serialization, hidden details are removed',()=>{
  const a={team:'Yes, I’d like to introduce someone else',contacts:[{name:'A'},{name:'B'}],permission:true,materials:[{title:'Brief'}]};
  assert.equal(report(a).team.contacts.length,2);
  a.team='No, I’ll be your primary contact';
  const saved=report(a);
  assert.equal(saved.assets.materials[0].title,'Brief');
  assert.ok(!saved.team.contacts && !saved.team.permission);
});
test('tier hint changes scope only and cannot expose scheduling',()=>{
  assert.match(scope('scene'),/14 days/);
  assert.match(scope('experience'),/14–30 days/);
  assert.match(scope('signature'),/30–45 days/);
  for(const name of ['','onboarding/','terms/','confirmed/']) assert.doesNotMatch(page(name), /calendly\.com|January 31|February 1|30–60 days|call is optional|from payment|We have your brief/i);
  assert.match(page('confirmed/'),/id="waitlist-confirmation"/);
});
test('static Netlify schema includes serialized adaptive responses and consent',()=>{
  const html=page('onboarding/');
  for(const key of ['experience-onboarding','bot-field','submission-id','project-brief','terms-version','information-consent','scope-acknowledgment','package-reported','checkout-email']) assert.ok(html.includes('name="'+key+'"'));
  assert.match(html,/data-netlify="true"/);
  assert.ok(reconcile({}).at(-1).items.every(q=>q.required));
});
