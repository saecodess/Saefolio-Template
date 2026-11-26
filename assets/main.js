(() => {
  const html = document.documentElement;
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = () => matchMedia('(pointer: fine)').matches;

  /* ── 1. Preloader Curtain, Font Readiness & Inertia Scroll ─────── */
  const preloaderEl = document.querySelector('#preloader');
  const preloaderBar = document.querySelector('#preloader-bar');
  const preloaderPct = document.querySelector('#preloader-pct');

  function revealSite() {
    html.classList.remove('is-preloading');
    html.classList.add('is-hero-ready', 'is-anim-done');
    preloaderEl?.classList.add('is-done');
  }

  if (preloaderEl && html.classList.contains('is-anim') && !reducedMotion()) {
    requestAnimationFrame(() => {
      if (preloaderBar) preloaderBar.style.transform = 'scaleX(0.68)';
      if (preloaderPct) preloaderPct.textContent = '68%';
    });
    const minWait = Promise.resolve();
    const fontWait = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((res) => setTimeout(res, 250))]);
    Promise.all([minWait, fontWait]).then(() => {
      if (preloaderBar) preloaderBar.style.transform = 'scaleX(1)';
      if (preloaderPct) preloaderPct.textContent = '100%';
      requestAnimationFrame(revealSite);
    });
  } else {
    revealSite();
  }

  const headerEl = document.querySelector('#site-header');
  const brandMarkEl = document.querySelector('.brand-mark');
  const chapterChipEl = document.querySelector('#nav-chapter');
  const veilEl = document.querySelector('#horizon-veil');
  const navEl = document.querySelector('#site-nav');
  const navSliderEl = document.querySelector('#nav-slider');
  const navLinks = [...document.querySelectorAll('.site-nav .nav-link[href^="#"]')];

  let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  let cachedVh = Math.max(1, window.innerHeight);
  let lastY = window.scrollY;
  let lastTs = performance.now();
  let scrollRaf = 0;

  function placeNavSlider(targetLink) {
    if (!navSliderEl || !navEl || window.innerWidth <= 880) return;
    const active = targetLink || navEl.querySelector('.nav-link[aria-current="location"]') || navLinks[navLinks.length - 1];
    if (!active) {
      navSliderEl.style.opacity = '0';
      return;
    }
    navSliderEl.style.opacity = '1';
    navSliderEl.style.setProperty('--sx', `${active.offsetLeft}px`);
    navSliderEl.style.setProperty('--sy', `${active.offsetTop}px`);
    navSliderEl.style.setProperty('--sw', `${active.offsetWidth}px`);
    navSliderEl.style.setProperty('--sh', `${active.offsetHeight}px`);
    navSliderEl.classList.toggle('is-cta', active.classList.contains('nav-link--cta'));
  }

  function measureBounds() {
    cachedVh = Math.max(1, window.innerHeight);
    cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - cachedVh);
    placeNavSlider();
  }

  window.addEventListener('resize', measureBounds, { passive: true });
  window.addEventListener('load', measureBounds, { passive: true });

  function updateScrollEffects() {
    scrollRaf = 0;
    const now = performance.now();
    const currentY = window.scrollY;
    const dt = Math.max(0.016, (now - lastTs) / 1000);
    const velocity = (currentY - lastY) / dt;
    lastY = currentY;
    lastTs = now;

    const progress = Math.max(0, Math.min(1, currentY / cachedMaxScroll));
    const heroExit = Math.max(0, Math.min(1, currentY / (cachedVh * 0.72)));
    if (veilEl) veilEl.style.opacity = (0.06 + heroExit * 0.28).toFixed(3);
    if (headerEl) headerEl.classList.toggle('is-scrolled', currentY > 96);
    if (brandMarkEl) brandMarkEl.style.transform = `rotate(${(progress * 180).toFixed(1)}deg)`;

    if (currentY < cachedVh * 0.45) {
      for (const l of navLinks) l.removeAttribute('aria-current');
      if (chapterChipEl) chapterChipEl.textContent = '';
      placeNavSlider();
    }
    window.dispatchEvent(new CustomEvent('portfolio:scroll', { detail: { y: currentY, velocity, progress } }));
  }

  function easeScrollTo(destY) {
    window.scrollTo({top: destY, behavior: reducedMotion() ? 'instant' : 'smooth'});
  }

  window.addEventListener('scroll', () => {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScrollEffects);
  }, {passive: true});

  if (navEl) {
    navEl.addEventListener('pointerover', (event) => {
      const link = event.target.closest('.nav-link');
      if (link) placeNavSlider(link);
    });
    navEl.addEventListener('pointerleave', () => placeNavSlider());
  }

  document.addEventListener('click', (event) => {
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor) return;
    const hash = anchor.getAttribute('href');
    if (!hash || hash === '#') return;
    const targetEl = document.querySelector(hash);
    if (!targetEl) return;

    event.preventDefault();
    const headerOffset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header'), 10) || 70;
    const destY = hash === '#hero' ? 0 : Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - headerOffset - 12);
    easeScrollTo(destY);
    if (history.replaceState) history.replaceState(null, '', hash);
  });

  document.fonts?.ready.then(() => placeNavSlider());
  updateScrollEffects();

  /* ── 2. Chapter Reveals, 3D Hero Tilt & Spotlight Borders ───────── */
  const reveals = [...document.querySelectorAll('[data-reveal]')];
  if (reveals.length) {
    const showVisibleReveals = () => {
      for (const el of reveals) {
        if (el.classList.contains('is-visible')) continue;
        if (el.getBoundingClientRect().top < cachedVh * 0.98) {
          el.classList.add('is-visible');
        }
      }
    };

    if (reducedMotion() || !('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        },
        { threshold: 0.02, rootMargin: '80px 0px 80px 0px' }
      );
      reveals.forEach((el) => revealObserver.observe(el));

      showVisibleReveals();
    }
  }

  function onPointerFrame(element, update) {
    let frame = 0;
    let latest;
    element.addEventListener('pointermove', event => {
      latest = event;
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        update(latest);
      });
    }, {passive: true});
    element.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      frame = 0;
    });
  }

  // Subtle GPU-light 3D specular tilt on Hero Portrait Card & surface cursor sheen
  const tiltCard = document.querySelector('#hero-tilt-card');
  if (tiltCard && finePointer() && !reducedMotion()) {
    onPointerFrame(tiltCard, (event) => {
      const r = tiltCard.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = (event.clientX - r.left) / r.width - 0.5;
      const py = (event.clientY - r.top) / r.height - 0.5;
      tiltCard.style.transform = `perspective(760px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
    });
    tiltCard.addEventListener('pointerleave', () => {
      tiltCard.style.transform = '';
    });
  }

  if (finePointer() && !reducedMotion()) {
    for (const surface of document.querySelectorAll('.spotlight-surface')) {
      onPointerFrame(surface, (event) => {
        const r = surface.getBoundingClientRect();
        if (!r.width || !r.height) return;
        surface.style.setProperty('--mx', `${(((event.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
        surface.style.setProperty('--my', `${(((event.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
      });
    }
  }

  /* ── 3. Shared Organic Paint-Splash Animator (Zero Pop on Reset) ─── */
  const DROP_VECTORS = [
    { a: 0.25, d: 34, r: 2.3, c: '#ff4d6a' },
    { a: 0.85, d: 40, r: 1.8, c: '#cf1431' },
    { a: 1.45, d: 30, r: 2.6, c: '#ff8da1' },
    { a: 2.05, d: 44, r: 1.9, c: '#cf1431' },
    { a: 2.65, d: 32, r: 2.2, c: '#ff4d6a' },
    { a: 3.30, d: 42, r: 2.4, c: '#ffffff' },
    { a: 3.95, d: 36, r: 1.7, c: '#ff4d6a' },
    { a: 4.55, d: 39, r: 2.5, c: '#cf1431' },
    { a: 5.20, d: 28, r: 2.0, c: '#ff8da1' },
    { a: 5.85, d: 37, r: 2.1, c: '#ff4d6a' },
  ];

  function bindPaintSplash({ clickTarget, triggerEl, mediaBox, splashGroup, burstSvg, onToggle }) {
    if (!clickTarget || !mediaBox) return;

    let animRaf = 0;
    let currentScale = 0;
    let currentNx = 0.5;
    let currentNy = 0.5;
    let currentDeg = 0;
    let currentAspect = 16 / 9;

    const vb = burstSvg?.viewBox?.baseVal;
    const vbW = vb?.width || 160;
    const vbH = vb?.height || 90;

    function applySplashTransform(s) {
      if (!splashGroup) return;
      const sx = s / Math.max(0.5, currentAspect);
      splashGroup.setAttribute(
        'transform',
        `translate(${currentNx.toFixed(4)}, ${currentNy.toFixed(4)}) scale(${sx.toFixed(4)}, ${s.toFixed(4)}) rotate(${currentDeg.toFixed(1)})`
      );
      splashGroup.dataset.splashScale = s.toFixed(2);
    }

    function spawnBurstEffect(nx, ny, seedDeg) {
      if (!burstSvg) return null;
      const ox = nx * vbW;
      const oy = ny * vbH;
      const radSeed = (seedDeg * Math.PI) / 180;
      const scaleFactor = vbW / 160;
      const nodes = DROP_VECTORS.map((drop) => {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        const radius = drop.r * scaleFactor;
        circle.setAttribute('cx', ox.toFixed(1));
        circle.setAttribute('cy', oy.toFixed(1));
        circle.setAttribute('r', radius.toFixed(2));
        circle.setAttribute('fill', drop.c);
        return { circle, angle: drop.a + radSeed, dist: drop.d * scaleFactor, baseR: radius };
      });
      burstSvg.replaceChildren(...nodes.map((n) => n.circle));
      return { ox, oy, nodes };
    }

    function triggerPaintSplash(clientX, clientY) {
      const rect = mediaBox.getBoundingClientRect();
      const boxAspect = rect.height ? rect.width / rect.height : 16 / 9;
      currentAspect = boxAspect;

      const hx =
        typeof clientX === 'number' && rect.width
          ? Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
          : 50;
      const hy =
        typeof clientY === 'number' && rect.height
          ? Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100))
          : 50;

      const nx = hx / 100;
      const ny = hy / 100;
      mediaBox.style.setProperty('--hx', `${hx.toFixed(1)}%`);
      mediaBox.style.setProperty('--hy', `${hy.toFixed(1)}%`);

      const nextActive = !triggerEl.classList.contains('is-colorized');
      triggerEl.classList.toggle('is-colorized', nextActive);
      triggerEl.setAttribute('aria-pressed', String(nextActive));
      if (triggerEl !== mediaBox) mediaBox.setAttribute('aria-pressed', String(nextActive));
      onToggle?.(nextActive, clientX, clientY, rect);

      const farDist = Math.hypot(Math.max(nx, 1 - nx) * boxAspect, Math.max(ny, 1 - ny));
      const coverScale = farDist / 0.36 + 0.16;

      if (reducedMotion() || !splashGroup) {
        currentNx = nx;
        currentNy = ny;
        currentScale = nextActive ? 6.2 : 0;
        applySplashTransform(currentScale);
        if (burstSvg) burstSvg.replaceChildren();
        return;
      }

      cancelAnimationFrame(animRaf);
      currentNx = nx;
      currentNy = ny;
      currentDeg = (nx * 197 + ny * 313) % 360;

      const startScale = nextActive ? 0 : Math.min(currentScale || coverScale, coverScale);
      const targetScale = nextActive ? coverScale : 0;
      const duration = nextActive ? 780 : 520;

      const burst = nextActive ? spawnBurstEffect(nx, ny, currentDeg) : null;
      if (!nextActive && burstSvg) burstSvg.replaceChildren();

      const t0 = performance.now();
      const stepSplash = (now) => {
        const raw = Math.min(1, (now - t0) / duration);
        const eased = nextActive
          ? 1 - Math.pow(1 - raw, 3)
          : raw < 0.5
            ? 4 * raw * raw * raw
            : 1 - Math.pow(-2 * raw + 2, 3) / 2;

        currentScale = startScale + (targetScale - startScale) * eased;
        applySplashTransform(currentScale);

        if (burst) {
          const dropEase = 1 - Math.pow(1 - raw, 3);
          const alpha = raw < 0.2 ? 1 : Math.max(0, 1 - (raw - 0.2) / 0.8);
          for (const d of burst.nodes) {
            d.circle.setAttribute('cx', (burst.ox + Math.cos(d.angle) * d.dist * dropEase).toFixed(1));
            d.circle.setAttribute('cy', (burst.oy + Math.sin(d.angle) * d.dist * dropEase).toFixed(1));
            d.circle.setAttribute('r', Math.max(0.2, d.baseR * (1 - raw * 0.65)).toFixed(2));
            d.circle.setAttribute('opacity', alpha.toFixed(2));
          }
        }

        if (raw < 1) {
          animRaf = requestAnimationFrame(stepSplash);
        } else {
          animRaf = 0;
          if (burstSvg) burstSvg.replaceChildren();
        }
      };

      animRaf = requestAnimationFrame(stepSplash);
    }

    clickTarget.addEventListener('click', (event) => {
      if (event.target.closest('a, button')) return;
      triggerPaintSplash(event.clientX, event.clientY);
    });

    triggerEl.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      triggerPaintSplash();
    });
  }

  for (const card of document.querySelectorAll('.minimal-card')) {
    const mediaBox = card.querySelector('.color-fill');
    const splashGroup = document.querySelector(`#splash-core-${card.dataset.splashIndex}`);
    bindPaintSplash({
      clickTarget: card,
      triggerEl: mediaBox,
      mediaBox,
      splashGroup,
      burstSvg: mediaBox?.querySelector('.splash-burst-svg'),
      onToggle(nextActive) {
        card.classList.toggle('is-colorized', nextActive);
      },
    });
  }

  // Full-Page Smooth Radial View-Transition Eclipse on Portrait Click (no text changes, real component transforms)
  const heroMedia = document.querySelector('#hero-portrait-media');
  const shockwaveEl = document.querySelector('#theme-shockwave');
  let activeVt = null;

  if (tiltCard && heroMedia) {
    const togglePortfolioEclipse = (clientX, clientY) => {
      const rect = heroMedia.getBoundingClientRect();
      const cx = typeof clientX === 'number' && rect.width ? clientX : rect.left + rect.width * 0.5;
      const cy = typeof clientY === 'number' && rect.height ? clientY : rect.top + rect.height * 0.5;
      const nextActive = !html.classList.contains('is-eclipse');

      const applyEclipseDom = () => {
        html.classList.toggle('is-eclipse', nextActive);
        tiltCard.classList.toggle('is-colorized', nextActive);
        tiltCard.setAttribute('aria-pressed', String(nextActive));
        window.dispatchEvent(new CustomEvent('portfolio:hero-mode', { detail: { active: nextActive, instant: true } }));
      };

      if (typeof document.startViewTransition === 'function' && !reducedMotion()) {
        try {
          activeVt?.skipTransition?.();
        } catch {}
        const endRadius = Math.hypot(
          Math.max(cx, window.innerWidth - cx),
          Math.max(cy, window.innerHeight - cy)
        );
        const vt = document.startViewTransition(applyEclipseDom);
        activeVt = vt;
        vt.ready
          .then(() =>
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`,
                  `circle(${endRadius.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`,
                ],
              },
              {
                duration: 1350,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            )
          )
          .catch(() => {});
        vt.finished.finally(() => {
          if (activeVt === vt) activeVt = null;
        });
      } else {
        if (shockwaveEl && !reducedMotion()) {
          shockwaveEl.style.setProperty('--swx', `${((cx / Math.max(1, window.innerWidth)) * 100).toFixed(1)}%`);
          shockwaveEl.style.setProperty('--swy', `${((cy / Math.max(1, window.innerHeight)) * 100).toFixed(1)}%`);
          shockwaveEl.classList.remove('is-firing');
          void shockwaveEl.offsetWidth;
          shockwaveEl.classList.add('is-firing');
        }
        applyEclipseDom();
      }
    };

    tiltCard.addEventListener('click', (event) => {
      if (event.target.closest('a, button')) return;
      togglePortfolioEclipse(event.clientX, event.clientY);
    });

    tiltCard.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      togglePortfolioEclipse();
    });
  }

  /* ── 4. Mobile Navigation & Quick Command Palette (Ctrl+K) ──────── */
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileQuery = matchMedia('(max-width: 880px)');

  if (menuToggle && navEl) {
    const setMenuOpen = (open) => {
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      menuToggle.textContent = open ? 'Close' : 'Menu';
      navEl.classList.toggle('is-open', open);
    };

    menuToggle.hidden = false;
    menuToggle.addEventListener('click', () => {
      setMenuOpen(!navEl.classList.contains('is-open'));
    });

    navEl.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenuOpen(false);
    });

    mobileQuery.addEventListener('change', () => setMenuOpen(false));

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navEl.classList.contains('is-open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  const cmdDialog = document.querySelector('#cmd-dialog');
  const openCmdBtn = document.querySelector('#open-cmd');
  const closeCmdBtn = document.querySelector('#cmd-close');
  const cmdInput = document.querySelector('#cmd-input');
  const cmdItems = [...document.querySelectorAll('#cmd-list button')];

  function openCmdPalette() {
    if (!cmdDialog) return;
    if (cmdInput) {
      cmdInput.value = '';
      for (const btn of cmdItems) btn.closest('li').hidden = false;
    }
    cmdDialog.showModal();
    window.dispatchEvent(new CustomEvent('portfolio:dialog'));
    cmdInput?.focus();
  }

  openCmdBtn?.addEventListener('click', openCmdPalette);
  closeCmdBtn?.addEventListener('click', () => cmdDialog?.close());

  cmdDialog?.addEventListener('click', (event) => {
    if (event.target === cmdDialog) cmdDialog.close();
  });
  cmdDialog?.addEventListener('close', () => {
    window.dispatchEvent(new CustomEvent('portfolio:dialog'));
  });

  cmdInput?.addEventListener('input', () => {
    const q = cmdInput.value.trim().toLowerCase();
    for (const btn of cmdItems) {
      const hit = !q || btn.textContent.toLowerCase().includes(q);
      btn.closest('li').hidden = !hit;
    }
  });

  document.querySelector('#cmd-list')?.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-cmd]');
    if (!btn) return;
    const action = btn.dataset.cmd || '';
    cmdDialog?.close();
    if (action.startsWith('href:')) {
      const target = document.querySelector(action.slice(5));
      if (target) {
        const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header'), 10) || 70;
        easeScrollTo(Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset - 12));
      }
    } else if (action.startsWith('project:')) {
      openProjectDialog(action.slice(8), openCmdBtn);
    } else if (action.startsWith('url:')) {
      window.location.href = action.slice(4);
    } else if (action === 'copy:email') {
      try {
        await navigator.clipboard.writeText(emailAddress);
        if (copyStatus) copyStatus.textContent = 'Email copied to clipboard.';
      } catch {}
    }
  });

  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (cmdDialog?.open) cmdDialog.close();
      else openCmdPalette();
    } else if (event.key === 'Escape' && cmdDialog?.open) {
      event.preventDefault();
      cmdDialog.close();
      openCmdBtn?.focus();
    }
  });

  /* ── 5. Active Nav Section & Header Chapter Telemetry ────────────── */
  const trackedSections = [...document.querySelectorAll('main > section[id]')];

  if (trackedSections.length && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = `#${entry.target.id}`;
          if (chapterChipEl && entry.target.dataset.chapter) {
            chapterChipEl.textContent = entry.target.dataset.chapter;
          }
          for (const link of navLinks) {
            if (link.getAttribute('href') === id) {
              link.setAttribute('aria-current', 'location');
              placeNavSlider(link);
            } else {
              link.removeAttribute('aria-current');
            }
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    trackedSections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ── 6. Minimal Project One API Telemetry Strip & Endpoint Inspector ─── */
  let projectoneData = {
    source: 'snapshot',
    guild: { id: 'demo-community', name: 'Example Community', memberCount: 120, boostCount: 0 },
    protection: { antiNukeEnabled: true, autoModEnabled: true, sentinelEnabled: false },
    prefix: '.',
    operator: { username: 'yourhandle', displayName: 'Your Name', badges: [] },
  };

  const apiBadge = document.querySelector('#api-source-badge');
  const guildNameEl = document.querySelector('#sx-guild-name');
  const guildMembersEl = document.querySelector('#sx-member-count');
  const guildStatusEl = document.querySelector('#sx-protection-summary');
  const guildPrefixEl = document.querySelector('#sx-prefix');

  const toggleJsonBtn = document.querySelector('#toggle-api-json');
  const apiDrawer = document.querySelector('#api-drawer');
  const apiButtons = [...document.querySelectorAll('[data-api-endpoint]')];
  const apiPathEl = document.querySelector('#api-endpoint-path');
  const apiCodeEl = document.querySelector('#api-json-preview');
  const copyCurlBtn = document.querySelector('#copy-curl');
  let activeApiUrl = 'https://example.com/api/v1/guilds/demo-community';

  function syncTelemetryStrip() {
    if (guildNameEl) guildNameEl.textContent = projectoneData.guild.name;
    if (guildMembersEl) {
      guildMembersEl.textContent = `${projectoneData.guild.memberCount} · ${projectoneData.guild.boostCount} boosts`;
    }
    if (guildPrefixEl) guildPrefixEl.textContent = projectoneData.prefix;
    if (guildStatusEl) {
      const { antiNukeEnabled, autoModEnabled, sentinelEnabled } = projectoneData.protection;
      const flags = [];
      if (antiNukeEnabled) flags.push('AntiNuke ON');
      if (autoModEnabled) flags.push('AutoMod ON');
      if (sentinelEnabled) flags.push('Sentinel ON');
      guildStatusEl.textContent = flags.length ? flags.join(' · ') : 'Standby';
    }
    if (apiBadge) {
      apiBadge.textContent = projectoneData.source === 'live' ? 'Example API · Live' : 'Example API · Sample data';
      apiBadge.closest('.telemetry-strip-shell')?.classList.toggle('is-live', projectoneData.source === 'live');
    }
  }

  function showApiEndpoint(key) {
    const payloads = {
      guild: { path: '/api/v1/guilds/demo-community', json: projectoneData.guild },
      protection: { path: '/api/v1/guilds/demo-community/protection', json: projectoneData.protection },
      prefix: { path: '/api/v1/guilds/demo-community/prefix', json: { prefix: projectoneData.prefix } },
      member: {
        path: '/api/v1/guilds/demo-community/members/demo-user',
        json: {
          id: 'demo-user',
          username: projectoneData.operator.username,
          displayName: projectoneData.operator.displayName,
          publicBadges: projectoneData.operator.badges,
        },
      },
    };
    const item = payloads[key];
    if (!item) return;
    activeApiUrl = `https://example.com${item.path}`;
    for (const b of apiButtons) {
      const active = b.dataset.apiEndpoint === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    }
    if (apiPathEl) apiPathEl.textContent = `GET ${item.path}`;
    if (apiCodeEl) apiCodeEl.textContent = JSON.stringify(item.json, null, 2);
  }

  copyCurlBtn?.addEventListener('click', async () => {
    const snippet = `curl -H "Authorization: Bearer $DEMO_API_KEY" ${activeApiUrl}`;
    try {
      await navigator.clipboard.writeText(snippet);
      copyCurlBtn.textContent = 'Copied';
      setTimeout(() => {
        copyCurlBtn.textContent = 'Copy cURL';
      }, 1800);
    } catch {
      copyCurlBtn.textContent = 'Copy failed';
    }
  });

  toggleJsonBtn?.addEventListener('click', () => {
    if (!apiDrawer) return;
    const nextOpen = apiDrawer.hidden;
    apiDrawer.hidden = !nextOpen;
    toggleJsonBtn.setAttribute('aria-expanded', String(nextOpen));
    toggleJsonBtn.textContent = nextOpen ? 'Hide response' : 'API response';
    measureBounds();
  });

  for (const btn of apiButtons) {
    btn.addEventListener('click', () => showApiEndpoint(btn.dataset.apiEndpoint));
  }

  syncTelemetryStrip();
  showApiEndpoint('guild');

  /* ── 7. Project Deep-Dive Dialog + Focus Return ─────────────────── */
  const dialog = document.querySelector('#project-dialog');
  const projects = window.PORTFOLIO_CONFIG?.projectsModalData || {};
  let lastDialogTrigger = null;

  function populateTagList(container, items) {
    if (!container) return;
    container.replaceChildren(
      ...items.map((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        return li;
      })
    );
  }

  function openProjectDialog(projectKey, triggerEl) {
    const project = projects[projectKey];
    if (!dialog || !project) return;
    lastDialogTrigger = triggerEl || document.activeElement;

    document.querySelector('#dialog-eyebrow').textContent = project.eyebrow;
    document.querySelector('#dialog-title').textContent = project.title;
    document.querySelector('#dialog-summary').textContent = project.summary;
    document.querySelector('#dialog-users').textContent = project.whoUsesIt;
    document.querySelector('#dialog-built').textContent = project.whatIBuilt;
    document.querySelector('#dialog-decisions').textContent = project.engineeringDecisions;

    const mediaWrap = document.querySelector('#dialog-media');
    const bannerImg = document.querySelector('#dialog-banner');
    if (project.banner && mediaWrap && bannerImg) {
      bannerImg.src = project.banner;
      bannerImg.alt = project.bannerAlt || `${project.title} banner`;
      mediaWrap.hidden = false;
    }

    populateTagList(document.querySelector('#dialog-features'), project.features);
    populateTagList(document.querySelector('#dialog-tech'), project.tech);

    const linksWrap = document.querySelector('#dialog-links');
    linksWrap.replaceChildren(
      ...project.links.map((item) => {
        const a = document.createElement('a');
        a.href = item.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.className = item.primary ? 'btn btn--primary' : 'btn btn--secondary';
        a.textContent = item.label;
        return a;
      })
    );

    dialog.showModal();
    window.dispatchEvent(new CustomEvent('portfolio:dialog'));
  }

  for (const trigger of document.querySelectorAll('[data-project]')) {
    trigger.addEventListener('click', () => openProjectDialog(trigger.dataset.project, trigger));
  }

  if (dialog) {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      window.dispatchEvent(new CustomEvent('portfolio:dialog'));
      if (lastDialogTrigger && typeof lastDialogTrigger.focus === 'function') {
        lastDialogTrigger.focus();
      }
      lastDialogTrigger = null;
    });
  }

  /* ── 8. Contact Copy Email, Copy Handle & Form Submission ───────── */
  const copyDiscordBtn = document.querySelector('#copy-discord');
  copyDiscordBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(window.PORTFOLIO_CONFIG.socials.discord.username);
      copyDiscordBtn.textContent = 'Copied ' + window.PORTFOLIO_CONFIG.socials.discord.username;
      setTimeout(() => {
        copyDiscordBtn.textContent = 'Copy handle';
      }, 2200);
    } catch {
      copyDiscordBtn.textContent = window.PORTFOLIO_CONFIG.socials.discord.username;
    }
  });

  const copyEmailBtn = document.querySelector('#copy-email');
  const copyStatus = document.querySelector('#copy-status');
  const emailAddress = window.PORTFOLIO_CONFIG?.email || 'hello@example.com';

  copyEmailBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      if (copyStatus) copyStatus.textContent = 'Email copied to clipboard.';
    } catch {
      if (copyStatus) copyStatus.textContent = `Copy unavailable here. Email: ${emailAddress}`;
    }
  });

  const contactForm = document.querySelector('#contact-form');
  const submitBtn = document.querySelector('#contact-submit');
  const formStatus = document.querySelector('#form-status');
  const formStatusText = document.querySelector('#form-status-text');
  const fallbackActions = document.querySelector('#form-fallback-actions');
  const mailtoFallback = document.querySelector('#mailto-fallback');
  const copyMsgBtn = document.querySelector('#copy-message');

  function setFieldError(input, message) {
    const errId = input.getAttribute('aria-describedby');
    const errEl = errId ? document.getElementById(errId) : null;
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (errEl) errEl.textContent = message;
  }

  function validateForm(form) {
    const nameInput = form.querySelector('#contact-name');
    const emailInput = form.querySelector('#contact-email');
    const subjectInput = form.querySelector('#contact-subject');
    const messageInput = form.querySelector('#contact-message');

    let firstInvalid = null;
    const checks = [
      [nameInput, () => (nameInput.value.trim().length >= 2 ? '' : 'Please enter your name.')],
      [
        emailInput,
        () => {
          const val = emailInput.value.trim();
          if (!val) return 'Please enter your email address.';
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? '' : 'Please enter a valid email address.';
        },
      ],
      [subjectInput, () => (subjectInput.value.trim().length >= 2 ? '' : 'Please add a short subject.')],
      [messageInput, () => (messageInput.value.trim().length >= 10 ? '' : 'Please write at least 10 characters.')],
    ];

    for (const [input, check] of checks) {
      const err = check();
      setFieldError(input, err);
      if (err && !firstInvalid) firstInvalid = input;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  function buildMailtoHref(form) {
    const name = form.querySelector('#contact-name').value.trim();
    const email = form.querySelector('#contact-email').value.trim();
    const subject = form.querySelector('#contact-subject').value.trim() || 'Portfolio inquiry';
    const message = form.querySelector('#contact-message').value.trim();
    const body = `From: ${name} (${email})\n\n${message}`;
    return `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  if (contactForm) {
    for (const input of contactForm.querySelectorAll('input:not([type="hidden"]), textarea')) {
      input.addEventListener('input', () => {
        if (input.getAttribute('aria-invalid') === 'true') {
          setFieldError(input, '');
        }
      });
    }

    copyMsgBtn?.addEventListener('click', async () => {
      const subject = contactForm.querySelector('#contact-subject').value.trim();
      const message = contactForm.querySelector('#contact-message').value.trim();
      const text = `Subject: ${subject}\n\n${message}`;
      try {
        await navigator.clipboard.writeText(text);
        copyMsgBtn.textContent = 'Message copied';
      } catch {
        copyMsgBtn.textContent = 'Copy manually above';
      }
    });

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!validateForm(contactForm)) return;
      if (contactForm.querySelector('[name="_honey"]')?.value) return;

      formStatus.hidden = true;
      fallbackActions.hidden = true;
      formStatus.classList.remove('is-error', 'is-success');

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      const payload = {
        name: contactForm.querySelector('#contact-name').value.trim(),
        email: contactForm.querySelector('#contact-email').value.trim(),
        subject: contactForm.querySelector('#contact-subject').value.trim(),
        message: contactForm.querySelector('#contact-message').value.trim(),
        _subject: contactForm.querySelector('[name="_subject"]').value,
      };

      try {
        const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(emailAddress)}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        });

        let data = null;
        try {
          data = await res.json();
        } catch {
          data = null;
        }

        const delivered = res.ok && data && (data.success === true || data.success === 'true');
        if (!delivered) {
          const reason = data?.message ? ` (${data.message})` : ` (HTTP ${res.status})`;
          throw new Error(`Form endpoint declined delivery${reason}`);
        }

        formStatus.hidden = false;
        formStatus.classList.add('is-success');
        formStatusText.textContent = `Message delivered via FormSubmit. Thank you. I will reply to ${payload.email}.`;
        contactForm.reset();
      } catch (err) {
        formStatus.hidden = false;
        formStatus.classList.add('is-error');
        const detail = err instanceof Error && err.message ? err.message : 'Network error';
        formStatusText.textContent = `Could not send automatically right now: ${detail}. Your draft is preserved below. Send directly via your email app or copy it to ${emailAddress}.`;
        if (mailtoFallback) mailtoFallback.href = buildMailtoHref(contactForm);
        if (copyMsgBtn) copyMsgBtn.textContent = 'Copy message';
        fallbackActions.hidden = false;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send message';
      }
    });
  }

  /* ── 9. Live Discord Status & Your city Clock ──────────────────── */
  const istTime = document.querySelector('#ist-time');
  const istDate = document.querySelector('#ist-date');
  if (istTime && istDate) {
    const timeFmt = new Intl.DateTimeFormat('en-IN', {
      timeZone: window.PORTFOLIO_CONFIG.timezone || 'UTC',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    const dateFmt = new Intl.DateTimeFormat('en-IN', {
      timeZone: window.PORTFOLIO_CONFIG.timezone || 'UTC',
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const updateClock = () => {
      const now = new Date();
      istTime.textContent = timeFmt.format(now);
      istDate.textContent = dateFmt.format(now);
    };
    updateClock();
    setInterval(updateClock, 30000);
  }

  const avatar = document.querySelector('#discord-avatar');
  const status = document.querySelector('#discord-presence');
  const statusPill = document.querySelector('#discord-presence-pill');
  const activity = document.querySelector('#discord-activity');
  const nameEl = document.querySelector('#discord-name');
  const userId = window.PORTFOLIO_CONFIG?.socials?.discord?.id;
  if (avatar && status && userId) {
    let timer;
    let requesting = false;
    async function refreshPresence() {
      if (document.hidden || requesting) return;
      requesting = true;
      try {
        const response = await fetch('https://api.lanyard.rest/v1/users/' + userId, { signal: AbortSignal.timeout(8000) });
        if (!response.ok) throw new Error('Presence unavailable');
        const result = await response.json();
        if (!result.success || !result.data?.discord_user) throw new Error('Presence unavailable');
        const data = result.data;
        const labels = { online: 'Online', idle: 'Away', dnd: 'Do not disturb', offline: 'Offline' };
        const current = data.discord_status;
        status.textContent = labels[current] || 'Connect on Discord';
        status.dataset.status = labels[current] ? current : 'unknown';
        if (statusPill) statusPill.dataset.status = labels[current] ? current : 'unknown';
        const user = data.discord_user;
        if (nameEl && user.username) nameEl.textContent = '@' + user.username;
        if (user.avatar && /^[a-zA-Z0-9_]+$/.test(user.avatar)) {
          avatar.src = 'https://cdn.discordapp.com/avatars/' + userId + '/' + user.avatar + '.webp?size=160';
        }
        if (activity) {
          const playing = data.activities?.find((item) => item.type === 0 || item.type === 3);
          const text =
            data.listening_to_spotify && data.spotify
              ? `Listening to ${data.spotify.song} by ${data.spotify.artist}`
              : playing
                ? `${playing.type === 3 ? 'Watching ' : 'Playing '}${playing.name}`
                : 'Direct Discord profile';
          activity.textContent = text;
          activity.closest('.signal-readout')?.classList.toggle('is-active', Boolean(data.listening_to_spotify || playing));
        }
      } catch {
        status.textContent = 'Connect on Discord';
        delete status.dataset.status;
        if (statusPill) delete statusPill.dataset.status;
        if (activity) {
          activity.textContent = 'Direct Discord profile';
          activity.closest('.signal-readout')?.classList.remove('is-active');
        }
      } finally {
        requesting = false;
      }
    }
    function sync() {
      clearInterval(timer);
      if (!document.hidden) {
        refreshPresence();
        timer = setInterval(refreshPresence, 60000);
      }
    }
    avatar.addEventListener('error', () => {
      if (!avatar.src.endsWith('/assets/avatar.svg')) avatar.src = 'assets/avatar.svg';
    });
    document.addEventListener('visibilitychange', sync);
    sync();
  }

  /* ── 10. Opposing Community Server Marquee & Pointer Hover Fill ── */
  const ticker = document.querySelector('#community-ticker');
  if (ticker) {
    for (const track of ticker.querySelectorAll('.ticker-track')) {
      const group = track.querySelector('.ticker-group');
      if (!group) continue;
      const mirror = group.cloneNode(true);
      mirror.setAttribute('aria-hidden', 'true');
      mirror.setAttribute('inert', '');
      for (const link of mirror.querySelectorAll('a')) {
        link.tabIndex = -1;
      }
      track.append(mirror);
    }

    if (finePointer() && !reducedMotion()) {
      const setTickerOrigin = (card, event) => {
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const tx = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
        const ty = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
        card.style.setProperty('--tx', `${tx.toFixed(1)}%`);
        card.style.setProperty('--ty', `${ty.toFixed(1)}%`);
      };

      ticker.addEventListener('pointerover', (event) => {
        const card = event.target.closest('.ticker-card');
        if (!card || (event.relatedTarget && card.contains(event.relatedTarget))) return;
        setTickerOrigin(card, event);
        card.classList.add('is-hovered');
      });

      ticker.addEventListener('pointerout', (event) => {
        const card = event.target.closest('.ticker-card');
        if (!card || (event.relatedTarget && card.contains(event.relatedTarget))) return;
        setTickerOrigin(card, event);
        card.classList.remove('is-hovered');
      });
    }
  }
})();
