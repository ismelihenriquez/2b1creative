import { getStore } from '@netlify/blobs';
import { timingSafeEqual } from 'node:crypto';
import { message } from '../lib/brief-email.mjs';

import {hash,tiers,output,normalize,read,paid,dispatch} from '../lib/payment.mjs';

import { fingerprint } from '../lib/receipt.mjs';
export async function deliver(request, env, fetcher, openStore) {
  if (request.method !== 'POST' || env.CONTEXT !== 'production' || env.BRIEF_DELIVERY !== 'enabled' ||
      !env.BRIEF_OPERATOR_KEY || env.BRIEF_OPERATOR_KEY.length < 32 ||
      !timingSafeEqual(hash(request.headers.get('Authorization') || ''),hash('Bearer '+env.BRIEF_OPERATOR_KEY)))
    return output(404,'unavailable');
  if (!env.BRIEF_STRIPE_KEY || !env.RESEND_API_KEY)
    return output(503,'configuration incomplete');
  try {
    const {submission,session,brief:raw} = await request.json();
    if (!/^[a-f0-9]{24}$/.test(String(submission)) || typeof submission !== 'string' ||
        typeof session !== 'string' || !/^cs_live_[A-Za-z0-9]{10,150}$/.test(session)) return output(400,'invalid IDs');
    if (typeof raw!=='string' || Buffer.byteLength(raw)>350000) return output(400,'invalid brief');
    const store=openStore();
    const receipt=await store.get('receipt-'+submission,{type:'json'});
    let brief;
    try { brief=JSON.parse(raw); } catch { return output(400,'invalid brief'); }
    if (!receipt || receipt.digest!==fingerprint(submission,brief,env.BRIEF_OPERATOR_KEY))
      return output(422,'missing or mismatched form receipt, review manually');
    const payment=await read(fetcher,'https://api.stripe.com/v1/checkout/sessions/'+session+'?expand[]=payment_intent.latest_charge',env.BRIEF_STRIPE_KEY);
    const tier=brief.package.tier, buyer=normalize(payment.customer_details?.email);
    if (!Object.hasOwn(tiers,tier) || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(buyer) ||
        buyer!==normalize(brief.contact.email)) return output(422,'review submission or email');
    if (!paid(payment,session,tier)) return output(422,'review payment');
    const body=JSON.stringify(message(brief,tier,buyer));
    if (Buffer.byteLength(body)>350000) return output(422,'oversized brief needs manual review');

    return await dispatch({store,id:'brief-'+submission,session,body,token:env.RESEND_API_KEY,fetcher,kind:'brief'});
  } catch {
    return output(503,'lookup or delivery uncertain, check records and retry identical IDs only');
  }
}
export default (request,context) => {
  if (!context.deploy?.published || context.deploy.context !== 'production') return output(404,'unavailable');
  return deliver(request,{...process.env,CONTEXT:context.deploy.context},fetch,()=>getStore({name:'experience-mail-v1',consistency:'strong'}));
}
