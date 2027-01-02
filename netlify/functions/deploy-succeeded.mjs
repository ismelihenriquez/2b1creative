import {getStore} from '@netlify/blobs';
import {welcome} from '../lib/brief-email.mjs';

// Temporary one-shot delivery check. No request data, Stripe calls or purchase records.
export default async function check(request,context){
  if(request.method!=='POST'||!context.deploy?.published||context.deploy.context!=='production'||
      Date.now()>Date.parse('2027-01-02T12:00:00Z')) return new Response(null,{status:404});
  const id='january-2027-welcome-inbox-check-v1';
  const store=getStore({name:'experience-mail-v1',consistency:'strong'});
  const {modified}=await store.setJSON(id,{at:Date.now()},{onlyIfNew:true});
  if(modified){
    const msg=welcome('experience','hello@2b1creative.com');
    msg.subject='[2B1 QA ONLY] '+msg.subject;
    msg.text='INTERNAL TEST ONLY - no purchase or booking.\n'+msg.text;
    msg.html=msg.html.replace(/<body[^>]*>/i,'$&<p>INTERNAL TEST ONLY - no purchase or booking.</p>');
    const result=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'error',headers:{
      Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':id
    },body:JSON.stringify(msg)});
    if(!result.ok) return new Response(null,{status:502});
  }
  return new Response(null,{status:204});
}
