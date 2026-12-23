/* ========================================
   NAMPULA SUPER MART — Main JavaScript
   Scroll reveals · Slideshow · Counters · Interactions
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-link, .mobile-cta');
  const backToTop = document.getElementById('back-to-top');
  const yearEl = document.getElementById('year');
  const hero = document.querySelector('.hero');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  // Year
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Hero load
  if (hero) {
    requestAnimationFrame(() => hero.classList.add('loaded'));
  }

  // ---- Scroll handler ----
  const onScroll = () => {
    const y = window.scrollY;

    header.classList.toggle('scrolled', y > 50);
    backToTop.classList.toggle('visible', y > 500);

    // Active nav
    let current = '';
    sections.forEach((sec) => {
      if (y >= sec.offsetTop - 130) current = sec.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- Mobile menu ----
  if (menuToggle && mobileMenu) {
    const closeMenu = () => {
      menuToggle.classList.remove('active');
      mobileMenu.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileMenu.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    menuToggle.addEventListener('click', () => {
      const open = mobileMenu.classList.contains('open');
      if (open) {
        closeMenu();
      } else {
        menuToggle.classList.add('active');
        mobileMenu.classList.add('open');
        menuToggle.setAttribute('aria-expanded', 'true');
        mobileMenu.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }
    });

    mobileLinks.forEach((l) => l.addEventListener('click', closeMenu));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // ---- Back to top ----
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---- Smooth anchors ----
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = header ? header.offsetHeight : 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset + 2;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ---- Intersection Observer for reveals ----
  const revealEls = document.querySelectorAll('.reveal, .reveal-up, .reveal-scale, .reveal-line');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.dataset.delay
              ? parseInt(entry.target.dataset.delay, 10)
              : 0;
            setTimeout(() => {
              entry.target.classList.add('visible');
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // ---- Counter animation ----
  const stats = document.querySelectorAll('.stat-number[data-count]');
  let counted = false;

  const runCounters = () => {
    if (counted) return;
    const about = document.getElementById('sobre');
    if (!about) return;
    const rect = about.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.7) return;

    counted = true;
    stats.forEach((el) => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      const duration = 2000;
      const start = performance.now();

      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(ease * target).toLocaleString('pt-PT');
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target.toLocaleString('pt-PT');
      };
      requestAnimationFrame(tick);
    });
  };

  window.addEventListener('scroll', runCounters, { passive: true });
  runCounters();

  // ---- HERO SLIDESHOW (3 imagens automáticas) ----
  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroDots = document.querySelectorAll('.hero-dot');
  const SLIDE_INTERVAL = 5000;
  let currentSlide = 0;
  let slideTimer = null;
  let isPaused = false;

  const setActiveSlide = (index) => {
    heroSlides.forEach((slide, i) => {
      slide.classList.toggle('active', i === index);
    });
    heroDots.forEach((dot, i) => {
      dot.classList.remove('active');
      // Forçar reinício da animação da barra
      if (i === index) {
        void dot.offsetWidth;
        dot.classList.add('active');
      }
    });
    currentSlide = index;
  };

  const nextSlide = () => {
    const next = (currentSlide + 1) % heroSlides.length;
    setActiveSlide(next);
  };

  const startSlideshow = () => {
    if (heroSlides.length < 2) return;
    stopSlideshow();
    slideTimer = setInterval(() => {
      if (!isPaused) nextSlide();
    }, SLIDE_INTERVAL);
  };

  const stopSlideshow = () => {
    if (slideTimer) {
      clearInterval(slideTimer);
      slideTimer = null;
    }
  };

  if (heroSlides.length > 1) {
    startSlideshow();

    // Click nos indicadores
    heroDots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        setActiveSlide(i);
        // Reinicia temporizador
        startSlideshow();
      });
    });

    // Pausar ao passar o rato no hero (desktop)
    if (hero) {
      hero.addEventListener('mouseenter', () => { isPaused = true; });
      hero.addEventListener('mouseleave', () => { isPaused = false; });

      // Pausa quando o separador não está visível (economiza CPU)
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) isPaused = true;
        else isPaused = false;
      });
    }
  }

  // ---- Parallax subtil nas imagens do hero ----
  const heroImages = document.querySelectorAll('.hero-slide .hero-img');
  if (heroImages.length) {
    window.addEventListener(
      'scroll',
      () => {
        if (window.scrollY < window.innerHeight) {
          const offset = window.scrollY * 0.2;
          heroImages.forEach((img) => {
            img.style.transform = `scale(1.06) translateY(${offset}px)`;
          });
        }
      },
      { passive: true }
    );
  }

  // ---- Share buttons ----
  const pageUrl = window.location.href;
  const pageTitle = document.title;

  document.querySelectorAll('.share-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-share');

      if (type === 'facebook') {
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`,
          '_blank',
          'width=600,height=400'
        );
      } else if (type === 'whatsapp') {
        window.open(
          `https://wa.me/?text=${encodeURIComponent(pageTitle + ' — ' + pageUrl)}`,
          '_blank'
        );
      } else if (type === 'copy') {
        const done = () => {
          const orig = btn.innerHTML;
          btn.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="22" height="22"><path d="M5 13l4 4L19 7"/></svg>';
          btn.style.background = 'var(--green-700)';
          btn.style.color = '#fff';
          setTimeout(() => {
            btn.innerHTML = orig;
            btn.style.background = '';
            btn.style.color = '';
          }, 2000);
        };

        if (navigator.clipboard) {
          navigator.clipboard.writeText(pageUrl).then(done).catch(() => {
            const inp = document.createElement('input');
            inp.value = pageUrl;
            document.body.appendChild(inp);
            inp.select();
            document.execCommand('copy');
            document.body.removeChild(inp);
            done();
          });
        }
      }
    });
  });

  // ---- AOS init ----
  if (window.AOS) {
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80,
      disable: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    });
  }
});