import Stripe from 'stripe';
import {getStore} from '@netlify/blobs';
import {welcome} from '../lib/brief-email.mjs';
import {tiers,output,hash,read,normalize,paid,dispatch} from '../lib/payment.mjs';

const types = ['checkout.session.completed','checkout.session.async_payment_succeeded'];
export async function purchase(request,env,fetcher,openStore){
  if (request.method!=='POST' || env.CONTEXT!=='production' ||
      env.WELCOME_DELIVERY!=='enabled' || !env.STRIPE_WELCOME_WEBHOOK_SECRET)
    return output(404,'unavailable');
  let event;
  try {
    event=Stripe.webhooks.constructEvent(await request.text(),
      request.headers.get('stripe-signature'),env.STRIPE_WELCOME_WEBHOOK_SECRET);
  } catch {
    return output(400,'invalid signature');
  }
  const session=event.data?.object;
  const tier=Object.keys(tiers).find(k=>tiers[k][0]===session?.payment_link);
  if (!tier || !types.includes(event.type) || event.livemode!==true ||
      session.object!=='checkout.session' || session.payment_status!=='paid' ||
      !/^cs_live_[A-Za-z0-9]{10,150}$/.test(session.id)) return output(200,'ignored');
  if (!env.BRIEF_STRIPE_KEY || !env.RESEND_API_KEY) return output(503,'configuration incomplete');
  try {
    const store=openStore();
    const id='welcome-'+hash(session.id).toString('hex');
    if (await store.get('sent-'+id)) return output(200,'already accepted');
    const current=await read(fetcher,'https://api.stripe.com/v1/checkout/sessions/'+session.id+'?expand[]=payment_intent.latest_charge',env.BRIEF_STRIPE_KEY);
    const email=normalize(current.customer_details?.email);
    if (!paid(current,session.id,tier) || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email) ||
        normalize(session.customer_details?.email)!==email) return output(422,'payment or address needs review');
    return await dispatch({store,id,session:session.id,body:JSON.stringify(welcome(tier,email)),
      token:env.RESEND_API_KEY,fetcher,kind:'welcome'});
  } catch {
    return output(503,'delivery uncertain, retry same event');
  }
}

export default (request,context)=>{
  if (!context.deploy?.published || context.deploy.context!=='production') return output(404,'unavailable');
  return purchase(request,{...process.env,CONTEXT:context.deploy.context},fetch,
    ()=>getStore({name:'experience-mail-v1',consistency:'strong'}));
};
