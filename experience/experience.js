(function () {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const menu = $('.nav-menu');
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    $('#nav-links').classList.toggle('open', open);
  });
  $$('#nav-links a').forEach(link => link.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', 'false');
    $('#nav-links').classList.remove('open');
  }));

  const waitlistConfirmation = $('#waitlist-confirmation');
  if (waitlistConfirmation) {
    const isWaitlist = new URLSearchParams(location.search).get('type') === 'waitlist';
    $('#customer-confirmation').hidden = isWaitlist;
    waitlistConfirmation.hidden = !isWaitlist;
    $('#confirmation-help')?.setAttribute('hidden', '');
    if (isWaitlist) document.title = 'Waitlist | 2B1 Creative';
  }
})();
