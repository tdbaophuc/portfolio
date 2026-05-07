document.addEventListener('DOMContentLoaded', () => {
  
  /* ===== NAVBAR SCROLL EFFECT ===== */
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  /* ===== MOBILE MENU (HAMBURGER) ===== */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const navItems = document.querySelectorAll('.nav-link');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  /* ===== SCROLL REVEAL ANIMATIONS ===== */
  const revealElements = document.querySelectorAll('.reveal-up, .reveal-fade');
  
  const revealOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, revealOptions);

  revealElements.forEach(el => {
    revealObserver.observe(el);
  });

  /* ===== NUMBER COUNTER ANIMATION ===== */
  const counters = document.querySelectorAll('.stat-num[data-target]');
  let hasCounted = false;

  const animateCounters = () => {
    if (hasCounted) return;
    counters.forEach(counter => {
      const target = +counter.getAttribute('data-target');
      const duration = 2000; // ms
      const step = target / (duration / 16); // 60fps
      let current = 0;
      
      const updateCounter = () => {
        current += step;
        if (current < target) {
          counter.innerText = Math.ceil(current);
          requestAnimationFrame(updateCounter);
        } else {
          counter.innerText = target;
          if (counter.parentElement.querySelector('.stat-label').innerText === "Technologies") {
             counter.innerText += "+";
          } else if (counter.parentElement.querySelector('.stat-label').innerText === "Projects Built") {
             counter.innerText += "+";
          }
        }
      };
      updateCounter();
    });
    hasCounted = true;
  };

  const statsSection = document.querySelector('.about-stats');
  if (statsSection) {
    const statsObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        animateCounters();
        statsObserver.unobserve(statsSection);
      }
    }, { threshold: 0.5 });
    statsObserver.observe(statsSection);
  }

  /* ===== ACTIVE NAV LINK ON SCROLL ===== */
  const sections = document.querySelectorAll('section[id]');
  
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (scrollY >= (sectionTop - sectionHeight / 3)) {
        current = section.getAttribute('id');
      }
    });

    navItems.forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('href') === `#${current}`) {
        item.classList.add('active');
      }
    });
  });

  /* ===== PARALLAX EFFECT FOR BACKGROUND GLOWS ===== */
  const glows = document.querySelectorAll('.bg-glow');
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    glows.forEach((glow, index) => {
      const speed = (index + 1) * 0.1;
      glow.style.transform = `translateY(${scrolled * speed}px)`;
    });
  });

  /* ===== CONTACT FORM SUBMISSION MOCK ===== */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const originalText = btn.innerHTML;
      
      btn.innerHTML = `<span>Transmitting...</span> <i class="fas fa-spinner fa-spin"></i>`;
      btn.style.opacity = '0.8';
      btn.disabled = true;

      setTimeout(() => {
        btn.innerHTML = `<span>Transmission Successful</span> <i class="fas fa-check"></i>`;
        btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        
        setTimeout(() => {
          btn.innerHTML = originalText;
          btn.style.background = '';
          btn.style.opacity = '1';
          btn.disabled = false;
          contactForm.reset();
        }, 3000);
      }, 1500);
    });
  }
});
