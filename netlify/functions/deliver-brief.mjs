import { getStore } from '@netlify/blobs';
import { timingSafeEqual, createHash } from 'node:crypto';
import { message } from '../lib/brief-email.mjs';

const tiers = {
  scene:['plink_1UrOeSA3UBt3n9ug0pCQC0q0',150000],
  experience:['plink_1UsUB0A3UBt3n9ug8wLMX0kT',200000],
  signature:['plink_1UsUBRA3UBt3n9ugnzOvfSFW',300000]
};
const hash = s => createHash('sha256').update(s).digest();
const output = (status,result) => Response.json({result},{status,headers:{'Cache-Control':'no-store'}});
const normalize = value => typeof value === 'string' ? value.trim().toLowerCase() : '';
const read = async (fetcher,url,token) => {
  const r = await fetcher(url,{headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(6500)});
  if (!r.ok) throw Error('lookup');
  return r.json();
};

// An operator supplies only IDs. Never accept an address, price, message or payment assertion from the browser.
export async function deliver(request, env, fetcher, openStore) {
  if (request.method !== 'POST' || env.CONTEXT !== 'production' || env.BRIEF_DELIVERY !== 'enabled' ||
      !env.BRIEF_OPERATOR_KEY || env.BRIEF_OPERATOR_KEY.length < 32 ||
      !timingSafeEqual(hash(request.headers.get('Authorization') || ''),hash('Bearer '+env.BRIEF_OPERATOR_KEY)))
    return output(404,'unavailable');
  if (!env.BRIEF_NETLIFY_TOKEN || !env.BRIEF_STRIPE_KEY || !env.RESEND_API_KEY)
    return output(503,'configuration incomplete');
  try {
    const {submission,session} = await request.json();
    if (!/^[a-f0-9]{24}$/.test(String(submission)) || typeof submission !== 'string' ||
        typeof session !== 'string' || !/^cs_live_[A-Za-z0-9]{10,150}$/.test(session)) return output(400,'invalid IDs');
    const [record,payment] = await Promise.all([
      read(fetcher,'https://api.netlify.com/api/v1/submissions/'+submission,env.BRIEF_NETLIFY_TOKEN),
      read(fetcher,'https://api.stripe.com/v1/checkout/sessions/'+session+'?expand[]=payment_intent.latest_charge',env.BRIEF_STRIPE_KEY)
    ]);
    const d=record.data, tier=d['package-reported'], buyer=normalize(payment.customer_details?.email);
    const intent=payment.payment_intent, charge=intent?.latest_charge;
    if (record.id!==submission || record.form_id!=='6b31903f9b9c72209f1cbbc7' || record.spam ||
        d['workflow-version']!=='adaptive-v1' || d['information-consent']!=='Accepted' ||
        d['scope-acknowledgment']!=='Accepted' || !Object.hasOwn(tiers,tier) ||
        !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(buyer) || buyer!==normalize(d['checkout-email']))
      return output(422,'review submission or email');
    const [link,amount]=tiers[tier];
    if (payment.id!==session || payment.livemode!==true || payment.mode!=='payment' ||
        payment.status!=='complete' || payment.payment_status!=='paid' ||
        payment.payment_link!==link || payment.currency!=='usd' || payment.amount_total!==amount ||
        intent?.status!=='succeeded' || !charge?.paid || !charge.captured || charge.disputed ||
        charge.refunded || charge.amount_refunded!==0) return output(422,'review payment');
    const brief=JSON.parse(d['project-brief']);
    if (brief.package?.tier!==tier || normalize(brief.contact?.email)!==buyer ||
        !brief.contact?.business || brief.review?.consent!==true || brief.review?.agreement!==true)
      return output(422,'review brief');
    const body=JSON.stringify(message(brief,tier,buyer));
    if (Buffer.byteLength(body)>350000) return output(422,'oversized brief needs manual review');

    // Two immutable claims cover concurrent clicks, duplicate Forms rows and payment reuse.
    // Store no brief, customer address or raw Checkout Session ID.
    const store=openStore();
    const id='brief-'+submission, digest=hash(body+session).toString('hex');
    const key='payment-'+hash(session).toString('hex');
    const claim={id,digest,at:Date.now()};
    for (const name of [key,id]) {
      const existing=await store.get(name,{type:'json'});
      if (existing && (existing.id!==id || existing.digest!==digest)) return output(409,'different claim, review manually');
    }
    for (const name of [key,id]) {
      const {modified}=await store.setJSON(name,claim,{onlyIfNew:true});
      if (!modified) {
        const first=await store.get(name,{type:'json'});
        if (first?.digest!==digest || first.id!==id) return output(409,'claim conflict');
        if (await store.get('sent-'+id)) return output(200,'already accepted');
        if (!(Date.now()-first.at < 23*3600000)) return output(409,'check Resend manually before any resend');
      }
    }
    const response=await fetcher('https://api.resend.com/emails',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(7500),
      headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':id},body
    });
    if (!response.ok) return output(502,'Resend rejected or pending, check logs then retry identical IDs');
    const sent=await response.json();
    if (!sent.id) throw Error('unknown');
    await store.setJSON('sent-'+id,{provider:sent.id,at:Date.now()},{onlyIfNew:true});
    return output(200,'accepted by Resend, verify delivery in Emails');
  } catch {
    return output(503,'lookup or delivery uncertain, check records and retry identical IDs only');
  }
}
export default (request,context) => {
  if (!context.deploy?.published || context.deploy.context !== 'production') return output(404,'unavailable');
  return deliver(request,{...process.env,CONTEXT:context.deploy.context},fetch,()=>getStore({name:'experience-mail-v1',consistency:'strong'}));
}
