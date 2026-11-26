(() => {
  const emailAddress = window.PORTFOLIO_CONFIG?.email || 'hello@example.com';
  const istEl = document.querySelector('#resume-ist');
  if (istEl) {
    const nowFmt = new Intl.DateTimeFormat('en-IN', {
      timeZone: window.PORTFOLIO_CONFIG.timezone || 'UTC',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    istEl.textContent = `${nowFmt.format(new Date())} UTC`;
  }

  // Interactive Track Focus Filter (Backend / Frontend / Security & AI / All)
  const trackBtns = [...document.querySelectorAll('.lens-btn')];
  const taggedEls = [...document.querySelectorAll('[data-tags]')];
  for (const btn of trackBtns) {
    btn.addEventListener('click', () => {
      const track = btn.dataset.track || 'all';
      for (const b of trackBtns) {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      }
      for (const el of taggedEls) {
        if (track === 'all') {
          el.classList.remove('is-dimmed', 'is-focused');
          continue;
        }
        const tags = (el.dataset.tags || '').split(/\s+/);
        const hit = tags.includes(track);
        el.classList.toggle('is-focused', hit);
        el.classList.toggle('is-dimmed', !hit);
      }
    });
  }

  const copyEmailBtn = document.querySelector('#copy-resume-email');
  copyEmailBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      copyEmailBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyEmailBtn.textContent = 'Copy email';
      }, 2000);
    } catch {
      copyEmailBtn.textContent = emailAddress;
    }
  });

  document.querySelector('#print-resume')?.addEventListener('click', () => {
    window.print();
  });

})();
