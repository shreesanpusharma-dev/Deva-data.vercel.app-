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

    // 2. Auto-playing 20s colorful merged-skills video (Desktop, Laptop & Tablet >= 768px) — zero controls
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

    // 3. Top scroll progress hairline + gentle desktop hero video glide
    const fill = document.querySelector('.atelier-progress-fill');
    const stage = document.querySelector('.atelier-sketch-stage');
    if (fill || stage) {
      let ticking = false;
      const update = () => {
        const y = window.scrollY || 0;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(1, Math.max(0, y / max));
        if (fill) fill.style.transform = `scaleX(${pct})`;
        if (stage && window.innerWidth >= 768) {
          const shift = Math.min(22, y * 0.05);
          stage.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
        }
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

    // 4. Scroll-triggered dividers, skill bars, workflow rail, sparklines & editorial reveals
    const targets = document.querySelectorAll(
      '.atelier-rule, .atelier-skill-col, .atelier-workflow-track, .atelier-work-row, .atelier-reveal'
    );
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
      targets.forEach((el) => io.observe(el));

      setTimeout(() => {
        targets.forEach((el) => {
          if (el.getBoundingClientRect().top < window.innerHeight * 1.05) {
            el.classList.add('is-visible');
          }
        });
      }, 160);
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
