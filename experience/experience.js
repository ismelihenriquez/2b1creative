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
    if (isWaitlist) document.title = 'Checkout opens soon | 2B1 Creative';
  }
})();
