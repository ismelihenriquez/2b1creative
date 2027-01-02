import promo from '../../experience/promo-config.json' with {type:'json'};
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
    const ref=hash(session.id).toString('hex');
    const id='welcome-'+ref;
    if (await store.get('sent-'+id) && await store.get('sent-team-'+ref)) return output(200,'already accepted');
    const current=await read(fetcher,'https://api.stripe.com/v1/checkout/sessions/'+session.id+'?expand[]=payment_intent.latest_charge',env.BRIEF_STRIPE_KEY);
    const email=normalize(current.customer_details?.email);
    if (!paid(current,session.id,tier) || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email) ||
        normalize(session.customer_details?.email)!==email) return output(422,'payment or address needs review');
    // One permanent payment receipt per Checkout Session, independent of mail retries.
    const key='purchase-'+ref;
    const paidAt=event.created*1000;
    if(!Number.isSafeInteger(paidAt)) return output(400,'missing event date');
    const record={tier,paidAt,usd:current.amount_total/100,
      campaign:paidAt>=Date.parse('2027-01-01T00:00:00-05:00') &&
        paidAt<Date.parse(promo.promotionDeadline) ? promo.campaign : 'review'};
    await store.setJSON(key,record,{onlyIfNew:true});
    const original=await store.get(key,{type:'json'});
    if(!original || original.tier!==tier) return output(503,'review receipt');
    const customer=welcome(tier,email);
    if(env.WELCOME_ROOT_SENDER==='verified') customer.from='2B1 Creative <hello@2b1creative.com>';
    const team={from:customer.from,to:['hello@2b1creative.com'],
      subject:'Payment received · '+tier+' · USD '+original.usd,
      text:['Stripe confirmed a '+tier+' payment from '+email+'.',
        new Date(original.paidAt).toISOString(), 'Reference '+ref, 'Campaign '+original.campaign,
        'Check this business against the shared January ledger before counting a place. Review late or excess payments manually.'].join('\n')};
    async function send(kind,mail){
      const messageId=kind+'-'+ref;
      if(await store.get('sent-'+messageId)) return output(200,'already accepted');
      return dispatch({store,id:messageId,session:session.id,body:JSON.stringify(mail),
        token:env.RESEND_API_KEY,fetcher,kind});
    }
    const results=await Promise.allSettled([send('welcome',customer),send('team',team)]);
    return results.every(r=>r.status==='fulfilled' && r.value.ok)
      ? output(200,'accepted') : output(503,'review delivery and retry same event');
  } catch {
    return output(503,'delivery uncertain, retry same event');
  }
}

export default (request,context)=>{
  if (!context.deploy?.published || context.deploy.context!=='production') return output(404,'unavailable');
  return purchase(request,{...process.env,CONTEXT:context.deploy.context},fetch,
    ()=>getStore({name:'experience-mail-v1',consistency:'strong'}));
};
