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

  // Native dialogs provide focus containment, Escape support and a modal backdrop.
  const purchaseDialog = $('#purchase-dialog');
  const waitlistDialog = $('#waitlist-dialog');
  const waitlistForm = $('#waitlist-form');
  let lastTrigger;
  function showInlineWaitlist() {
    const fallback = $('#waitlist');
    if (fallback?.tagName === 'DETAILS') fallback.open = true;
    location.hash = 'waitlist';
  }
  function openDialog(dialog, trigger) {
    if (!dialog || typeof dialog.showModal !== 'function') {
      showInlineWaitlist();
      return;
    }
    lastTrigger = trigger;
    dialog.showModal();
  }
  $$('dialog').forEach(dialog => {
    $$('[data-close]', dialog).forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('close', () => {
      if (dialog === waitlistDialog && waitlistForm) $('#waitlist-home').append(waitlistForm);
      if (dialog === purchaseDialog || dialog === waitlistDialog) {
        lastTrigger?.focus();
        lastTrigger = null;
      }
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  });
  function openWaitlist(trigger) {
    if (!promotion?.waitlistOpen) {
      location.href = 'mailto:hello@2b1creative.com?subject=Website%20availability';
      return;
    }
    if (!waitlistDialog || typeof waitlistDialog.showModal !== 'function') {
      showInlineWaitlist();
      return;
    }
    $('#waitlist-dialog-slot').append(waitlistForm);
    openDialog(waitlistDialog, trigger);
  }
  function updateWaitlist(open) {
    const inline = $('#waitlist');
    inline.hidden = !open;
    if (!open) {
      inline.open = false;
      if (waitlistDialog?.open) waitlistDialog.close();
    } else if (location.hash === '#waitlist') {
      inline.open = true;
      inline.scrollIntoView({ behavior: 'instant' });
    }
  }
  waitlistForm?.addEventListener('submit', event => {
    if (!promotion?.waitlistOpen) event.preventDefault();
  });

  let config;
  let promotion;
  let stateKey;
  const purchaseButtons = $$('[data-purchase]');
  purchaseButtons.forEach(button => {
    button.dataset.originalLabel = button.textContent;
    button.addEventListener('click', () => {
      if (!promotion?.canPurchase) return openWaitlist(button);
      if (!purchaseDialog || typeof purchaseDialog.showModal !== 'function') {
        location.href = '/experience/terms';
        return;
      }
      $('#purchase-form').reset();
      $('#purchase-form .form-message').textContent = '';
      openDialog(purchaseDialog, button);
    });
  });

  function updatePromotion() {
    if (!config) return;
    promotion = getPromotionState(config);
    const key = `${promotion.status}:${promotion.remaining}:${promotion.capacity}`;
    if (key !== stateKey) {
      stateKey = key;
      const {canPurchase, waitlistOpen, capacity, remaining, status} = promotion;
      const spots = remaining === 1 ? 'spot' : 'spots';
      const closed = status === 'ended' ? 'This offer has ended.' : 'Bookings are closed.';
      updateWaitlist(waitlistOpen);
      purchaseButtons.forEach(button => {
        button.disabled = false;
        button.textContent = canPurchase ? button.dataset.originalLabel :
          waitlistOpen ? 'Join waitlist ↗' : 'Contact us ↗';
      });
      $('[data-promo-heading]').textContent = 'Project availability';
      const announcement = $('[data-promo-state]');
      announcement.hidden = canPurchase && !config.additionalSpotsReleased;
      announcement.textContent = waitlistOpen ? 'All 10 project spots are filled.' :
        canPurchase ? 'Five additional spots have opened.' : closed + ' Contact us about future projects.';
      $$('.capacity,.countdown').forEach(el => el.hidden = !canPurchase);
      $$('[data-hero-availability]').forEach(element => {
        element.textContent = canPurchase ? `${remaining} of ${capacity} project ${spots} remaining · manually updated` :
          waitlistOpen ? 'All 10 spots are filled. We may open five more.' : closed;
      });
      $('[data-remaining]').textContent = `${remaining} ${spots} left`;
      $('[data-capacity]').textContent = `${capacity} total`;
      const filled = Math.min(config.confirmedPurchases, promotion.capacity);
      const bar = $('[role="progressbar"]');
      bar.setAttribute('aria-valuemax', promotion.capacity);
      bar.setAttribute('aria-valuenow', filled);
      bar.style.setProperty('--spot-count', promotion.capacity);
      bar.setAttribute('aria-valuetext', `${filled} confirmed purchases out of ${promotion.capacity} spots`);
      $('.progress-fill').style.width = `${filled / promotion.capacity * 100}%`;
      const note = $('[data-waitlist-note]');
      note.hidden = !waitlistOpen && (!canPurchase || config.additionalSpotsReleased);
      note.textContent = waitlistOpen ?
        'We may open five more spots. Join the waitlist to be considered. It’s free, and a spot isn’t guaranteed.' :
        'Once all 10 spots are taken, we’ll open the waitlist and consider adding five more.';
      const date = new Date(promotion.deadline - 1000).toLocaleString('en-US', {
        timeZone: 'America/New_York', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
      });
      $('[data-deadline-copy]').hidden = !canPurchase;
      $('[data-deadline-copy]').textContent =
        `Offer closes ${date} Eastern Time${promotion.status === 'extended' ? ' (extended)' : ''}.`;
      $('[data-sticky-label]').textContent = promotion.canPurchase ? 'The Experience · $1,500 USD' : 'The Experience · Stay in the loop';
    }
    const seconds = Math.max(0, Math.floor((promotion.deadline - Date.now()) / 1000));
    const parts = { days: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24, minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 };
    Object.entries(parts).forEach(([unit, value]) => { $(`[data-time="${unit}"]`).textContent = String(value).padStart(2, '0'); });
  }
  async function loadPromotion() {
    const response = await fetch('/experience/promo-config.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Availability could not be loaded');
    const next = await response.json();
    getPromotionState(next); // Validate before replacing the last config.
    config = next;
    updatePromotion();
  }
  function unavailable() {
    config = null;
    promotion = null;
    stateKey = null;
    updateWaitlist(false);
    $$('.capacity,.countdown,[data-waitlist-note],[data-deadline-copy]').forEach(el => el.hidden = true);
    $('[data-promo-state]').hidden = false;
    purchaseButtons.forEach(button => { button.disabled = false; button.textContent = 'Contact us ↗'; });
    $('[data-promo-state]').textContent = 'Contact us for current availability.';
    $('[data-remaining]').textContent = 'Availability temporarily unavailable';
    $$('[data-hero-availability]').forEach(element => { element.textContent = 'Please inquire to confirm current availability.'; });
  }
  if (purchaseButtons.length) {
    loadPromotion().catch(unavailable);
    setInterval(() => { if (config) updatePromotion(); }, 1000);
    // Recheck manual updates in open tabs, without ever simulating a purchase.
    setInterval(() => loadPromotion().catch(unavailable), 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) loadPromotion().catch(unavailable); });
    $('#purchase-form').addEventListener('submit', async event => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.reportValidity()) return;
      const submit = $('button[type="submit"]', form);
      const message = $('.form-message', form);
      submit.disabled = true;
      message.textContent = 'Checking current availability…';
      try {
        await loadPromotion();
        if (!promotion.canPurchase) {
          message.textContent = promotion.waitlistOpen ? 'All spots are filled. Close this window to join the waitlist.' : 'Bookings are closed. Contact hello@2b1creative.com for future availability.';
          return;
        }
        location.assign(config.stripePaymentLink);
      } catch (_) {
        unavailable();
        message.textContent = 'We could not confirm current availability. Please try again or contact hello@2b1creative.com. You have not been charged.';
      } finally { submit.disabled = false; }
    });
    // Show only after the hero has scrolled away, and avoid covering the inline form.
    if ('IntersectionObserver' in window) {
      let heroVisible = true;
      let formVisible = false;
      const visibleMedia = new Set();
      const sticky = $('.sticky-cta');
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.target.matches('.hero,.studio-journey')) heroVisible = entry.isIntersecting;
          else if (entry.target.matches('.video-frame')) {
            if (entry.isIntersecting) visibleMedia.add(entry.target);
            else visibleMedia.delete(entry.target);
          } else formVisible = entry.isIntersecting;
        });
        sticky.hidden = heroVisible || formVisible || visibleMedia.size > 0;
      });
      const hero = $('.hero,.studio-journey');
      if (hero) observer.observe(hero);
      observer.observe($('#waitlist'));
      $$('.video-frame').forEach(frame => observer.observe(frame));
      document.body.classList.add('bottom-space');
    }
  }

  // Portfolio sources are configured independently of the layout. Empty sources never fetch media.
  function safeUrl(value) {
    if (!value) return '';
    try { const url = new URL(value, location.origin); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; }
    catch (_) { return ''; }
  }
  const projects = $$('[data-project]');
  if (projects.length) {
    fetch('/experience/portfolio.json').then(response => {
      if (!response.ok) throw new Error('Portfolio unavailable');
      return response.json();
    }).then(items => {
      projects.forEach((project, index) => {
        const item = items[index];
        if (!item) return;
        const frame = $('.video-frame', project);
        const placeholder = $('.placeholder', frame);
        const live = $('[data-live-link]', project);
        const liveUrl = safeUrl(item.liveUrl);
        if (liveUrl) { live.href = liveUrl; live.hidden = false; }
        $$('button[data-device]', project).forEach(button => {
          const available = Boolean(safeUrl(item[button.dataset.device]?.src));
          button.disabled = !available;
          if (!available) {
            button.textContent = `${button.dataset.device === 'mobile' ? 'Mobile' : 'Desktop'} unavailable`;
            button.title = 'This recording has not been supplied yet.';
          }
        });
        let mediaObserver;
        function render(device) {
          mediaObserver?.disconnect();
          const previous = $('video', frame);
          if (previous) { previous.pause(); previous.removeAttribute('src'); previous.load(); previous.remove(); }
          const source = item[device] || {};
          const src = safeUrl(source.src);
          frame.dataset.device = device;
          frame.style.aspectRatio = source.width > 0 && source.height > 0 ? `${source.width} / ${source.height}` : '';
          $$('[data-device]', project).filter(button => button.tagName === 'BUTTON').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.device === device)));
          placeholder.hidden = Boolean(src);
          $('[data-placeholder-copy]', placeholder).textContent = `${device === 'mobile' ? 'Mobile' : 'Desktop'} recording coming soon`;
          if (!src) return;
          const video = document.createElement('video');
          video.controls = true;
          video.playsInline = true;
          video.preload = 'none';
          video.muted = true;
          video.defaultMuted = true;
          video.setAttribute('aria-label', `${item.name} ${device} website recording`);
          video.addEventListener('play', () => {
            $$('[data-project] video').forEach(other => { if (other !== video) other.pause(); });
          });
          const poster = safeUrl(source.poster);
          if (poster) video.poster = poster;
          video.addEventListener('error', () => {
            video.hidden = true;
            placeholder.hidden = false;
            $('[data-placeholder-copy]', placeholder).textContent = 'Recording unavailable. Please try again later.';
          });
          frame.append(video);
          if ('IntersectionObserver' in window) {
            mediaObserver = new IntersectionObserver(entries => {
              if (entries.some(entry => entry.isIntersecting)) { video.src = src; mediaObserver.disconnect(); }
            }, { rootMargin: '250px' });
            mediaObserver.observe(frame);
          } else video.src = src;
        }
        $$('button[data-device]', project).forEach(button => button.addEventListener('click', () => render(button.dataset.device)));
        render(matchMedia('(max-width: 700px)').matches && safeUrl(item.mobile?.src) ? 'mobile' : 'desktop');
      });
    }).catch(() => { /* Honest static placeholders remain usable. */ });
  }

  // Progressive enhancement: all fields exist in source HTML for Netlify detection and no-JS use.
  const onboarding = $('#onboarding-form');
  if (onboarding) {
    const steps = $$('.step', onboarding);
    const back = $('#step-back');
    const next = $('#step-next');
    const submit = $('#onboarding-submit');
    const review = $('#brief-review');
    const image = $('.intro img');
    let current = 0;
    let editing = false;
    let reviewedIndustry;
    $('.wizard-progress').hidden = false;
    onboarding.noValidate = true;
    function updateConditionals() {
      $$('.conditional', onboarding).forEach(block => {
        const control = onboarding.elements.namedItem(block.dataset.when);
        const visible = block.dataset.values.split('|').includes(control.value);
        block.hidden = !visible;
        $$('input,textarea,select', block).forEach(input => { input.disabled = !visible; });
      });
    }
    // Review is built from the current fields only. Never insert user text as HTML.
    function renderReview() {
      review.replaceChildren();
      for (const [index, step] of steps.slice(0, -1).entries()) {
        const section = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = step.dataset.title;
        const answers = document.createElement('dl');
        for (const field of $$('.field', step)) {
          const input = $('input,select,textarea', field);
          if (input.disabled || !input.value.trim()) continue;
          const label = document.createElement('dt');
          label.textContent = field.firstChild.textContent.replace(/\s*\*?\s*$/, '');
          const value = document.createElement('dd');
          value.textContent = input.value;
          answers.append(label, value);
        }
        const edit = document.createElement('button');
        edit.type = 'button';
        edit.textContent = 'Edit this section ↗';
        edit.addEventListener('click', () => {
          editing = true;
          showStep(index);
        });
        section.append(summary, answers, edit);
        review.append(section);
      }
      review.closest('.review-section').hidden = false;
    }
    function industryChanged() {
      return editing && current === 0 && onboarding.elements.industry.value !== reviewedIndustry;
    }
    function labelNextStep() {
      if (!review) return;
      if (industryChanged()) next.textContent = 'Review audience →';
      else if (editing) next.textContent = 'Return to review →';
      else next.textContent = current === steps.length - 2 ? 'Review brief →' : 'Continue →';
    }
    function showStep(index, focus = true) {
      current = index;
      steps.forEach((step, i) => { step.hidden = i !== current; });
      back.hidden = current === 0;
      next.hidden = current === steps.length - 1;
      submit.hidden = current !== steps.length - 1;
      $('#step-counter').textContent = `Step ${current + 1} of ${steps.length}`;
      if (review) {
        const { print, caption } = steps[current].dataset;
        image.src = '/experience/media/' + print + '.webp';
        $('.intro figcaption').textContent = caption;
        if (current === steps.length - 1) {
          editing = false;
          reviewedIndustry = onboarding.elements.industry.value;
          renderReview();
        } else {
          review.replaceChildren();
        }
        labelNextStep();
      } else if ($('#step-name')) {
        $('#step-name').textContent = steps[current].dataset.title;
      }
      $('#onboarding-progress').value = current + 1;
      $('#wizard-error').textContent = '';
      if (focus) {
        $('legend', steps[current]).focus({ preventScroll: true });
        $('.wizard-progress').scrollIntoView({ behavior: 'instant', block: 'start' });
      }
    }
    function validateStep(step) {
      const invalid = $$('input,textarea,select', step).find(input => !input.disabled && !input.checkValidity());
      if (!invalid) return true;
      invalid.setAttribute('aria-invalid', 'true');
      const message = $('#wizard-error');
      message.textContent = invalid.validationMessage;
      invalid.setAttribute('aria-describedby', message.id);
      invalid.focus();
      invalid.reportValidity();
      return false;
    }
    onboarding.addEventListener('input', event => {
      if (event.target.getAttribute('aria-invalid') && event.target.validity.valid) {
        event.target.removeAttribute('aria-invalid');
        event.target.removeAttribute('aria-describedby');
        $('#wizard-error').textContent = '';
      }
    });
    onboarding.addEventListener('change', () => {
      updateConditionals();
      labelNextStep();
    });
    function advance() {
      updateConditionals();
      if (!validateStep(steps[current])) return;
      // Revisit the audience questions if an industry change exposed new fields.
      if (industryChanged()) {
        showStep(1);
      } else {
        showStep(editing ? steps.length - 1 : current + 1);
      }
    }
    back.addEventListener('click', () => { editing = false; showStep(current - 1); });
    next.addEventListener('click', advance);
    onboarding.addEventListener('submit', event => {
      if (current !== steps.length - 1) {
        event.preventDefault();
        advance();
        return;
      }
      updateConditionals();
      for (let i = 0; i < steps.length; i++) {
        const invalid = $$('input,textarea,select', steps[i]).some(input => !input.disabled && !input.checkValidity());
        if (invalid) { event.preventDefault(); showStep(i); validateStep(steps[i]); return; }
      }
      // Standard browser POST: only Netlify's successful response redirects to confirmation.
      // No localStorage, public files or automatic success redirects hold customer information.
    });
    updateConditionals();
    showStep(0, false);
  }
  const waitlistConfirmation = $('#waitlist-confirmation');
  if (waitlistConfirmation) {
    const isWaitlist = new URLSearchParams(location.search).get('type') === 'waitlist';
    $('#customer-confirmation').hidden = isWaitlist;
    waitlistConfirmation.hidden = !isWaitlist;
    $('#confirmation-help')?.setAttribute('hidden', '');
    if (isWaitlist) document.title = 'The Experience waitlist | 2B1 Creative';
  }
  // Content is visible unless an observer has been successfully initialized.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.remove('pending'); observer.unobserve(entry.target); }
    }), { threshold: .05 });
    document.documentElement.classList.add('js-motion');
    $$('.reveal').forEach(element => { element.classList.add('pending'); observer.observe(element); });
  }
})();
