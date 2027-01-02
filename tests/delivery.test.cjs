const test = require('node:test');
const assert = require('node:assert/strict');
const {report}=require('../experience/brief-model.js').briefModel;

function sample(){
  const submission='a'.repeat(24),session='cs_live_synthetic12345',email='owner@example.invalid';
  const brief=report({name:'Alex Example',business:'Paper Studio',phone:'+12025550119',email,
    types:['Service-based business'],actions:['Contact our team'],team:'Yes, I’d like to introduce someone else',
    contacts:[{name:'Sample Contact',email:'other@example.invalid',role:'Design',method:'Contact me first'}],
    permission:true,tier:'experience',agreement:true,consent:true,extra:'<script>bad()</script> & "quotes"'});
  const record={id:submission,form_id:'6b31903f9b9c72209f1cbbc7',data:{'checkout-email':email,'package-reported':'experience',
    'review-flags':'INTERNAL ONLY','workflow-version':'adaptive-v1','scope-acknowledgment':'Accepted',
    'information-consent':'Accepted','project-brief':JSON.stringify(brief)}};
  const payment={id:session,customer_details:{email},payment_link:'plink_1UsUB0A3UBt3n9ug8wLMX0kT',
    mode:'payment',status:'complete',payment_status:'paid',currency:'usd',amount_total:200000,livemode:true,
    payment_intent:{status:'succeeded',latest_charge:{paid:true,captured:true,disputed:false,refunded:false,amount_refunded:0}}};
  const env={CONTEXT:'production',BRIEF_DELIVERY:'enabled',BRIEF_OPERATOR_KEY:'x'.repeat(36),
    BRIEF_STRIPE_KEY:'mock',RESEND_API_KEY:'mock'};
  const sent=[],db=new Map(),store={get:k=>db.get(k),setJSON(k,v){if(db.has(k))return {modified:false};db.set(k,v);return {modified:true}}};
  const run=async(key=env.BRIEF_OPERATOR_KEY,status=200,raw=record.data["project-brief"],captureEvent=true)=>{
    const {capture}=await import('../netlify/functions/submission-created.mjs');
    if(captureEvent) await capture(record,env.BRIEF_OPERATOR_KEY,store);
    const {deliver}=await import('../netlify/functions/deliver-brief.mjs');
    const req=new Request('https://example.invalid/',{method:'POST',headers:{Authorization:'Bearer '+key},
      body:JSON.stringify({submission:record.id,session:payment.id,brief:raw})});
    return (await deliver(req,env,async(url,opts)=>{
      if(url.startsWith('https://api.stripe.com/'))return Response.json(payment);
      assert.equal(url,'https://api.resend.com/emails');
      sent.push(opts);return Response.json({id:'synthetic'},{status});
    },()=>store)).status;
  };
  return {run,env,record,payment,sent,db,brief};
}
module.exports={sample};
test('real questionnaire shape, verified buyer only, no internal notes or active HTML',async()=>{
  const s=sample();
  assert.equal(await s.run(),200);
  const body=JSON.parse(s.sent[0].body);
  assert.deepEqual(body.to,['owner@example.invalid']);
  assert.match(body.html,/Sample Contact/);assert.match(body.html,/14–30 days/);
  assert.match(body.html,/&lt;script&gt;/);
  assert.doesNotMatch(body.html,/<script>|INTERNAL ONLY|calendly/i);
  assert.equal(await s.run(),200);assert.equal(s.sent.length,1);
  s.record.id='b'.repeat(24);assert.equal(await s.run(),409);
  assert.doesNotMatch(JSON.stringify([...s.db]),/example.invalid|cs_live/);
});
test('preview, unauthorized, missing consent, wrong payment, amount, email or refund cannot send',async()=>{
  for(const edit of [s=>s.env.CONTEXT='deploy-preview',s=>s.record.data['information-consent']='',
    s=>s.payment.payment_status='unpaid',s=>s.payment.payment_link='wrong',s=>s.payment.currency='eur',
    s=>s.payment.amount_total=150000,s=>s.payment.customer_details.email='other@example.invalid',
    s=>s.payment.payment_intent.latest_charge.amount_refunded=1,s=>s.payment.payment_intent.latest_charge.disputed=true]){
    const s=sample();edit(s);assert.ok(await s.run()>=400);assert.equal(s.sent.length,0);
  }
  const s=sample();assert.equal(await s.run('wrong'),404);
});
test('retry is identical, ambiguous attempts stop before provider key expiry',async()=>{
  const s=sample();assert.equal(await s.run(undefined,503),502);assert.equal(await s.run(),200);
  assert.equal(s.sent[0].headers['Idempotency-Key'],s.sent[1].headers['Idempotency-Key']);
  assert.equal(s.sent[0].body,s.sent[1].body);
  const old=sample();await old.run(undefined,500);
  for(const v of old.db.values())v.at=1;
  assert.equal(await old.run(),409);assert.equal(old.sent.length,1);
});

test('welcome verifies signed paid sessions, ignores other events and deduplicates independently of briefs',async()=>{
  const {purchase}=await import('../netlify/functions/purchase-welcome.mjs');
  const {tiers}=await import('../netlify/lib/payment.mjs');
  const {webhooks}=require('stripe');
  for(const [tier,[payment_link,amount_total]] of Object.entries(tiers)){
    const s=sample(), out=[],secret='whsec_synthetic';
    Object.assign(s.payment,{payment_link,amount_total,object:'checkout.session'});
    const store={get:k=>s.db.get(k),setJSON(k,v){if(s.db.has(k))return {modified:false};s.db.set(k,v);return {modified:true}}};
    async function run(type='checkout.session.completed',key=secret,changes={}){
      const payload=JSON.stringify({type,created:1799000000,livemode:true,data:{object:{...s.payment,...changes}}});
      const signature=webhooks.generateTestHeaderString({payload,secret:key});
      const req=new Request('https://example.invalid/',{method:'POST',headers:{'stripe-signature':signature},body:payload});
      return (await purchase(req,s.env,async(url,opts)=>{
        if(url.startsWith('https://api.stripe.com/'))return Response.json(s.payment);
        assert.equal(url,'https://api.resend.com/emails');
        out.push(JSON.parse(opts.body));return Response.json({id:'test'});
      },()=>store)).status;
    }
    assert.equal(await run(),404);
    Object.assign(s.env,{WELCOME_DELIVERY:'enabled',STRIPE_WELCOME_WEBHOOK_SECRET:secret});
    assert.equal(await run(undefined,'fake'),400);
    assert.equal(await run('payment_intent.succeeded'),200);
    assert.equal(await run(undefined,secret,{payment_status:'unpaid'}),200);
    assert.equal(await run(undefined,secret,{payment_link:'unrelated'}),200);
    s.payment.payment_intent.latest_charge.refunded=true;
    assert.equal(await run(),422);
    s.payment.payment_intent.latest_charge.refunded=false;
    assert.equal(out.length,0);
    assert.equal(await run('checkout.session.async_payment_failed'),200);
    assert.equal(out.length,0);
    assert.equal(await run(tier==='scene'?'checkout.session.async_payment_succeeded':undefined),200);
    assert.equal(await run('checkout.session.async_payment_succeeded'),200);
    assert.equal(await run(),200);
    assert.equal(out.length,2);
    assert.deepEqual(out[1].to,['hello@2b1creative.com']);
    assert.equal([...s.db.keys()].filter(k=>k.startsWith('purchase-')).length,1);
    assert.match(out[1].text,/january-2027/);
    assert.deepEqual(out[0].to,['owner@example.invalid']);
    assert.ok(out[0].html.includes('onboarding/?package='+tier));
    assert.match(out[0].text,/mandatory 30-minute/);
    assert.doesNotMatch(out[0].html,/calendly|✦/i);
    assert.equal(out[0].reply_to,'hello@2b1creative.com');
    if(tier==='experience')assert.equal(await s.run(),200);
  }
});
test('receipt required, immutable and bound to original answers and form',async()=>{
  const s=sample();
  assert.equal(await s.run(undefined,200,undefined,false),422);
  const changed=JSON.stringify({...s.brief,company:{industry:'Changed'}});
  assert.equal(await s.run(undefined,200,changed),422);
  s.record.data['project-brief']=changed;
  assert.equal(await s.run(),422);
  assert.equal(s.sent.length,0);
  const other=sample();other.record.form_id='waitlist';
  assert.equal(await other.run(),422);assert.equal(other.db.size,0);
});
