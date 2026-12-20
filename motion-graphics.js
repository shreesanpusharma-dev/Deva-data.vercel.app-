(() => {
  'use strict';

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function bootMotion() {
    // 1. Top glowing scroll progress bar on all pages
    if (!document.querySelector('.mg-progress-bar')) {
      const bar = document.createElement('div');
      bar.className = 'mg-progress-bar';
      bar.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('div');
      fill.className = 'mg-progress-fill';
      bar.appendChild(fill);
      document.body.prepend(bar);

      const heroBg = document.querySelector('.hero-motion-bg svg');
      const contactBg = document.querySelector('.contact-motion-bg svg');
      const contactSec = document.querySelector('section.contact');

      let ticking = false;
      const onScroll = () => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        const y = window.scrollY || 0;
        const pct = Math.min(1, Math.max(0, y / max));
        fill.style.transform = `scaleX(${pct})`;

        if (!reduced) {
          // Smooth scroll-linked parallax on hero & contact motion graphics
          if (heroBg) {
            const heroShift = Math.min(84, y * 0.16);
            heroBg.style.setProperty('--mg-hero-y', `${heroShift.toFixed(1)}px`);
          }
          if (contactBg && contactSec) {
            const rect = contactSec.getBoundingClientRect();
            const vh = window.innerHeight || 800;
            const rel = Math.max(-1, Math.min(1, (rect.top - vh * 0.5) / vh));
            contactBg.style.setProperty('--mg-contact-y', `${(rel * 36).toFixed(1)}px`);
          }
        }
        ticking = false;
      };

      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(onScroll);
        }
      }, { passive: true });
      onScroll();
    }

    if (reduced) return;

    document.documentElement.classList.add('mg-js');

    // 2. Add animated scroll-triggered accent divider lines to each major section
    document.querySelectorAll('section.section').forEach((sec) => {
      if (!sec.querySelector('.mg-section-rule')) {
        const rule = document.createElement('span');
        rule.className = 'mg-section-rule';
        rule.setAttribute('aria-hidden', 'true');
        sec.prepend(rule);
      }
    });

    // 3. Assign scroll-reveal classes with clean staggered choreography
    document.querySelectorAll('.section-label').forEach((el) => {
      el.classList.add('mg-reveal-left');
    });

    document.querySelectorAll('.section-content > h2, .about-copy > h2, .contact h2, main article > h1, main article > h2').forEach((el) => {
      el.classList.add('mg-reveal-heading');
    });

    const cardGroups = [
      '.intro-grid > div, .profile-swipe',
      '.skill-row',
      '#work .work-item',
      '#guides .work-item',
      '.guide-card, .resource-card, .track-card',
      '.metric',
      '.about-copy p, .education-note, .project-download-wrap, .panel, .contact-grid'
    ];

    cardGroups.forEach((selector) => {
      document.querySelectorAll(selector).forEach((el, idx) => {
        el.classList.add('mg-reveal');
        const delay = Math.min(280, (idx % 5) * 75);
        el.style.setProperty('--mg-delay', `${delay}ms`);
      });
    });

    // 4. Mark case-study SVG chart bars for smooth horizontal growth
    document.querySelectorAll('svg rect[width]').forEach((rect, idx) => {
      if (parseFloat(rect.getAttribute('width') || '0') > 120) {
        rect.classList.add('mg-chart-bar');
        rect.style.setProperty('--mg-delay', `${idx * 120}ms`);
      }
    });

    // 5. KPI count-up helper for case study metrics
    const animateMetric = (el) => {
      const strong = el.querySelector('strong');
      if (!strong || strong.dataset.mgCounted) return;
      const raw = strong.textContent.trim();
      const m = raw.match(/^([^0-9]*)([0-9,]+)(.*)$/);
      if (!m) return;
      strong.dataset.mgCounted = '1';
      const prefix = m[1];
      const target = parseInt(m[2].replace(/,/g, ''), 10);
      const suffix = m[3];
      if (!Number.isFinite(target) || target <= 0) return;

      const dur = 850;
      const t0 = performance.now();
      const format = (n) => prefix + n.toLocaleString('en-IN') + suffix;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        strong.textContent = format(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step);
        else strong.textContent = raw;
      };
      requestAnimationFrame(step);
    };

    const revealEl = (el) => {
      el.classList.add('mg-in-view');
      if (el.classList.contains('metric')) animateMetric(el);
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
        { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
      );

      document.querySelectorAll('.mg-reveal, .mg-reveal-heading, .mg-reveal-left, .mg-chart-bar').forEach((el) => io.observe(el));

      const secIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('mg-sec-active');
              secIo.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      document.querySelectorAll('section.section').forEach((s) => secIo.observe(s));

      // Fail-safe so above-the-fold items never stay hidden
      setTimeout(() => {
        document.querySelectorAll('.mg-reveal:not(.mg-in-view), .mg-reveal-heading:not(.mg-in-view), .mg-reveal-left:not(.mg-in-view)').forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 1.15) revealEl(el);
        });
      }, 420);
    } else {
      document.querySelectorAll('.mg-reveal, .mg-reveal-heading, .mg-reveal-left, .mg-chart-bar').forEach(revealEl);
      document.querySelectorAll('section.section').forEach((s) => s.classList.add('mg-sec-active'));
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootMotion);
  } else {
    bootMotion();
  }
})();
