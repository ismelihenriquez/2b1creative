import {createHash} from 'node:crypto';
export const tiers = {
  scene:['plink_1UrOeSA3UBt3n9ug0pCQC0q0',150000],
  experience:['plink_1UsUB0A3UBt3n9ug8wLMX0kT',200000],
  signature:['plink_1UsUBRA3UBt3n9ugnzOvfSFW',300000]
};
export const hash = s => createHash('sha256').update(s).digest();
export const output = (status,result) => Response.json({result},{status,headers:{'Cache-Control':'no-store'}});
export const normalize = value => typeof value === 'string' ? value.trim().toLowerCase() : '';
export const read = async (fetcher,url,token) => {
  const r = await fetcher(url,{headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(6500)});
  if (!r.ok) throw Error('lookup');
  return r.json();
};


export function paid(payment,session,tier) {
  const intent=payment.payment_intent, charge=intent?.latest_charge;
  const [link,amount]=tiers[tier];
  if (payment.id!==session || payment.livemode!==true || payment.mode!=='payment' ||
      payment.status!=='complete' || payment.payment_status!=='paid' ||
      payment.payment_link!==link || payment.currency!=='usd' || payment.amount_total!==amount ||
      intent?.status!=='succeeded' || !charge?.paid || !charge.captured || charge.disputed ||
      charge.refunded || charge.amount_refunded!==0) return false;
  return true;
}

export async function dispatch({store,id,session,body,token,fetcher,kind}) {
  // Two immutable claims cover concurrent clicks, duplicate Forms rows and payment reuse.
  // Store no brief, customer address or raw Checkout Session ID.
  const digest=hash(body+session).toString('hex');
  const key=kind+'-payment-'+hash(session).toString('hex');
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
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','Idempotency-Key':id},body
  });
  if (!response.ok) return output(502,'Resend rejected or pending, check logs then retry identical IDs');
  const sent=await response.json();
  if (!sent.id) throw Error('unknown');
  await store.setJSON('sent-'+id,{provider:sent.id,at:Date.now()},{onlyIfNew:true});
  return output(200,'accepted by Resend, verify delivery in Emails');
}
