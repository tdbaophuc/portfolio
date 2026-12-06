document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== MOBILE MENU ===== */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const navItems = document.querySelectorAll('.nav-link');

  const setMenu = open => {
    hamburger.classList.toggle('active', open);
    navLinks.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  hamburger.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
  navItems.forEach(item => item.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      setMenu(false);
      hamburger.focus();
    }
  });

  /* ===== SCROLL REVEAL ===== */
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal-up, .reveal-fade').forEach(el => revealObserver.observe(el));

  /* ===== NUMBER COUNTERS ===== */
  const counters = document.querySelectorAll('.stat-num[data-target]');
  const statsSection = document.querySelector('.about-stats');

  const fmt = n => Number(n).toLocaleString('en-US');
  const finalText = counter => fmt(counter.dataset.target) + (counter.dataset.suffix || '');

  const animateCounter = counter => {
    const target = Number(counter.dataset.target);
    const duration = 1600;
    const start = performance.now();
    const tick = now => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      if (progress < 1) {
        counter.textContent = fmt(Math.round(target * eased));
        requestAnimationFrame(tick);
      } else {
        counter.textContent = finalText(counter);
      }
    };
    requestAnimationFrame(tick);
  };

  if (statsSection && !reduceMotion) {
    counters.forEach(counter => { counter.textContent = '0'; });
    const statsObserver = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        counters.forEach(animateCounter);
        statsObserver.disconnect();
      }
    }, { threshold: 0.5 });
    statsObserver.observe(statsSection);
  }

  /* ===== SCROLL-DRIVEN UPDATES (one rAF per frame) ===== */
  const navbar = document.querySelector('.navbar');
  const sections = document.querySelectorAll('section[id]');
  const layers = reduceMotion ? [] : document.querySelectorAll('.scene-layer[data-depth]');
  const hero = document.getElementById('hero');
  let ticking = false;

  const onFrame = () => {
    ticking = false;
    const y = window.scrollY;

    navbar.classList.toggle('scrolled', y > 50);

    // A section is current once its top passes a line a third of the way down the screen.
    // At the very bottom the last section wins: on tall screens it can never reach that line.
    const line = window.innerHeight / 3;
    const atBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 2;
    let current = '';
    sections.forEach(section => {
      if (section.getBoundingClientRect().top <= line) current = section.id;
    });
    if (atBottom && sections.length) current = sections[sections.length - 1].id;
    navItems.forEach(item => {
      item.classList.toggle('active', item.getAttribute('href') === `#${current}`);
    });

    // Near mountains move faster than far ones; stop once the hero has left the screen.
    if (y < hero.offsetHeight) {
      layers.forEach(layer => {
        layer.style.transform = `translate3d(0, ${(y * Number(layer.dataset.depth)).toFixed(1)}px, 0)`;
      });
    }
  };

  const requestFrame = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onFrame);
    }
  };

  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', requestFrame, { passive: true });
  onFrame();

  /* ===== CONTACT FORM ===== */
  // data-endpoint set (Formspree / Web3Forms): POST and report the real result.
  // data-endpoint empty: open the visitor's email app with the message filled in.
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const btn = contactForm.querySelector('button[type="submit"]');
    const status = document.getElementById('formStatus');
    const idleContent = btn.innerHTML;

    const setStatus = (text, kind = '') => {
      status.textContent = text;
      status.className = 'form-status' + (kind ? ` is-${kind}` : '');
    };

    contactForm.addEventListener('submit', async e => {
      e.preventDefault();
      const data = new FormData(contactForm);
      if (data.get('_gotcha')) return; // bot filled the hidden field

      // A Web3Forms endpoint without its access key cannot send; fall back to email instead of failing.
      const key = contactForm.querySelector('input[name="access_key"]');
      const endpoint = key && !key.value ? '' : contactForm.dataset.endpoint;
      if (!endpoint) {
        const to = contactForm.dataset.mailto;
        const subject = `Portfolio contact from ${data.get('name')}`;
        const body = `${data.get('message')}

${data.get('name')} <${data.get('email')}>`;
        window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        setStatus(`Your email app should open with this message. If it does not, write to ${to}.`);
        return;
      }

      btn.disabled = true;
      btn.innerHTML = '<span>Sending…</span> <i class="fas fa-spinner fa-spin" aria-hidden="true"></i>';
      setStatus('');
      try {
        const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
        contactForm.reset();
        setStatus('Thanks, your message was sent. I will reply by email.', 'ok');
      } catch {
        setStatus(`Sorry, the message could not be sent. Please email ${contactForm.dataset.mailto} instead.`, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = idleContent;
      }
    });
  }

  /* ===== PROJECT VIDEOS ===== */
  // Play only while on screen; never autoplay when the visitor asked for reduced motion.
  document.querySelectorAll('.media-video').forEach(figure => {
    const video = figure.querySelector('video');
    const toggle = figure.querySelector('.media-toggle');
    let userPaused = reduceMotion;

    // Upright cut on phones, wide cut on tablets and desktops; swap if the screen crosses the line.
    if (figure.dataset.wide) {
      const phone = window.matchMedia('(max-width: 767px)');
      const pick = () => {
        const tall = Boolean(phone.matches && figure.dataset.tall);
        const src = tall ? figure.dataset.tall : figure.dataset.wide;
        if (video.getAttribute('src') === src) return;
        const wasPlaying = !video.paused;
        figure.classList.toggle('is-tall', tall);
        video.poster = tall ? figure.dataset.tallPoster : figure.dataset.widePoster;
        video.src = src;
        if (wasPlaying) video.play().catch(() => {});
      };
      pick();
      phone.addEventListener('change', pick);
    }

    const render = () => {
      const playing = !video.paused;
      toggle.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
      toggle.innerHTML = `<i class="fas fa-${playing ? 'pause' : 'play'}" aria-hidden="true"></i>`;
    };
    video.addEventListener('play', render);
    video.addEventListener('pause', render);

    toggle.addEventListener('click', () => {
      if (video.paused) { userPaused = false; video.play().catch(() => {}); }
      else { userPaused = true; video.pause(); }
    });

    let inView = false;
    let inLightbox = false;
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !userPaused && !inLightbox) video.play().catch(() => {});
      else if (!inView) video.pause();
    }, { threshold: 0.4 }).observe(video);
    render();

    // Full promo with sound in a dialog; only downloaded when opened.
    // Upright phones get the 9:16 cut, everything else 16:9.
    const lightbox = document.getElementById(figure.querySelector('.media-expand')?.getAttribute('aria-controls') || '');
    if (lightbox && figure.dataset.wide) {
      const player = lightbox.querySelector('video');
      const portrait = window.matchMedia('(max-width: 767px) and (orientation: portrait)');
      const open = () => {
        if (lightbox.open) return;
        const tall = Boolean(portrait.matches && figure.dataset.tall);
        const src = tall ? figure.dataset.tall : figure.dataset.wide;
        lightbox.dataset.cut = tall ? 'tall' : 'wide';
        if (player.getAttribute('src') !== src) {
          player.poster = tall ? figure.dataset.tallPoster : figure.dataset.widePoster;
          player.src = src;
        }
        inLightbox = true;
        video.pause();
        lightbox.showModal();
        player.play().catch(() => {});
      };
      figure.querySelector('.media-expand').addEventListener('click', open);
      video.addEventListener('click', open);
      lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
      lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });
      lightbox.addEventListener('close', () => {
        player.pause();
        inLightbox = false;
        if (inView && !userPaused) video.play().catch(() => {});
        figure.querySelector('.media-expand').focus();
      });
    }
  });
});
