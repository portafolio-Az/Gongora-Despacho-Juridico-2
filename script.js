/* ============================================================
   GÓNGORA DESPACHOS — script.js
   Funcionalidades: Navbar, Slider, Scroll Reveal, WhatsApp Form, Loader
   ============================================================ */

'use strict';

/* ── Helpers ──────────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ─── 0. LOADER (pantalla de carga) ─────────────────────── */
(function initLoader() {
  const loader = $('#loader');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      setTimeout(() => {
        loader.style.display = 'none';
      }, 500);
    }, 300); // pequeño retardo para asegurar que todo se vea bien
  });
})();

/* ─── 1. NAVBAR: scroll class + mobile toggle ─────────────── */
(function initNavbar() {
  const navbar    = $('#navbar');
  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  const mobileAreaToggle = $('#mobileAreaToggle');
  const mobileAreaSub    = $('#mobileAreaSub');

  if (!navbar) return;

  // Scroll class
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Hamburger toggle
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target) && !mobileMenu.contains(e.target)) {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      }
    });

    // Close on nav link click
    $$('.nav__mobile-link', mobileMenu).forEach(link => {
      if (!link.id) {
        link.addEventListener('click', () => {
          hamburger.classList.remove('open');
          mobileMenu.classList.remove('open');
          document.body.style.overflow = '';
        });
      }
    });
  }

  // Mobile submenu toggle
  if (mobileAreaToggle && mobileAreaSub) {
    mobileAreaToggle.addEventListener('click', () => {
      const isVisible = mobileAreaSub.style.display !== 'none';
      mobileAreaSub.style.display = isVisible ? 'none' : 'block';
      mobileAreaToggle.textContent = isVisible
        ? 'Áreas de Práctica ▾'
        : 'Áreas de Práctica ▴';
    });
  }

  // Smooth scroll for anchor links
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();

      const headerH = parseInt(
        getComputedStyle(document.documentElement)
          .getPropertyValue('--header-h'), 10
      ) || 118;

      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - headerH - 8,
        behavior: 'smooth'
      });

      // Close mobile menu
      hamburger && hamburger.classList.remove('open');
      mobileMenu && mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
})();

/* ─── 2. HERO SLIDER ─────────────────────────────────────── */
(function initSlider() {
  const slides = $$('.hero__slide');
  const dots   = $$('.hero__dot');
  const prevBtn = $('#slidePrev');
  const nextBtn = $('#slideNext');

  if (!slides.length) return;

  let current   = 0;
  let timer     = null;
  const INTERVAL = 5500;

  function goTo(index) {
    slides[current].classList.remove('active');
    dots[current]?.classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current]?.classList.add('active');
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startAuto() {
    clearInterval(timer);
    timer = setInterval(next, INTERVAL);
  }

  function resetAuto() {
    startAuto();
  }

  nextBtn && nextBtn.addEventListener('click', () => { next(); resetAuto(); });
  prevBtn && prevBtn.addEventListener('click', () => { prev(); resetAuto(); });

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      goTo(parseInt(dot.dataset.slide));
      resetAuto();
    });
  });

  // Keyboard
  document.addEventListener('keydown', (e) => {
    const hero = $('.hero');
    if (!hero) return;
    if (e.key === 'ArrowRight') { next(); resetAuto(); }
    if (e.key === 'ArrowLeft')  { prev(); resetAuto(); }
  });

  // Touch swipe
  const hero = $('.hero');
  if (hero) {
    let touchStartX = 0;
    hero.addEventListener('touchstart', e => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    hero.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 50) {
        dx < 0 ? next() : prev();
        resetAuto();
      }
    }, { passive: true });
  }

  startAuto();
})();

/* ─── 3. SCROLL REVEAL ───────────────────────────────────── */
(function initScrollReveal() {
  const reveals = $$('.reveal');
  if (!reveals.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  reveals.forEach(el => observer.observe(el));
})();

/* ─── 4. SCROLL TO TOP BUTTON ────────────────────────────── */
(function initScrollTop() {
  const btn = $('#scrollTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ─── 5. WHATSAPP FORM ───────────────────────────────────── */
(function initWhatsAppForm() {
  const btn = $('#sendWa');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const nombre  = ($('#nombre')?.value || '').trim();
    const telefono = ($('#telefono')?.value || '').trim();
    const email   = ($('#email')?.value || '').trim();
    const asunto  = ($('#asunto')?.value || '').trim();
    const mensaje = ($('#mensaje')?.value || '').trim();

    // Validation
    if (!nombre) { showAlert('Por favor ingrese su nombre completo.', 'error'); return; }
    if (!telefono) { showAlert('Por favor ingrese su teléfono.', 'error'); return; }
    if (!asunto) { showAlert('Por favor seleccione un área legal.', 'error'); return; }
    if (!mensaje) { showAlert('Por favor describa brevemente su caso.', 'error'); return; }

    const text = [
      `🏛️ *Contacto desde Góngora Despachos*`,
      ``,
      `👤 *Nombre:* ${nombre}`,
      `📞 *Teléfono:* ${telefono}`,
      email ? `✉️ *Correo:* ${email}` : '',
      `⚖️ *Área Legal:* ${asunto}`,
      ``,
      `📝 *Mensaje:*`,
      mensaje,
    ].filter(l => l !== undefined && !(l === '' && !email)).join('\n');

    const wa = `https://wa.me/525544705244?text=${encodeURIComponent(text)}`;
    window.open(wa, '_blank', 'noopener,noreferrer');
    showAlert('¡Mensaje preparado! Se abrirá WhatsApp para enviarlo.', 'success');
  });

  function showAlert(message, type) {
    const existing = document.querySelector('.form-alert');
    if (existing) existing.remove();

    const alert = document.createElement('div');
    alert.className = 'form-alert';
    alert.textContent = message;
    Object.assign(alert.style, {
      padding: '12px 18px',
      marginTop: '12px',
      borderRadius: '4px',
      fontSize: '.875rem',
      fontWeight: '500',
      background: type === 'success' ? '#d4edda' : '#f8d7da',
      color: type === 'success' ? '#155724' : '#721c24',
      border: `1px solid ${type === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
      animation: 'fadeIn .3s ease'
    });

    btn.insertAdjacentElement('afterend', alert);
    setTimeout(() => alert.remove(), 4000);
  }
})();

/* ─── 6. NAVBAR ACTIVE STATE on scroll ──────────────────── */
(function initNavActiveState() {
  const sections = $$('section[id], main > section');
  const navLinks = $$('.nav__link:not(.nav__cta)');
  if (!sections.length || !navLinks.length) return;

  const headerH = () => {
    const h = getComputedStyle(document.documentElement).getPropertyValue('--header-h');
    return parseInt(h, 10) || 118;
  };

  function updateActive() {
    const scrollY = window.scrollY + headerH() + 20;

    let activeId = null;
    sections.forEach(sec => {
      if (sec.offsetTop <= scrollY) {
        activeId = sec.id;
      }
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href') || '';
      const isActive = href === `#${activeId}` ||
        (href === 'index.html' && (!activeId || activeId === 'inicio'));
      link.classList.toggle('active', isActive);
    });
  }

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();
})();

/* ─── 7. COUNTER ANIMATION ──────────────────────────────── */
(function initCounters() {
  const counters = $$('[data-count]');
  if (!counters.length) return;

  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 1800;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(eased * target);
      el.textContent = prefix + value.toLocaleString('es-MX') + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

/* ─── 8. HOVER PARALLAX on cards (subtle) ───────────────── */
(function initCardTilt() {
  const cards = $$('.area-card, .why__feature, .process__step');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-6px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ─── 9. PAGE TRANSITION (internal links) ────────────────── */
(function initPageTransition() {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity .4s ease';

  window.addEventListener('load', () => {
    requestAnimationFrame(() => {
      document.body.style.opacity = '1';
    });
  });

  $$('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') ||
        href.startsWith('mailto') || href.startsWith('tel') ||
        href.startsWith('https') || a.target === '_blank') return;

    a.addEventListener('click', (e) => {
      e.preventDefault();
      document.body.style.opacity = '0';
      setTimeout(() => { window.location.href = href; }, 380);
    });
  });
})();

/* ─── 10. CSS fadeIn keyframe injection ─────────────────── */
(function injectStyles() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes fadeIn {
      from { opacity:0; transform:translateY(-6px); }
      to   { opacity:1; transform:translateY(0); }
    }
  `;
  document.head.appendChild(style);
})();

/* ── Console credit ───────────────────────────────────────── */
console.log(
  '%c⚖ Góngora Despachos Jurídicos',
  'font-size:16px;font-weight:bold;color:#C9A84C;background:#0B1F3A;padding:8px 16px;border-radius:4px'
);
console.log('%cMérida, Yucatán | gongoradespachos.com', 'color:#9B9B9B;font-size:12px');