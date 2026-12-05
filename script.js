function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderProjects(projects) {
  const grid = document.getElementById('projects-grid');
  if (!grid || !Array.isArray(projects)) return;

  grid.innerHTML = projects
    .map((project, index) => {
      const revealDelay = index % 3 === 1 ? 'rd1' : index % 3 === 2 ? 'rd2' : '';
      const hasRepo = typeof project.repoUrl === 'string' && project.repoUrl.trim().length > 0;
      const repoHref = hasRepo ? escapeHtml(project.repoUrl) : '#';
      const repoLabel = escapeHtml(project.repoLabel || 'View Repository');
      const badges = (project.badges || [])
        .map(
          (badge) =>
            `<span class="bg-[#2a2a2a]/80 backdrop-blur px-2 py-1 text-[9px] uppercase tracking-tighter rounded-full border border-[#55423e]/30">${escapeHtml(badge)}</span>`
        )
        .join('');
      const thumbMarkup = project.thumbnail
        ? `<img src="${escapeHtml(project.thumbnail)}" alt="${escapeHtml(project.title)} project thumbnail" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()" class="absolute inset-0 w-full h-full object-cover opacity-60 z-0 mix-blend-overlay"/>`
        : '';

      return `
        <article class="reveal ${revealDelay} proj-card group bg-[#1b1b1c] rounded-lg overflow-hidden hover:bg-[#202020] transition-all duration-500">
          <div class="aspect-[16/10] overflow-hidden relative">
            <div class="proj-img w-full h-full flex items-center justify-center relative" style="background: linear-gradient(135deg, ${escapeHtml(project.gradientFrom)}, ${escapeHtml(project.gradientTo)});">
              ${thumbMarkup}
              <span class="material-symbols-outlined relative z-10 drop-shadow-lg" style="font-size:72px;opacity:0.4;color:${escapeHtml(project.iconColor)};">${escapeHtml(project.icon)}</span>
            </div>
            <div class="absolute inset-0 bg-gradient-to-t from-[#1b1b1c]/90 to-transparent z-10 pointer-events-none"></div>
            <div class="absolute top-4 left-4 flex gap-2 flex-wrap">${badges}</div>
            <div class="absolute bottom-3 right-3 text-[9px] font-label uppercase tracking-widest bg-[#1b1b1c]/80 px-2 py-1 rounded" style="color:${escapeHtml(project.statusColor)}99;">${escapeHtml(project.status)}</div>
          </div>
          <div class="p-6">
            <h4 class="proj-title font-headline text-xl italic mb-2 transition-colors text-[#e5e2e1]">${escapeHtml(project.title)}</h4>
            <p class="font-body text-xs text-[#dbc1ba] leading-relaxed mb-4">${escapeHtml(project.description)}</p>
            <div class="flex items-center justify-between">
              <span class="text-[#e6c185] text-xs font-label">${escapeHtml(project.year)}</span>
              <span class="text-[#dbc1ba] text-xs font-label uppercase tracking-widest opacity-60">${escapeHtml(project.category)}</span>
            </div>
            <a href="${repoHref}" ${hasRepo ? 'target="_blank" rel="noopener noreferrer"' : ''} class="mt-4 inline-flex items-center text-xs font-label uppercase tracking-widest text-[#9fd1b8] hover:text-[#ffb4a1] transition-colors">
              ${repoLabel}
              <span class="material-symbols-outlined ml-1" style="font-size:14px;">open_in_new</span>
            </a>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderTickers(tickers) {
  const tickerRoot = document.getElementById('ticker-rows');
  if (!tickerRoot || !Array.isArray(tickers)) return;

  tickerRoot.innerHTML = tickers
    .map((ticker) => {
      const repeated = [...(ticker.items || []), ...(ticker.items || []), ...(ticker.items || []), ...(ticker.items || [])];
      const itemMarkup = repeated
        .map((item) => `<span class="ticker-item">${escapeHtml(item)}<span class="ticker-sep"></span></span>`)
        .join('');
      const animationClass = ticker.direction === 'right' ? 'go-right' : 'go-left';

      return `
        <p class="ticker-label px-6 md:px-12">${escapeHtml(ticker.label)}</p>
        <div class="ticker-wrap">
          <div class="ticker-track ${animationClass}" style="animation-duration:${Number(ticker.duration) || 24}s;">
            ${itemMarkup}
          </div>
        </div>
      `;
    })
    .join('');
}

function renderTimeline(timeline) {
  const timelineRoot = document.getElementById('timeline-list');
  if (!timelineRoot || !Array.isArray(timeline)) return;

  timelineRoot.innerHTML = timeline
    .map((item, index) => {
      const isLast = index === timeline.length - 1;
      const revealDelay = index === 1 ? 'rd1' : index === 2 ? 'rd2' : index >= 3 ? 'rd3' : '';
      const stageColor = item.highlight ? '#ffb4a1' : '#e6c185';
      return `
        <div class="reveal ${revealDelay} flex gap-6">
          <div class="flex flex-col items-center">
            <div class="t-dot"></div>
            ${isLast ? '' : '<div class="w-px flex-grow bg-[#55423e]/40 mt-2"></div>'}
          </div>
          <div class="${isLast ? '' : 'pb-10'}">
            <p class="font-label text-xs uppercase tracking-widest mb-1" style="color:${stageColor};">${escapeHtml(item.stage)}</p>
            <h4 class="font-headline text-xl italic mb-2">${escapeHtml(item.title)}</h4>
            <p class="font-body text-sm text-[#dbc1ba] leading-relaxed">${escapeHtml(item.description)}</p>
          </div>
        </div>
      `;
    })
    .join('');
}

function initializeDataDrivenSections() {
  const content = window.PORTFOLIO_CONTENT || {};
  renderProjects(content.projects);
  renderTickers(content.tickers);
  renderTimeline(content.timeline);
}

const OWNER_EMAIL = 'rounakraj783@gmail.com';

function openMailFallback(payload) {
  const subject = encodeURIComponent(`[Portfolio] ${payload.subject}`);
  const body = encodeURIComponent(
    `Name: ${payload.name}\nEmail: ${payload.email}\n\n${payload.message}`
  );
  window.location.href = `mailto:${OWNER_EMAIL}?subject=${subject}&body=${body}`;
}

async function sendViaFormSubmit(payload) {
  const response = await fetch(`https://formsubmit.co/ajax/${OWNER_EMAIL}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      _subject: `[Portfolio] ${payload.subject}`,
      _captcha: 'false',
      name: payload.name,
      email: payload.email,
      subject: payload.subject,
      message: payload.message,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data?.success === 'false') {
    throw new Error(data?.message || 'FormSubmit delivery failed.');
  }
}

// Mobile menu toggle
function toggleMenu(btn) {
  const menu = document.getElementById('mobile-menu');
  const willOpen = !menu.classList.contains('open');
  menu.classList.toggle('open');
  menu.setAttribute('aria-hidden', String(!willOpen));
  if (btn) {
    btn.setAttribute('aria-expanded', String(willOpen));
  }
}

function initNav() {
  const navLinks = document.querySelectorAll('a[data-section]');
  const sectionIds = ['home', 'projects', 'about', 'contact'];
  function updateNav() {
    let cur = 'home';
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el && window.scrollY >= el.offsetTop - 100) {
        cur = id;
      }
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
      cur = 'contact';
    }
    navLinks.forEach((l) => l.classList.toggle('active', l.dataset.section === cur));
  }

  window.addEventListener('scroll', updateNav, { passive: true });
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) {
      const menu = document.getElementById('mobile-menu');
      const btn = document.querySelector('[aria-controls="mobile-menu"]');
      if (menu && menu.classList.contains('open')) {
        menu.classList.remove('open');
        menu.setAttribute('aria-hidden', 'true');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    }
  });
  updateNav();
}

function initRevealAnimations() {
  const revEls = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    const ro = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible');
            ro.unobserve(e.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revEls.forEach((el) => ro.observe(el));
  } else {
    revEls.forEach((el) => el.classList.add('visible'));
  }
}

function initContactForm() {
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit');
  const formStatus = document.getElementById('form-status');

  if (!contactForm || !submitBtn || !formStatus) return;

  function setFormStatus(message, type) {
    formStatus.textContent = message;
    formStatus.classList.remove('hidden', 'text-[#9fd1b8]', 'text-[#ffb4a1]', 'text-[#e6c185]');
    if (type === 'success') {
      formStatus.classList.add('text-[#9fd1b8]');
    }
    if (type === 'error') {
      formStatus.classList.add('text-[#ffb4a1]');
    }
    if (type === 'info') {
      formStatus.classList.add('text-[#e6c185]');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const payload = {
      name: String(formData.get('name') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      subject: String(formData.get('subject') || '').trim(),
      message: String(formData.get('message') || '').trim(),
      company: String(formData.get('company') || '').trim(),
    };

    if (payload.company) {
      setFormStatus('Message received. I will get back to you within 24-48 hours.', 'success');
      contactForm.reset();
      return;
    }

    if (!payload.name || !payload.email || !payload.subject || !payload.message) {
      setFormStatus('Please fill in all fields before sending.', 'error');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(payload.email)) {
      setFormStatus('Please enter a valid email address.', 'error');
      return;
    }

    if (payload.message.length < 10 || payload.message.length > 2000) {
      setFormStatus('Message must be between 10 and 2000 characters.', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.setAttribute('aria-busy', 'true');
    submitBtn.setAttribute('aria-disabled', 'true');
    submitBtn.textContent = 'Sending...';
    setFormStatus('Sending your message...', 'info');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));
      if (response.status === 400) {
        setFormStatus(data.error || 'Please check your message details and try again.', 'error');
        return;
      }
      if (!response.ok) {
        throw new Error(data.error || 'Unable to send message right now.');
      }

      setFormStatus('Message received. I will get back to you within 24-48 hours.', 'success');
      contactForm.reset();
    } catch (_error) {
      try {
        await sendViaFormSubmit(payload);
        setFormStatus('Message sent successfully via backup channel.', 'success');
        contactForm.reset();
      } catch (_backupError) {
        setFormStatus(
          'Direct send is unavailable right now. Opening your email app with the message prefilled.',
          'error'
        );
        openMailFallback(payload);
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.setAttribute('aria-busy', 'false');
      submitBtn.setAttribute('aria-disabled', 'false');
      submitBtn.textContent = 'Send Message →';
    }
  }

  contactForm.addEventListener('submit', handleSubmit);
}

function initPreloader() {
  const preloader = document.getElementById('preloader');
  const percentEl = document.getElementById('preloader-percent');
  const hudLines = preloader ? [...preloader.querySelectorAll('.hud-line')] : [];

  if (!preloader || !percentEl) {
    document.body.classList.remove('is-loading');
    return;
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const updateHudLines = (pct) => {
    hudLines.forEach((line) => {
      const threshold = Number(line.dataset.threshold || 0);
      if (pct >= threshold) {
        line.classList.add('is-visible');
      }
    });
  };

  const finishLoading = () => {
    percentEl.textContent = '100';
    updateHudLines(100);
    preloader.classList.add('is-done');
    preloader.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-loading');

    window.setTimeout(() => {
      preloader.style.display = 'none';
    }, 720);
  };

  if (prefersReducedMotion) {
    finishLoading();
    return;
  }

  const durationMs = 3400;
  let startTime = null;
  let pageReady = document.readyState === 'complete';

  window.addEventListener(
    'load',
    () => {
      pageReady = true;
    },
    { once: true }
  );

  // Safety cap in case an external resource is slow
  window.setTimeout(() => {
    pageReady = true;
  }, 4600);

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function step(timestamp) {
    if (startTime === null) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const rawProgress = Math.min(elapsed / durationMs, 1);
    const maxAllowed = pageReady ? 1 : 0.92;
    const effective = Math.min(easeInOutCubic(rawProgress), maxAllowed);
    const pct = Math.round(effective * 100);

    percentEl.textContent = String(pct);
    updateHudLines(pct);

    if (effective < 1 || !pageReady) {
      window.requestAnimationFrame(step);
      return;
    }

    window.setTimeout(finishLoading, 340);
  }

  window.requestAnimationFrame(step);
}

function initializePortfolio() {
  initPreloader();
  const yearEl = document.getElementById('copyright-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
  initializeDataDrivenSections();
  initNav();
  initRevealAnimations();
  initContactForm();
}

initializePortfolio();
