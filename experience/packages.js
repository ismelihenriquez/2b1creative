// Shared display information. A customer choice never verifies a purchase.
(function (root) {
  const packages = {
    scene: { name:'Scene', price:'$1,500', scope:'One immersive page, your existing copy refined, two consolidated revision rounds.', estimate:'14 days' },
    experience: { name:'Experience', price:'$2,000', scope:'One immersive page plus up to five supporting pages, copywriting and two consolidated revision rounds.', estimate:'14–30 days' },
    signature: { name:'Signature', price:'$3,000', scope:'Two immersive scenes, up to eight supporting pages, copywriting, three consolidated revision rounds and 30 days of text and image changes after launch.', estimate:'30–45 days' }
  };
  // The display uses server time. A Payment Link cannot lock shared inventory.
  function availability(config, now) {
    const {campaign,launchSpots:total,launchSpotsSold:sold,promotionDeadline,timeZone,stripeLinks,mode} = config || {};
    const deadline=Date.parse(promotionDeadline);
    const unavailable={status:'unavailable'};
    if (campaign!=='january-2027' || total!==15 || timeZone!=='America/New_York' ||
        !Number.isFinite(now) || typeof promotionDeadline!=='string' || !Number.isFinite(deadline) || !promotionDeadline.endsWith('-05:00')) return unavailable;
    if (now>=deadline) return {status:'expired'};
    if (!Number.isInteger(sold) || sold<0) return unavailable;
    if (sold>=total) return {status:'sold'};
    if (mode!=='manual') return unavailable;
    const links=Object.keys(packages).map(key=>stripeLinks?.[key]);
    if (new Set(links).size!==3 || !links.every(link=>typeof link==='string' && /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/.test(link))) return unavailable;
    return {status:'active', deadline, total, links:stripeLinks};
  }
  function remaining(deadline,now) {
    const t=Math.max(0,Math.ceil((deadline-now)/1000));
    return [Math.floor(t/86400), Math.floor(t/3600)%24, Math.floor(t/60)%60, t%60].map(n=>String(n).padStart(2,'0'));
  }
  root.offer = {packages, availability, remaining};
})(typeof module === 'object' ? module.exports : window);
