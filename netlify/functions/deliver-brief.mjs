import { getStore } from '@netlify/blobs';
import { timingSafeEqual } from 'node:crypto';
import { message } from '../lib/brief-email.mjs';

import {hash,tiers,output,normalize,read,paid,dispatch} from '../lib/payment.mjs';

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
    if (record.id!==submission || record.form_id!=='6b31903f9b9c72209f1cbbc7' || record.spam ||
        d['workflow-version']!=='adaptive-v1' || d['information-consent']!=='Accepted' ||
        d['scope-acknowledgment']!=='Accepted' || !Object.hasOwn(tiers,tier) ||
        !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(buyer) || buyer!==normalize(d['checkout-email']))
      return output(422,'review submission or email');
    if (!paid(payment,session,tier)) return output(422,'review payment');
    const brief=JSON.parse(d['project-brief']);
    if (brief.package?.tier!==tier || normalize(brief.contact?.email)!==buyer ||
        !brief.contact?.business || brief.review?.consent!==true || brief.review?.agreement!==true)
      return output(422,'review brief');
    const body=JSON.stringify(message(brief,tier,buyer));
    if (Buffer.byteLength(body)>350000) return output(422,'oversized brief needs manual review');

    return await dispatch({store:openStore(),id:'brief-'+submission,session,body,token:env.RESEND_API_KEY,fetcher,kind:'brief'});
  } catch {
    return output(503,'lookup or delivery uncertain, check records and retry identical IDs only');
  }
}
export default (request,context) => {
  if (!context.deploy?.published || context.deploy.context !== 'production') return output(404,'unavailable');
  return deliver(request,{...process.env,CONTEXT:context.deploy.context},fetch,()=>getStore({name:'experience-mail-v1',consistency:'strong'}));
}
