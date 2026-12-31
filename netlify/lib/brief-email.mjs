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
  const intro = 'We verified your '+pkg.name+' payment. Here’s the brief you sent us for '+brief.contact.business+'.';
  const timing = 'Estimated delivery is '+pkg.estimate+' from your confirmed production start.';
  const next = 'Look for a separate private invitation at this email address. The mandatory onboarding call takes up to 30 minutes. Bring your questions and any missing materials. We’ll agree on direction and confirm your start after written approval.';
  const footer = 'Something changed? Reply to hello@2b1creative.com before the call. Please keep this copy private.';
  const text = ['2B1 CREATIVE   /   THE EXPERIENCE','Your project brief',intro,timing,next,
    ...sections.map(s => [s.title,...s.rows.map(([q,a])=>q+'\n'+a)].join('\n\n')),footer].join('\n\n');
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<body style="margin:0;background:#eee6da;color:#101010;font:16px/1.55 Inter,Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#fff7e7;text-align:left">
<tr><td style="background:#1254b8;color:#fff7e7;padding:32px 7%"><b style="font-size:13px;letter-spacing:2px">2B1 CREATIVE &nbsp; / &nbsp; THE EXPERIENCE</b>
<h1 style="font:900 42px/1 Anton,Impact,Arial,sans-serif;margin:34px 0 8px">YOUR PROJECT<br><i style="font:italic 54px/1 'Instrument Serif',Georgia,serif">brief.</i> <span style="color:#f2b638">✦</span></h1></td></tr>
<tr><td style="padding:26px 7%;overflow-wrap:anywhere"><b style="background:#f2b638;padding:6px 10px">${pkg.name} · Verified</b>
<p>${escape(intro)}</p><p>${timing}</p>
<div style="border-left:5px solid #ee7f9e;padding-left:16px"><b>Next up, your private call</b><br>${next}</div>
${sections.map(s=>`<h2 style="border-top:1px solid #101010;padding-top:14px;color:#1254b8;font:italic 29px Georgia,serif;margin:32px 0 12px">${escape(s.title)}</h2>${s.rows.map(([q,a])=>`<p style="margin:14px 0;word-break:break-word"><strong style="font-size:14px">${escape(q)}</strong><br>${escape(a).replace(/\r?\n/g,'<br>')}</p>`).join('')}`).join('')}
</td></tr><tr><td style="padding:24px 7%;background:#101010;color:#fff7e7">${footer}</td></tr></table></td></tr></table></body></html>`;
  return {from:'2B1 Creative <briefs@updates.2b1creative.com>',reply_to:'hello@2b1creative.com',
    to:[email],subject:'Your '+pkg.name+' brief and next steps · 2B1 Creative',text,html};
}
