(() => {
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const color = new URLSearchParams(location.search).get('color')?.slice(0, 80) || '';

  function calculate(fields) {
    const sqft = Number(fields.sq_ft.value);
    // HH full-broadcast flake rates, in dollars per square foot.
    const prep = {'Good Condition': .25, 'Average / Minor Repairs': .50, 'Cracks / Pitting / More Prep': .75};
    const adjustment = prep[fields.concrete_condition.value] +
      (fields.layout_difficulty.value === 'Tight / Detailed Layout (More Labor Required)' ? 1 : 0);
    const low = 5.50 + adjustment, high = 7.50 + adjustment;
    const min = Math.round(sqft * low), max = Math.round(sqft * high);
    return {
      estimated_price_low: min, estimated_price_high: max,
      estimated_range: money.format(min) + ' – ' + money.format(max),
      low_rate_per_sqft: low.toFixed(2), high_rate_per_sqft: high.toFixed(2),
      selected_floor_color: color
    };
  }

  for (const form of document.querySelectorAll('form.lead')) {
    const fields = form.elements;
    const result = form.nextElementSibling;
    const project = form.querySelector('[data-project]');
    const details = form.querySelector('fieldset');
    const error = form.querySelector('[role=alert]');
    const submit = form.querySelector('[type=submit]');
    const summary = () => [fields.project_type.value, fields.sq_ft.value + ' sq ft',
      fields.system.value, color, fields.concrete_condition.value, fields.layout_difficulty.value].filter(Boolean).join(' · ');

    function step(second) {
      project.querySelector('[data-next]').hidden = second;
      form.querySelector('[data-why]').hidden = second;
      details.disabled = details.hidden = !second;
      form.classList.toggle('second', second);
      form.querySelector('[data-summary]').textContent = summary();
      error.textContent = '';
      (second ? details : project).scrollIntoView({block:'start'});
      (second ? fields.first_name : fields.sq_ft).focus({preventScroll:true});
    }

    if (project) {
      const section = form.closest('section');
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
          section.classList.toggle('in-view', entry.isIntersecting);
        }).observe(section);
      }
      const preview = project.querySelector('[data-preview]');
      const lock = project.querySelector('[data-lock]');
      const banner = project.querySelector('[data-color]');
      banner.hidden = !color;
      banner.textContent = 'Selected floor color: ' + color;
      function refresh() {
        const ready = fields.sq_ft.validity.valid;
        preview.textContent = ready ? calculate(fields).estimated_range : '$—';
        lock.textContent = ready ? 'Locked • Unlock below' : 'Enter square footage to start calculating';
        form.querySelector('[data-summary]').textContent = ready ? summary() : '';
        for (const preset of project.querySelectorAll('[data-size]')) {
          preset.setAttribute('aria-pressed', String(preset.dataset.size === fields.sq_ft.value));
        }
      }
      refresh();
      project.addEventListener('input', refresh);
      for (const preset of project.querySelectorAll('[data-size]')) {
        preset.onclick = () => {
          fields.sq_ft.value = preset.dataset.size;
          fields.project_type.selectedIndex = Number(preset.dataset.type);
          refresh();
        };
      }
      project.querySelector('[data-next]').onclick = () => {
        if (form.reportValidity()) step(true);
      };
      form.querySelector('[data-back]').onclick = () => step(false);
      project.querySelector('[data-clear]').onclick = result.querySelector('[data-reset]').onclick = () => {
        project.querySelector('details').open = false;
        fields.phone.setCustomValidity('');
        form.reset();
        form.hidden = false;
        result.hidden = true;
        refresh();
        step(false);
      };
    }

    fields.phone.oninput = () => fields.phone.setCustomValidity('');
    form.onsubmit = async event => {
      event.preventDefault();
      if (submit.disabled) return;
      if (project && details.hidden) return step(true);
      if (!/^1?[0-9]{10}$/.test(fields.phone.value.replace(/[ ().+-]/g, ''))) {
        fields.phone.setCustomValidity('Enter a 10-digit phone number including area code.');
        return fields.phone.reportValidity();
      }
      fields.page_url.value = location.origin + location.pathname;
      if (project) {
        for (const [name, value] of Object.entries(calculate(fields))) fields[name].value = value;
        result.querySelector('output').textContent = fields.estimated_range.value;
        result.querySelector('[data-details]').textContent = summary();
      }
      const body = new URLSearchParams(new FormData(form));
      const label = submit.textContent;
      error.textContent = '';
      submit.textContent = 'Sending…';
      form.inert = true;
      submit.disabled = true;
      try {
        const response = await fetch('/', { method:'POST', body, signal:AbortSignal.timeout(20000) });
        if (!response.ok) throw new Error('Submission failed');
        form.hidden = true;
        result.hidden = false;
        result.focus({preventScroll:true});
        result.scrollIntoView({block:'start'});
      } catch {
        error.textContent = 'We couldn’t confirm your request. Please try again or call (816) 419-4287.';
      } finally {
        form.inert = false;
        submit.disabled = false;
        submit.textContent = label;
      }
    };
  }
})();
