import model from '../../experience/brief-model.js';
import offer from '../../experience/packages.js';

const escape = value => String(value).replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c]);

function answer(value) {
  if (Array.isArray(value)) return value.map(answer).join('\n\n');
  if (value && typeof value === 'object') return Object.entries(value)
    .map(([key,v]) => key[0].toUpperCase()+key.slice(1)+' — '+answer(v)).join('\n');
  return value === true ? 'Yes' : value === false ? 'No' : String(value ?? '');
}

export function message(brief, tier, email) {
  const pkg = offer.offer.packages[tier];
  const answers = Object.assign(Object.create(null), ...Object.values(brief));
  const pages = model.briefModel.steps(answers);
  const sections = Object.entries(brief).map(([id, fields]) => {
    const page = pages.find(p => p.id === id);
    const rows = Object.entries(fields).map(([key, v]) => [
      page?.items.find(q => q.key === key)?.label || key,
      key === 'tier' ? pkg.name : answer(v)
    ]);
    return {title:page?.title || id, rows};
  });

  const intro = 'We’ve received your onboarding form for '+brief.contact.business+'. Here’s a copy of your answers for your records.';
  const timing = 'Across our packages, delivery takes an estimated 14–45 days from your confirmed production start. Your '+pkg.name+' estimate is '+pkg.estimate+'.';
  const next = 'We’ll review your answers shortly and email you a private link to book your mandatory 30-minute onboarding call. We’ll use that time to align on your vision, answer questions and collect any missing materials before production.';
  const footer = 'Need to change an answer? Reply directly to this email. Please keep your copy private.';
  const text = ['2B1 CREATIVE  /  THE EXPERIENCE','Your onboarding brief',intro,next,timing,
    ...sections.map(s => [s.title,...s.rows.map(([q,a])=>q+'\n'+a)].join('\n\n')),footer].join('\n\n');
  const html = layout('Your onboarding brief',pkg.name+' · Form received',`
<p>${escape(intro)}</p>
<div style="border-left:4px solid #1254b8;padding-left:16px"><b>Next up, your private call</b><br>${next}</div>
<p>${timing}</p>
${sections.map(s=>`<h2 style="border-top:1px solid #101010;padding-top:14px;color:#1254b8;font:italic 29px Georgia,serif;margin:32px 0 12px">${escape(s.title)}</h2>${s.rows.map(([q,a])=>`<p style="margin:14px 0;word-break:break-word"><strong style="font-size:14px">${escape(q)}</strong><br>${escape(a).replace(/\r?\n/g,'<br>')}</p>`).join('')}`).join('')}
`,footer);
  return envelope(email,'Your '+pkg.name+' onboarding answers and next steps',text,html);
}

function envelope(email,subject,text,html){
  return {from:'2B1 Creative <briefs@updates.2b1creative.com>',reply_to:'hello@2b1creative.com',
    to:[email],subject,text,html};
}

function layout(title,badge,body,footer){
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<body style="margin:0;background:#eee6da;color:#101010;font:16px/1.55 Inter,Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#fff7e7;text-align:left">
<tr><td style="background:#1254b8;color:#fff7e7;padding:32px 7%"><b style="font-size:13px;letter-spacing:2px">2B1 CREATIVE &nbsp; / &nbsp; THE EXPERIENCE</b>
<div style="height:3px;background:#74d9df;width:50px;margin:28px 0 18px"></div>
<h1 style="font:700 35px/1.1 Inter,Arial,sans-serif;letter-spacing:-1px;margin:0">${title}</h1></td></tr>
<tr><td style="padding:26px 7%;overflow-wrap:anywhere"><b style="font:700 13px Arial,sans-serif;letter-spacing:1px;color:#1254b8;text-transform:uppercase">${badge}</b>
${body}
</td></tr><tr><td style="padding:24px 7%;background:#101010;color:#fff7e7">${footer}</td></tr></table></td></tr></table></body></html>`;
}

export function welcome(tier,email){
  const pkg=offer.offer.packages[tier];
  const url='https://www.2b1creative.com/experience/onboarding/?package='+tier;
  const intro='Thank you for choosing 2B1 Creative. Your '+pkg.name+' project is booked. We’re excited to hear the story behind your business.';
  const first='Start with your onboarding form. Tell us what you do, who you want to reach and what you’d love visitors to experience. Use the same email address you used at checkout.';
  const call='Once we review your answers, we’ll email your copy and a private invitation to book your mandatory 30-minute onboarding call. We’ll agree on the creative direction together before you approve it in writing.';
  const timing='Production opens January 4, 2027, giving everyone time to enjoy the holidays and get back to the office. We’ll confirm your individual start date after approval. Estimated delivery is '+pkg.estimate+' from that date.';
  const footer='We’re here over the holidays. If you have any questions, just reply to this email and our team will help.';
  const text=['Welcome to The Experience',intro,first,url,call,timing,footer].join('\n\n');
  const html=layout('Welcome to The Experience',pkg.name+' · Payment received',`
<p>${intro}</p><p>${first}</p>
<p style="margin:26px 0"><a href="${url}" style="display:inline-block;background:#101010;color:#fff7e7;font-weight:bold;text-decoration:none;padding:14px 19px">Complete my onboarding form ↗</a></p>
<b>Your private call</b><p style="margin-top:4px">${call}</p>
<div style="border-top:2px solid #1254b8;padding-top:16px"><b>Holiday schedule</b><p style="margin-top:4px">${timing}</p></div>
<p>Ismeli &amp; the 2B1 Creative team</p>`,footer);
  return envelope(email,'Welcome to The Experience · Your '+pkg.name+' project',text,html);
}
