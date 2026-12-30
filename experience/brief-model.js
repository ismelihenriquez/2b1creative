// One definition drives navigation, validation, review and the Netlify payload.
(function (root) {
  const {packages} = typeof module === 'object' ? require('./packages.js').offer : root.offer;
  const unsure = 'I’m not sure — guide me';
  const contactYes = 'Yes, I’d like to introduce someone else';
  const specific = 'Only for specific needs';
  const contactFields = ['Full name','Email','Role or relationship','Communication preference','Specific needs'];
  const other = 'Other';
  const text = (key,label,help='',required=false,type='text') => ({key,label,help,required,type});
  const notes = (key,label,help) => text(key,label,help,false,'textarea');
  const one = (key,label,options,help='',required=true) => ({key,label,help,type:'radio',options,required});
  const multi = (key,label,list,help='',required=true) => ({key,label,help,type:'checkbox',options:[...list.split('|'),other,unsure],required});
  const flag = (key,label) => text(key,label,'',true,'flag');
  const book = {
    'E-commerce':'What do shoppers need to know before buying?',
    Hospitality:'Think about guests, reservations and seasonal offers.',
    'Software or SaaS':'Consider a product demo or a trial.',
    'Personal brand or creator':'Think about your audience and your portfolio.',
    'Service-based business':'Consider inquiries and appointment requests.'
  };
  function scope(key) {
    const p = packages[key];
    return p ? p.name + ' · ' + p.price + ' USD. ' + p.scope + ' Estimated delivery in ' + p.estimate + ' from your confirmed production start.' : '';
  }
  function steps(a) {
    const pages = [];
    function page(id,title,fields,note='') {
      const items = fields.filter(Boolean).flatMap(q => [q, q.options?.includes(other) && a[q.key]?.includes(other) &&
        text(q.key+'Other','Your own answer','',true)]).filter(Boolean);
      pages.push({id,title,items,note});
    }
    page('contact','Let’s get to know you',[
      text('name','Full name','',true),text('business','Business name','',true),
      text('email','Email used at checkout','We’ll use it to match your purchase.',true,'email'),
      text('phone','Phone with country code','For example +1 202 555 0100',true,'tel')
    ]);
    page('team','Your project team',[
      one('team','Is there anyone else we should communicate with during your website project?',['No, I’ll be your primary contact',contactYes,'I’ll share their information on our call']),
      a.team === contactYes && text('contacts','Additional contacts','',true,'contacts'),
      a.team === contactYes && flag('permission','I have permission to share these contact details for this project.')
    ],'We’ll confirm who makes the final decisions on our call.');
    page('company','Your business',[
      multi('types','What type of business do you operate?','E-commerce|Service-based business|Software or SaaS|Physical retail|Personal brand or creator|Agency or consultancy|Real estate|Digital products or education|Hospitality|Manufacturing|Nonprofit or organization','Choose all that apply.'),
      text('industry','What industry is your business in?','For example health, beauty, food, finance or digital marketing.',true)
    ]);
    page('site','Your starting point',[
      one('site','Do you currently have a website for this business?',['Yes','No']),
      a.site === 'Yes' && text('url','Website address','Public address only, such as example.com.',true,'url'),
      a.site === 'Yes' && one('research','How would you like us to learn about your business?',['Use my website as a reference','I’ll provide the information myself','Use my website and my additional information']),
      a.site === 'Yes' && notes('change','What should we keep or change?','Content, branding, navigation, layout, features or “I’d like recommendations”.'),
      a.site === 'No' && one('domain','Have you purchased a domain?',['Yes','No','I’m not sure']),
      a.site === 'No' && a.domain === 'Yes' && text('address','Domain name')
    ]);
    if (a.site === 'No' || a.research && a.research !== 'Use my website as a reference') {
      page('background','What you offer',[
        notes('description','What does your business do?'),notes('products','Which products or services should we highlight?')
      ],'Short answers are fine. You can also share documents next or fill in the gaps on our call.');
    }
    page('assets','Your materials',[text('materials','Restricted sharing links','',false,'links')],
      'Share a company profile, pitch deck, product information, marketing materials, brand guide or moodboard once. Give hello@2b1creative.com access through Drive, Dropbox, Figma or another restricted folder. You can also share later.');
    page('audience','Your audience',[
      one('guidance','Who is your target audience?',['I can describe them',unsure]),
      a.guidance === 'I can describe them' && text('audience','Tell us about them','Businesses or consumers, ages, locations, interests, needs or problems you solve.',true),
      multi('goals','What should the website achieve?','Generate sales|Attract qualified leads|Introduce our brand|Build credibility|Grow subscriptions|Explain our services|Showcase our work')
    ]);
    const actions = (a.actions || []).map(v => v === other ? a.actionsOther || other : v);
    page('actions','The next click',[
      multi('actions','What would you like visitors to do?','Purchase products or services|Book a reservation|Schedule a meeting or consultation|Request a quote|Sign up for a subscription|Create an account|Join a newsletter|Download something|Explore our portfolio|Learn about us|Contact our team|Visit our location|Follow us on social media',
        (a.types || []).map(v=>book[v]).filter(Boolean).join(' ')),
      actions.length > 1 && one('priority','Which is the highest priority?',[...actions,unsure])
    ],'These are goals. We’ll discuss implementation on our call. Integrations and custom backend work may need a separate quote.');
    page('vision','Creative direction',[
      one('vision','How involved would you like to be?',['I have a vision','Let’s create something together','Surprise me!']),
      a.vision === 'I have a vision' && notes('must','What should we bring to life?','Share must-haves or refer to a moodboard.'),
      a.vision === 'Let’s create something together' && notes('input','Where would you like our input?')
    ]);
    page('styles','Look & feel',[multi('styles','What visual styles are you drawn to?','Minimalist|Modern and futuristic|Bold and edgy|Luxury and elegant|Playful and colorful|Gamified and immersive|Editorial and artistic|Organic and natural|Retro and nostalgic','Select any that appeal to you. These are preferences, not commitments.',false)]);
    page('voice','Brand voice',[multi('tone','If your brand were a person, how would they communicate?','Professional|Friendly|Witty|Sarcastic|Sophisticated|Playful|Bold|Rebellious|Inspirational|Educational|Conversational|Mysterious|Provocative|Raunchy|Empathetic|Authoritative|Quirky|Straightforward')]);
    const edgy = a.tone?.some(t=>['Witty','Sarcastic','Playful','Bold','Rebellious','Provocative','Raunchy','Quirky'].includes(t));
    const limit = (key,label) => ({...one(key,label,['Yes','Within reason','No','Not sure'],'',false),type:'select'});
    page('limits','How far can we push it?',[
      limit('slang','Slang or informal language'),edgy && limit('humor','Sarcasm or edgy humor'),
      edgy && limit('strong','Profanity or strong language'),edgy && limit('suggestive','Provocative humor'),
      limit('layout','Unconventional layouts'),limit('motion','Bold animations and interactions'),
      notes('avoid','Anything we should absolutely avoid?')
    ],'We’ll ask before exploring anything you leave unanswered.');
    page('inspiration','Inspiration',[
      notes('inspiration','Does anything inspire you?','Websites, brands, films, Pinterest boards or Figma references. For screenshots and moodboards, use Your materials.'),
      notes('why','What do you like about those references?')
    ],'Skip this if nothing comes to mind. We’ll use references for inspiration and create something original.');
    page('branding','Color & typography',[
      one('branding','How should we approach your brand colors and typography?',['Follow my existing brand guidelines','Build upon my existing branding','You have full creative freedom']),
      a.branding && notes('preferences',a.branding.startsWith('Follow')?'Which guidelines should we use?':a.branding.startsWith('Build')?'What stays and where can we explore?':'Any colors or type styles you love or dislike?','No technical names or color codes needed. We can discuss this on the call.')
    ],'We’ll reuse the materials you’ve shared. A full brand identity or new logo is outside the website package.');
    page('support','After launch',[
      one('support','Would you be interested in ongoing website support?',['Tell me about monthly maintenance','Occasional promotional, seasonal or business updates','I plan to manage my website independently','I’m not sure yet'],'',false),
      notes('extra','Anything else we should know?')
    ],'No commitment. Ongoing maintenance, future promotional pages, additional pages and new features are quoted separately. Signature includes 30 days of text and image changes after launch.');
    page('package','Your package',[
      one('tier','Which package did you purchase?',Object.keys(packages),'We’ll verify this against Stripe and review the fit together on our call.')
    ],'We can agree to a different package during onboarding before production, subject to capacity. Promotional pricing applies. We’ll settle the difference with a payment or partial refund.');
    page('review','Review your brief',[
      flag('agreement','I agree to the service and refund terms. I understand my package scope, revision allowance and estimated timeline. The onboarding call is mandatory. Production requires verified payment, a completed brief and call, agreed scope, written direction approval and a confirmed start.'),
      flag('consent','I agree to 2B1 Creative receiving my information through Netlify Forms and using it to manage my project and contact me about it.')
    ]);
    return pages;
  }
  function reconcile(a) {
    const active = new Set(steps(a).flatMap(p=>p.items.map(q=>q.key)));
    for (const k of Object.keys(a)) if (!active.has(k)) delete a[k];
    if (a.priority && !steps(a).find(p=>p.id==='actions').items.find(q=>q.key==='priority')?.options.includes(a.priority)) delete a.priority;
    return steps(a);
  }
  function report(a) {
    const data = {};
    for (const p of reconcile(a)) {
      const entries = {};
      for (const q of p.items) {
        const v = a[q.key];
        if (v && (!Array.isArray(v) || v.length)) entries[q.key] = v;
      }
      if (Object.keys(entries).length) data[p.id] = entries;
    }
    if (a.actions?.length === 1) data.actions.priority = a.actions[0] === other ? a.actionsOther : a.actions[0];
    return data;
  }
  root.briefModel = {steps,reconcile,report,scope,unsure,specific,contactFields};
})(typeof module === 'object' ? module.exports : window);
