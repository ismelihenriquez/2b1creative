import { getStore } from '@netlify/blobs';
import { fingerprint } from '../lib/receipt.mjs';
import { normalize,tiers } from '../lib/payment.mjs';

// Netlify's reserved, signed submission-created trigger. No email or Stripe calls here.
export async function capture(record,key,store) {
  const d=record?.data;
  if (!d || record.form_id!=='6b31903f9b9c72209f1cbbc7' || record.spam ||
      !/^[a-f0-9]{24}$/.test(record.id) || !key || key.length<32 ||
      d['workflow-version']!=='adaptive-v1' || d['information-consent']!=='Accepted' ||
      d['scope-acknowledgment']!=='Accepted' || !Object.hasOwn(tiers,d['package-reported'])) return;
  let brief;
  try { brief=JSON.parse(d['project-brief']); } catch { return; }
  if (brief?.package?.tier!==d['package-reported'] || !brief.contact?.business ||
      !brief.contact.email || normalize(brief.contact.email)!==normalize(d['checkout-email']) ||
      brief.review?.consent!==true || brief.review.agreement!==true) return;
  await store.setJSON('receipt-'+record.id,{digest:fingerprint(record.id,brief,key)},{onlyIfNew:true});
}

export default async (request,context)=>{
  if (request.method==='POST' && context.deploy?.published && context.deploy.context==='production' &&
      process.env.BRIEF_DELIVERY==='enabled') {
    const {payload}=await request.json();
    await capture(payload,process.env.BRIEF_OPERATOR_KEY,getStore({name:'experience-mail-v1',consistency:'strong'}));
  }
  return new Response(null,{status:204});
};
