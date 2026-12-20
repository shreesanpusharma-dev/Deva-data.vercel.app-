(() => {
  'use strict';

  // 5-Skill Color Spectrum (SQL Cobalt, Excel Emerald, Power BI Amber Gold, Python Sky, AI Indigo)
  const SKILL_RGB = [
    [37, 99, 235],
    [16, 185, 129],
    [245, 158, 11],
    [14, 165, 233],
    [99, 102, 241]
  ];

  // Live 60fps 5-color skill-spectrum canvas for the Luminous Light Hero
  // Runs reliably on every laptop, tablet, and phone (even if <video> autoplay is paused)
  function initHeroCanvas(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nodes = [];
    const COUNT = 32;

    const resize = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      w = Math.max(300, rect.width);
      h = Math.max(260, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    for (let i = 0; i < COUNT; i++) {
      const col = SKILL_RGB[i % SKILL_RGB.length];
      nodes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.58,
        vy: (Math.random() - 0.5) * 0.46,
        r: 2.4 + Math.random() * 2.8,
        col
      });
    }

    let rafId = null;
    let visible = true;

    const draw = () => {
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 150) {
            const alpha = (1 - dist / 150) * 0.24;
            ctx.strokeStyle = `rgba(${a.col[0]}, ${a.col[1]}, ${a.col[2]}, ${alpha})`;
            ctx.lineWidth = 1.15;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Soft halo + crisp center dot
        ctx.fillStyle = `rgba(${a.col[0]}, ${a.col[1]}, ${a.col[2]}, 0.16)`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r * 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${a.col[0]}, ${a.col[1]}, ${a.col[2]}, 0.72)`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };

    if ('IntersectionObserver' in window) {
      const visIo = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible && !rafId) rafId = requestAnimationFrame(draw);
        else if (!visible && rafId) { cancelAnimationFrame(rafId); rafId = null; }
      });
      visIo.observe(canvas);
    }
    rafId = requestAnimationFrame(draw);
  }

  // Bulletproof hero video playback across laptops (Chrome/Edge/Safari/Firefox), tablets & phones
  function initHeroVideo(video) {
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');

    const tryPlay = () => {
      if (!video.paused) return;
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };

    tryPlay();
    video.addEventListener('loadeddata', tryPlay, { once: true });
    video.addEventListener('canplay', tryPlay, { once: true });

    // If a strict browser defers autoplay until first interaction, start on first gesture
    const unlock = () => {
      tryPlay();
      if (!video.paused) {
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('scroll', unlock);
        window.removeEventListener('touchstart', unlock);
        window.removeEventListener('keydown', unlock);
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('scroll', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  // Apple / Stripe Sticky Scroll-Presentation Controller for #skills
  function initSkillsPresentation() {
    const chapters = [...document.querySelectorAll('.skill-chapter[data-skill]')];
    const scenes = [...document.querySelectorAll('.stage-scene[data-scene]')];
    const pills = [...document.querySelectorAll('.skill-pill-btn[data-skill]')];
    const stageTitle = document.querySelector('[data-stage-title]');
    if (!chapters.length || !scenes.length) return;

    const titles = {
      sql: 'postgresql · query-pipeline.sql',
      excel: 'microsoft-excel · revenue-model.xlsx',
      pbi: 'power-bi · executive-dashboard.pbix',
      python: 'python · pandas-eda.ipynb',
      aiweb: 'ai-web-dev · codex · claude-code · gemini'
    };

    let activeKey = chapters[0].dataset.skill;

    const setActive = (key) => {
      if (!key) return;
      activeKey = key;
      chapters.forEach((ch) => {
        const match = ch.dataset.skill === key;
        ch.classList.toggle('is-active', match);
        if (match) ch.classList.add('is-seen');
      });
      scenes.forEach((sc) => {
        sc.classList.toggle('is-active', sc.dataset.scene === key);
      });
      pills.forEach((pl) => {
        pl.classList.toggle('is-active', pl.dataset.skill === key);
      });
      if (stageTitle && titles[key]) stageTitle.textContent = titles[key];
    };

    chapters.forEach((ch) => {
      ch.addEventListener('click', () => setActive(ch.dataset.skill));
      ch.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setActive(ch.dataset.skill);
        }
      });
    });

    pills.forEach((pl) => {
      pl.addEventListener('click', () => {
        const key = pl.dataset.skill;
        setActive(key);
        const target = chapters.find((c) => c.dataset.skill === key);
        if (target && window.innerWidth > 920) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });

    if ('IntersectionObserver' in window) {
      const chIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActive(entry.target.dataset.skill);
            }
          });
        },
        { rootMargin: '-30% 0px -40% 0px', threshold: 0.08 }
      );
      chapters.forEach((ch) => chIo.observe(ch));
    }

    setActive(activeKey);
  }

  function bootMotion() {
    // 1. Hero multi-color video + 60fps live canvas
    const bgVideo = document.querySelector('.hero-bg-video');
    initHeroVideo(bgVideo);
    initHeroCanvas(document.querySelector('.hero-live-canvas'));

    // 2. Sticky Skills Presentation Stage
    initSkillsPresentation();

    // 3. Top scroll progress bar + sticky header elevation + smooth parallax
    if (!document.querySelector('.mg-progress-bar')) {
      const bar = document.createElement('div');
      bar.className = 'mg-progress-bar';
      bar.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('div');
      fill.className = 'mg-progress-fill';
      bar.appendChild(fill);
      document.body.prepend(bar);

      const header = document.querySelector('.site-header');
      const contactBg = document.querySelector('.contact-motion-bg svg');
      const contactSec = document.querySelector('section.contact');

      let ticking = false;
      const onScroll = () => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        const y = window.scrollY || 0;
        fill.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;

        if (header) header.classList.toggle('is-scrolled', y > 20);

        if (bgVideo) bgVideo.style.setProperty('--mg-video-y', `${Math.min(54, y * 0.1).toFixed(1)}px`);
        if (contactBg && contactSec) {
          const rect = contactSec.getBoundingClientRect();
          const vh = window.innerHeight || 800;
          const rel = Math.max(-1, Math.min(1, (rect.top - vh * 0.5) / vh));
          contactBg.style.setProperty('--mg-contact-y', `${(rel * 28).toFixed(1)}px`);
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

    document.documentElement.classList.add('mg-js');

    // 4. Architectural scroll-triggered section divider lines
    document.querySelectorAll('section.section').forEach((sec) => {
      if (!sec.querySelector('.mg-section-rule')) {
        const rule = document.createElement('span');
        rule.className = 'mg-section-rule';
        rule.setAttribute('aria-hidden', 'true');
        sec.prepend(rule);
      }
    });

    // 5. Below-the-fold editorial scroll reveals (NEVER hides hero h1/intro!)
    document.querySelectorAll('.section-label').forEach((el) => el.classList.add('mg-reveal-left'));
    document.querySelectorAll('.skills-header h2, .section-content > h2, .about-copy > h2, .contact h2, main article > h1, main article > h2, .path-intro h1, .path-section-title').forEach((el) => el.classList.add('mg-reveal-heading'));

    const groups = [
      '#work .work-item',
      '#guides .work-item',
      '.guide-card, .resource-card, .track-card, .reference-card, .method-item',
      '.metric',
      '.about-copy p, .education-note, .panel, .contact-grid'
    ];
    groups.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el, idx) => {
        el.classList.add('mg-reveal');
        el.style.setProperty('--mg-delay', `${Math.min(220, (idx % 4) * 60)}ms`);
      });
    });

    document.querySelectorAll('svg rect[width]').forEach((rect, idx) => {
      if (parseFloat(rect.getAttribute('width') || '0') > 120) {
        rect.classList.add('mg-chart-bar');
        rect.style.setProperty('--mg-delay', `${idx * 100}ms`);
      }
    });

    const animateMetric = (el) => {
      const strong = el.querySelector('strong');
      if (!strong || strong.dataset.mgCounted) return;
      const raw = strong.textContent.trim();
      const m = raw.match(/^([^0-9]*)([0-9,]+)(.*)$/);
      if (!m) return;
      strong.dataset.mgCounted = '1';
      const prefix = m[1], target = parseInt(m[2].replace(/,/g, ''), 10), suffix = m[3];
      if (!Number.isFinite(target) || target <= 0) return;
      const dur = 800, t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        strong.textContent = prefix + Math.round(target * eased).toLocaleString('en-IN') + suffix;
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
        { threshold: 0.05, rootMargin: '0px 0px -16px 0px' }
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
        { threshold: 0.08 }
      );
      document.querySelectorAll('section.section').forEach((s) => secIo.observe(s));

      // Safety sweep so anything near viewport is guaranteed visible
      setTimeout(() => {
        document.querySelectorAll('.mg-reveal:not(.mg-in-view), .mg-reveal-heading:not(.mg-in-view), .mg-reveal-left:not(.mg-in-view)').forEach((el) => {
          if (el.getBoundingClientRect().top < window.innerHeight * 1.15) revealEl(el);
        });
      }, 300);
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
