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
  function start() {
    if (!live || active || blocked || location.search ||
        (location.hash && !/^#[a-z][a-z-]{0,30}$/i.test(location.hash)) ||
        /onboarding|confirmed|thank-you|stripe\.com|cs_(live|test)_/i.test(document.referrer)) return;
    window.clarity=function(){ (window.clarity.q ||= []).push(arguments); };
    window.clarity('consentv2',{analytics_Storage:'granted',ad_Storage:'denied'});
    const tag=document.createElement('script');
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
