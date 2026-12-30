// Shared display information. A customer choice never verifies a purchase.
(function (root) {
  const packages = {
    scene: { name:'Scene', price:'$1,500', scope:'One immersive page, your existing copy refined, two consolidated revision rounds.', estimate:'14 days' },
    experience: { name:'Experience', price:'$2,000', scope:'One immersive page plus up to five supporting pages, copywriting and two consolidated revision rounds.', estimate:'14–30 days' },
    signature: { name:'Signature', price:'$3,000', scope:'Two immersive scenes, up to eight supporting pages, copywriting, three consolidated revision rounds and 30 days of text and image changes after launch.', estimate:'30–45 days' }
  };
  function availability(config, now = Date.now()) {
    const {launchSpots, launchSpotsSold, additionalSpotsReleased, promotionDeadline, stripeLinks} = config || {};
    const total = 10 + (additionalSpotsReleased ? 5 : 0);
    if (launchSpots !== 10 || typeof additionalSpotsReleased !== 'boolean' ||
        !Number.isInteger(launchSpotsSold) || launchSpotsSold < 0 || launchSpotsSold > total ||
        promotionDeadline !== '2027-01-01T00:00:00-05:00') return {status:'unavailable'};
    const left = total - launchSpotsSold;
    if (now >= Date.parse(promotionDeadline)) return {status:'expired', total, left};
    if (!left) return {status:'sold', total, left};
    const links = Object.keys(packages).map(key => stripeLinks?.[key]);
    if (new Set(links).size !== 3 || !links.every(link => typeof link === 'string' && /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/.test(link))) return {status:'unavailable'};
    return {status:'active', total, left, links:stripeLinks};
  }
  root.offer = {packages, availability};
})(typeof module === 'object' ? module.exports : window);
