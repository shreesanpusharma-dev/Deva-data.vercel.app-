(() => {
  'use strict';

  function bootAtelier() {
    // 1. Mobile nav drawer toggle
    const menuBtn = document.querySelector('[data-menu-toggle]');
    const mobileNav = document.querySelector('[data-mobile-nav]');
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener('click', () => {
        const open = mobileNav.classList.toggle('is-open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      mobileNav.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          mobileNav.classList.remove('is-open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // 2. Auto-playing ink-sketch video (Desktop, Laptop & Tablet >= 768px) — zero controls, bulletproof autoplay
    const video = document.querySelector('.atelier-sketch-video');
    if (video) {
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.playsInline = true;
      video.controls = false;
      video.removeAttribute('controls');

      const tryPlay = () => {
        if (window.innerWidth < 768) {
          if (!video.paused) video.pause();
          return;
        }
        if (video.paused) {
          const p = video.play();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      };

      tryPlay();
      video.addEventListener('loadeddata', tryPlay);
      video.addEventListener('canplay', tryPlay);
      window.addEventListener('resize', tryPlay, { passive: true });
      const unlock = () => {
        tryPlay();
        if (!video.paused || window.innerWidth < 768) {
          window.removeEventListener('pointerdown', unlock);
          window.removeEventListener('scroll', unlock);
        }
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('scroll', unlock, { passive: true });
    }

    // 3. Top reading progress hairline
    const fill = document.querySelector('.atelier-progress-fill');
    if (fill) {
      let ticking = false;
      const update = () => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(1, Math.max(0, (window.scrollY || 0) / max));
        fill.style.transform = `scaleX(${pct})`;
        ticking = false;
      };
      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      }, { passive: true });
      update();
    }

    // 4. Scroll-triggered skill accent bars, sparklines & editorial reveals
    const targets = document.querySelectorAll('.atelier-skill-col, .atelier-work-row, .atelier-reveal');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
      targets.forEach((el) => io.observe(el));

      // Safety sweep so elements already in viewport animate immediately on load
      setTimeout(() => {
        targets.forEach((el) => {
          if (el.getBoundingClientRect().top < window.innerHeight * 1.1) {
            el.classList.add('is-visible');
          }
        });
      }, 140);
    } else {
      targets.forEach((el) => el.classList.add('is-visible'));
    }

    // 5. Dynamic copyright year
    const yr = document.getElementById('year');
    if (yr) yr.textContent = new Date().getFullYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootAtelier);
  } else {
    bootAtelier();
  }
})();
