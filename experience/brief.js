(function () {
  'use strict';
  const {reconcile, report, scope, unsure, specific, contactFields} = window.briefModel;
  const {packages} = window.offer;
  const $ = selector => document.querySelector(selector);
  const form = $('#onboarding-form'), fields = $('#fields'), error = $('#wizard-error');
  const back = $('#step-back'), next = $('#step-next');
  const answers = {}, visited = new Set();
  const hint = new URLSearchParams(location.search).get('package');
  if (Object.hasOwn(packages, hint)) answers.tier = hint;
  const frames = [
    ['brief-idea','It starts with an idea.'],['brief-vision','A little inspiration.'],
    ['process-discover','Finding the direction.'],['process-create','Making it yours.'],
    ['process-refine','The finishing touches.'],['process-launch','Ready for the world.']
  ];
  const receipt = crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
  let current = 'contact', editing = false, sending = false;
  function el(tag,parent,content,cls) {
    const node = document.createElement(tag);
    if (content) node.textContent = content;
    if (cls) node.className = cls;
    parent.append(node);
    return node;
  }
  function button(parent,title,action) {
    const b = el('button',parent,title,'brief-link');
    b.type = 'button';
    b.onclick = action;
    return b;
  }
  function refresh(focusId) {
    render(false);
    document.getElementById(focusId)?.focus({preventScroll:true});
  }
  function field(parent,id,label,type,value,required,save,help) {
    const container = el('div',parent,'','field');
    const title = el('label',container,label + (required ? ' *' : ' (optional)'));
    const input = el(type==='textarea'?'textarea':type==='select'?'select':'input',container);
    input.id = id;
    title.htmlFor = id;
    if (input.tagName === 'INPUT') input.type = type;
    input.required = required;
    if (type !== 'select') input.maxLength = type === 'textarea' ? 2400 : 300;
    if (type === 'tel') input.pattern = '\\+[0-9 ()\\-]{6,24}';
    input.autocomplete = ({name:'name',business:'organization',email:'email',phone:'tel'})[id] || 'off';
    input.value = value || '';
    input.oninput = () => {input.setCustomValidity(''); save(input.value);};
    if (help) {
      el('small',container,help).id = id+'-note';
      input.setAttribute('aria-describedby',id+'-note');
    }
    return input;
  }
  function select(parent,id,label,list,value,required,save) {
    const input = field(parent,id,label,'select',value,required,save);
    input.add(new Option('Choose…',''));
    list.forEach(v=>input.add(new Option(v,v)));
    input.value = value || '';
    return input;
  }
  function repeat(q,parent) {
    const people = q.type === 'contacts';
    const records = answers[q.key] ||= people ? [{}] : [];
    records.forEach((entry,i) => {
      const box = el('fieldset',parent,'','record'), id = q.key+'-'+i;
      el('legend',box,(people?'Contact ':'Material ')+(i+1));
      if (people) {
        ['name','email','role'].forEach((key,k)=>field(box,id+key,contactFields[k],k===1?'email':'text',entry[key],true,v=>entry[key]=v,
          k===2?'For example, marketing manager, partner, developer or technical administrator.':''));
        const method = select(box,id+'method',contactFields[3],['Contact directly','Contact me first',specific],entry.method,true,v=>entry.method=v);
        method.onchange = () => { if(entry.method!==specific) delete entry.needs; refresh(method.id); };
        if(entry.method===specific) field(box,id+'needs',contactFields[4],'text',entry.needs,true,v=>entry.needs=v,'For example, domain access or brand assets.');
      } else {
        field(box,id+'title','What are you sharing?','text',entry.title,true,v=>entry.title=v);
        field(box,id+'url','Restricted link','url',entry.url,true,v=>entry.url=v);
      }
      if (!people || records.length>1) button(box,'Remove '+(people?'contact':'material'),()=>{records.splice(i,1);refresh('add-'+q.key);});
    });
    button(parent,people?'＋ Add another contact':'＋ Add a sharing link',()=>{
      records.push({});
      refresh(q.key+'-'+(records.length-1)+(people?'name':'title'));
    }).id = 'add-'+q.key;
  }
  function choices(q,parent) {
    const group = el('fieldset',parent,'','options');
    el('legend',group,q.label+(q.required?' *':' (optional)'));
    if (q.help) el('p',group,q.help,'step-note');
    const multiple = q.type === 'checkbox';
    const grid = el('div',group,'',multiple?'options-grid':'options-list');
    const labels = [];
    q.options.forEach((v,i)=>{
      const title = q.key==='tier'?packages[v].name:v;
      const label = el('label',grid);
      labels.push(label);
      const control = el('input',label);
      control.id = q.key+'-'+i;
      control.type = q.type;
      control.name = 'pick-'+q.key;
      control.value = v;
      control.checked = multiple ? !!answers[q.key]?.includes(v) : answers[q.key] === v;
      if (!multiple) control.required = q.required;
      if (q.key==='styles' && i<9) {
        const swatch=el('span',label,'Aa','style-sample sample-'+i);
        swatch.setAttribute('aria-hidden','true');
      }
      el('span',label,title);
      control.onchange = () => {
        if (!multiple) answers[q.key] = v;
        else {
          let chosen = [...(answers[q.key] || [])].filter(x=>x!==v && x!==unsure);
          if (v === unsure) chosen = [];
          if (control.checked) chosen.push(v);
          answers[q.key] = chosen;
        }
        if (q.key === 'types') {
          for (const [j,l] of labels.entries()) {
            l.querySelector('input').checked = answers.types.includes(q.options[j]);
          }
          if (v !== 'Other' && Boolean($('#typesOther')) === answers.types.includes('Other')) { reconcile(answers); return; }
        }
        refresh(control.id);
      };
    });
    if(q.key==='types') {
      const search = field(group,'type-search','Filter business types','search','',false,()=>{});
      group.insertBefore(search.parentElement,grid);
      search.oninput = () => labels.forEach((l,i)=>l.hidden = !['Other',unsure].includes(q.options[i]) && !l.querySelector('input').checked && !l.textContent.toLowerCase().includes(search.value.toLowerCase()));
    }
    if (!multiple && !q.required) button(group,'Clear choice',()=>{delete answers[q.key];refresh(q.key+'-0');});
  }
  function renderItem(q,parent) {
    const {key,label,type,help,required} = q;
    const save = v => answers[key] = v;
    if (type === 'contacts' || type === 'links') return repeat(q,parent);
    if (type === 'flag') {
      const wrap = el('label',parent,'','check-label');
      const input = el('input',wrap);
      input.type = 'checkbox';
      input.id = key;
      input.required = true;
      input.checked = !!answers[key];
      input.onchange = () => save(input.checked);
      el('span',wrap,label+' *');
    } else if(type === 'select') select(parent,key,label,q.options,answers[key],required,save);
    else if(q.options) choices(q,parent);
    else {
      const input = field(parent,key,label,type,answers[key],required,save,help);
      if(key==='actionsOther') input.oninput = () => {
        const old = answers.actionsOther || 'Other';
        save(input.value);
        const option = [...fields.querySelectorAll('[name="pick-priority"]')].find(o=>o.value===old);
        if (option) {
          option.value = input.value || 'Other';
          option.nextElementSibling.textContent = option.value;
          if(option.checked) answers.priority = option.value;
        }
      };
    }
  }
  function review(pages) {
    el('p',fields,'Open a section to check your answers or make changes.','step-note');
    const list = el('div',fields);
    list.id = 'brief-review';
    for (const page of pages.slice(0,-1)) {
      const section = el('details',list);
      el('summary',section,page.title);
      const dl = el('dl',section);
      for (const q of page.items) {
        const v = answers[q.key];
        if (!v || (Array.isArray(v) && !v.length)) continue;
        el('dt',dl,q.label);
        const display = Array.isArray(v) ? v.map(item=>typeof item==='object'?Object.values(item).join(' · '):item).join('\n') : v===true?'Yes':v;
        el('dd',dl,display);
      }
      if (!dl.children.length) el('dd',dl,'Skipped');
      button(section,'Edit '+page.title+' ↗',()=>{editing=true;go(page.id);});
    }
    el('h2',fields,'One last step before we get creative.','review-title');
    el('p',fields,'After we verify your payment, package and questionnaire, we’ll email a copy of your brief and a private invitation to your mandatory onboarding call. In up to 30 minutes we’ll explore your vision, discuss recommendations and agree on scope before design begins.','step-note');
    const link = el('a',fields,'Read service and refund terms ↗','brief-link');
    link.href='/experience/terms/';
    link.target='_blank';
    link.rel='noopener';
  }
  function go(id) {
    current = id;
    if (id==='review') editing=false;
    else { delete answers.agreement; delete answers.consent; }
    render(true);
  }
  function render(scroll) {
    const pages = reconcile(answers);
    const index = pages.findIndex(p=>p.id===current), page=pages[index];
    const final = current==='review';
    fields.replaceChildren();
    error.textContent='';
    $('legend').textContent=page.title;
    $('#step-counter').textContent='Step '+(index+1)+' of '+pages.length;
    $('#onboarding-progress').max=pages.length;
    $('#onboarding-progress').value=index+1;
    const [frame,caption] = frames[Math.floor(index*frames.length/pages.length)];
    $('.intro img').src='/experience/media/'+frame+'.webp';
    $('.intro figcaption').textContent=caption;
    if(current==='contact' && answers.tier) el('p',fields,packages[answers.tier].name+' brief · We’ll verify your package after submission.','step-note');
    if (page.note) el('p',fields,page.note,'step-note');
    if (final) review(pages);
    if(current==='branding'||current==='inspiration') {
      const materials = answers.materials?.map(m=>m.title).join(', ');
      button(fields,materials?'Reuse or edit materials · '+materials:'Add a private reference link ↗',()=>{
        returnTo = current;
        go('assets');
      });
    }
    if(final) el('p',fields,scope(answers.tier),'scope-note');
    for(const q of page.items) renderItem(q,fields);
    if(current==='package' && scope(answers.tier)) el('p',fields,scope(answers.tier),'scope-note');
    back.hidden=index===0;
    next.textContent = final?'Send My Brief ↗':returnTo?'Return →':editing?'Review changes →':current==='package'?'Review brief →':'Continue →';
    if(scroll) {
      $('legend').focus({preventScroll:true});
      $('.wizard-progress').scrollIntoView({behavior:'instant'});
    }
  }

  function invalid(page) {
    return page.items.find(q=>{
      const v = answers[q.key];
      return q.required && (!v || typeof v==='string' && !v.trim() || Array.isArray(v) && !v.length) ||
        q.options && v && ![v].flat().every(option=>q.options.includes(option));
    });
  }
  function validate(page) {
    const missing = invalid(page);
    for (const input of fields.querySelectorAll('input,select,textarea')) {
      input.setCustomValidity('');
      if (input.type==='url' && input.value) {
        if (!input.value.includes('://')) input.value='https://'+input.value;
        try {
          const u = new URL(input.value);
          if (!/^https?:$/.test(u.protocol) || u.username || u.password ||
            !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname) || /\.(local|internal|localhost)$/i.test(u.hostname) ||
            (input.id!=='url' && u.protocol!=='https:')) throw Error();
          input.dispatchEvent(new Event('input'));
        } catch { input.setCustomValidity('Enter a web address such as https://example.com without login details.'); }
      }
      if(input.type==='tel' && !/^\+[1-9]\d{6,14}$/.test(input.value.replace(/[ ()-]/g,''))) input.setCustomValidity('Include your country code, for example +1 202 555 0100.');
      if(input.required && !input.value.trim()) input.setCustomValidity('Please enter a value.');
      if (missing?.type==='checkbox' && input.name==='pick-'+missing.key && !input.closest('label').hidden) input.setCustomValidity('Choose at least one answer.');
      if(!input.checkValidity()) {
        error.textContent=input.validationMessage;
        input.focus();
        input.reportValidity();
        return false;
      }
    }
    return !missing;
  }
  let returnTo;
  back.onclick = ()=>{
    const pages = reconcile(answers);
    if(returnTo) {const page=returnTo;returnTo=null;go(page);return;}
    editing=false;
    go(pages[pages.findIndex(p=>p.id===current)-1].id);
  };
  async function send() {
    const data = new URLSearchParams();
    const flags = [];
    if(answers.tier==='scene' && answers.actions?.length>1) flags.push('Review single-page fit');
    if(answers.actions?.some(v=>/Purchase|Book|Schedule|subscription|account/.test(v))) flags.push('Discuss integration scope');
    if(answers.styles?.includes('Gamified and immersive')) flags.push('Confirm scene count');
    const values = {
      'full-name':answers.name, 'business-name':answers.business, 'checkout-email':answers.email,
      phone:answers.phone,'package-reported':answers.tier,'review-flags':flags.join(', ') || 'Confirm package fit',
      'scope-acknowledgment':'Accepted','information-consent':'Accepted',
      'submission-id':receipt,'project-brief':JSON.stringify(report(answers),null,2)
    };
    for (const input of form.querySelectorAll('[name]')) {
      if(input.name.startsWith('pick-')) continue;
      data.set(input.name,values[input.name] ?? input.value);
    }
    sending=true;
    back.disabled=next.disabled=true;
    $('.step').disabled=true;
    next.textContent='Sending…';
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(),25000);
    try {
      const response = await fetch('/', {method:'POST',body:data,signal:controller.signal});
      if(!response.ok) throw Error();
      location.replace(form.action);
    } catch {
      sending=false;
      back.disabled=next.disabled=$('.step').disabled=false;
      next.textContent='Retry sending ↗';
      error.textContent='We couldn’t confirm receipt. Your answers are still here. Check your connection and retry, or email hello@2b1creative.com with reference '+receipt+'.';
      error.focus();
    } finally {clearTimeout(timer);}
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(sending) return;
    const pages = reconcile(answers);
    const index = pages.findIndex(p=>p.id===current);
    if(!validate(pages[index])) return;
    visited.add(current);
    if(returnTo) {const page=returnTo;returnTo=null;go(page);return;}
    if(!editing && current!=='review') return go(pages[index+1].id);
    const pending = pages.slice(0,-1).find(p=>!visited.has(p.id)||invalid(p));
    if(pending) return go(pending.id);
    if(current!=='review') return go('review');
    send();
  });
  render(false);
  $('#brief-help').hidden=true;
  $('.wizard-progress').hidden=false;
  form.hidden=false;
})();
