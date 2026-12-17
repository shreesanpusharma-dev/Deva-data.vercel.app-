(() => {
  'use strict';

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function bootMotion() {
    // 1. Copy email button handler (Contact section)
    document.querySelectorAll('[data-copy-email]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const email = btn.getAttribute('data-copy-email') || 'ramaspd.com@gmail.com';
        const orig = btn.textContent;
        try {
          await navigator.clipboard.writeText(email);
          btn.textContent = 'Copied!';
        } catch {
          btn.textContent = email;
        }
        setTimeout(() => {
          btn.textContent = orig;
        }, 2000);
      });
    });

    // 2. Reading progress bar on guides & case study pages
    const isLongForm = /\/(guides|projects|resources)\//.test(window.location.pathname);
    if (isLongForm && !document.querySelector('.mg-progress-bar')) {
      const bar = document.createElement('div');
      bar.className = 'mg-progress-bar';
      bar.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('div');
      fill.className = 'mg-progress-fill';
      bar.appendChild(fill);
      document.body.prepend(bar);

      let ticking = false;
      const updateBar = () => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        const pct = Math.min(1, Math.max(0, window.scrollY / max));
        fill.style.transform = `scaleX(${pct})`;
        ticking = false;
      };
      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateBar);
        }
      }, { passive: true });
      updateBar();
    }

    if (reduced) return;

    // 3. Scroll-reveal choreography with fail-safe visibility
    document.documentElement.classList.add('mg-js');

    const targets = document.querySelectorAll(
      '.intro-grid > div, .profile-swipe, .work-item, .skill-row, .guide-card, .resource-card, .track-card, .metric, .panel, .contact-grid'
    );

    targets.forEach((el, idx) => {
      el.classList.add('mg-reveal');
      const delay = Math.min(240, (idx % 4) * 70);
      el.style.setProperty('--mg-delay', `${delay}ms`);
    });

    // Mark case-study SVG chart bars for smooth grow-in
    document.querySelectorAll('svg rect[width]').forEach((rect, idx) => {
      if (parseFloat(rect.getAttribute('width') || '0') > 120) {
        rect.classList.add('mg-chart-bar');
        rect.style.setProperty('--mg-delay', `${idx * 110}ms`);
      }
    });

    const revealEl = (el) => {
      el.classList.add('mg-in-view');
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              revealEl(entry.target);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
      );

      document.querySelectorAll('.mg-reveal, .mg-chart-bar').forEach((el) => io.observe(el));

      // Fail-safe: ensure everything above/near viewport reveals even on fast programmatic scroll
      setTimeout(() => {
        document.querySelectorAll('.mg-reveal:not(.mg-in-view)').forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 1.15) revealEl(el);
        });
      }, 450);
    } else {
      document.querySelectorAll('.mg-reveal, .mg-chart-bar').forEach(revealEl);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootMotion);
  } else {
    bootMotion();
  }
})();
