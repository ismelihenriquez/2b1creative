(() => {
  const live = ['https://www.2b1creative.com','https://2b1creative.com'].includes(location.origin);
  if (!/^\/(?:index\.html|about(?:\.html|\/)?|(?:work|experience(?:\/terms)?)(?:\/(?:index\.html)?)?)?$/.test(location.pathname)) return;
  const key = '2b1-metrics-v1';
  const blocked = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  const read = () => { try { return localStorage.getItem(key); } catch { return null; } };
  const panel = document.createElement('aside');
  panel.setAttribute('aria-label','Analytics privacy');
  panel.style.cssText='position:fixed;z-index:10000;left:12px;bottom:clamp(78px,11vh,105px);width:min(365px,calc(100vw - 24px));max-height:60dvh;overflow:auto;box-sizing:border-box;padding:18px;background:#fff7e7;color:#101010;font:15px/1.45 Arial,sans-serif;box-shadow:0 6px 32px #0003;border:1px solid;border-radius:14px';
  panel.innerHTML='<strong>Optional analytics cookies</strong><p style="font:inherit;color:inherit;margin:8px 0 12px">With permission, Microsoft Clarity uses cookies, heatmaps and session recordings of clicks, taps and scrolling to help us improve this site. Microsoft also processes usage data. Advertising storage stays off. Change your choice in the footer. <a style="color:#1254b8;text-decoration:underline" href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noreferrer">Microsoft privacy statement</a></p>';
  const button = (label,fn) => {
    const b=document.createElement('button');
    b.type='button'; b.textContent=label;
    b.style.cssText='cursor:pointer;font:600 14px Arial;padding:12px;margin:2px;color:white;background:#1254b8;border:0;border-radius:6px;min-height:44px';
    b.onclick=fn; return b;
  };
  const settings=button('Cookie settings',()=>{ panel.hidden=false; panel.querySelector('button').focus(); });
  (document.querySelector('footer')||document.body).append(settings);
  let active=false;
  function event(name) {
    if (active) try { window.clarity('event',name); } catch {}
  }
  // Only fixed campaign vocabulary can reach Clarity, even inside a valid UTM.
  function campaign() {
    if (location.hash && !/^#(close|gap|hero|how|machine|main|offer|offers|promise|proof|questionnaire|questions|services|showroom|top)$/.test(location.hash)) return;
    if (document.referrer) {
      const r=new URL(document.referrer);
      if (r.search || r.hash || r.username || r.password || /(^|\.)stripe\.com$/i.test(r.hostname) ||
          (r.pathname!=='/' && (r.origin!==location.origin || !/^\/(about(\.html)?|work|experience(\/terms)?)\/?$/.test(r.pathname)))) return;
    }
    const labels={
      utm_source:['instagram','facebook','newsletter','email','google','bing','microsoft','meta','ig','fb'],
      utm_medium:['social','paid_social','email','cpc','ppc','organic','paid','display'],
      utm_campaign:['experience_eoy26','experience','year_end_sale'],
      utm_content:['bio','story4','tour','deadline','story','stories','feed','post','reel','launch','reminder','last_call'],
      utm_term:['interactive websites','web design']
    };
    const tags=new Map();
    const params=new URLSearchParams(location.search);
    for(const [key,value] of params) {
      if(['fbclid','gclid','msclkid'].includes(key)) {
        tags.set('ad_platform',({fbclid:'meta',gclid:'google',msclkid:'microsoft'})[key]);
      } else if(Object.hasOwn(labels,key)) {
        const match=labels[key].find(label=>label===value.toLowerCase());
        tags.set(key,match || 'other');
      } else return; // Leave unknown URLs intact for the site and skip recording.
    }
    if(location.search) {
      history.replaceState(history.state,'',location.pathname+(location.hash||''));
      if(location.search) return;
    }
    return tags;
  }
  function start() {
    if (!live || active || blocked) return;
    let tags;
    try { tags=campaign(); } catch { return; }
    if(!tags) return;
    window.clarity=function(){ (window.clarity.q ||= []).push(arguments); };
    window.clarity('consentv2',{analytics_Storage:'granted',ad_Storage:'denied'});
    for(const [key,value] of tags) window.clarity('set',key,value);
    const tag=document.createElement('script');
    tag.referrerPolicy='no-referrer';
    tag.async=true; tag.src='https://www.clarity.ms/tag/101rwm3vojc';
    document.head.append(tag);
    active=true;
    const pricing=document.querySelector('.tickets');
    if (pricing && window.IntersectionObserver) new IntersectionObserver(([entry],observer)=>{
      if(entry.isIntersecting){ observer.disconnect(); event('pricing_view'); }
    }).observe(pricing);
    document.addEventListener('click',e=>{
      const hit=s=>e.target.closest(s);
      if(hit('a[href="#offer"]')) event('pricing_click');
      const tier=hit('[data-tier]')?.dataset.tier;
      if(['scene','experience','signature'].includes(tier)) event('package_'+tier);
      if(hit('#agreement button[type="submit"]')) event('checkout_click');
    },true);
    document.querySelector('#interest')?.addEventListener('submit',()=>event('waitlist_submit'));
  }
  function stop(){
    if(!live) return;
    if(active) window.clarity('consentv2',{analytics_Storage:'denied',ad_Storage:'denied'});
    for(const cookie of ['_clck','_clsk']) for(const domain of ['','; Domain=2b1creative.com'])
      document.cookie=cookie+'=; Max-Age=0; Path=/'+domain;
    if(active) location.reload();
  }
  function choose(value){
    try { localStorage.setItem(key,value); } catch {}
    panel.hidden=true;
    if(value==='yes') start(); else stop();
  }
  if(blocked) panel.append('Your browser privacy preference keeps tracking off. ');
  else panel.append(button('Allow analytics',()=>choose('yes')));
  panel.append(button(blocked?'Close':'Decline',()=>choose('no')));
  document.body.append(panel);
  panel.hidden=!!read() || !!blocked;
  if(blocked) stop();
  else if(read()==='yes') start();
  window.addEventListener('storage',e=>{if(active && (!e.key || e.key===key) && read()!=='yes') stop();});
})();
