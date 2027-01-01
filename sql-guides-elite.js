(() => {
  'use strict';

  function enhanceGuides() {
    // 1. Wrap standalone <pre> code blocks in macOS / Linear obsidian chrome with 1-click Copy SQL
    document.querySelectorAll('main pre').forEach((pre) => {
      if (pre.closest('.elite-code-wrap') || pre.closest('.arch-card')) return;
      const wrap = document.createElement('div');
      wrap.className = 'elite-code-wrap';

      const bar = document.createElement('div');
      bar.className = 'elite-code-bar';

      const left = document.createElement('div');
      left.style.display = 'flex';
      left.style.alignItems = 'center';
      left.innerHTML = '<span class="elite-code-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="elite-code-lang">PostgreSQL</span>';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'elite-copy-btn';
      btn.textContent = 'Copy SQL';
      btn.addEventListener('click', async () => {
        const text = pre.textContent.trim();
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = 'Copied ✓';
          btn.classList.add('is-copied');
          setTimeout(() => {
            btn.textContent = 'Copy SQL';
            btn.classList.remove('is-copied');
          }, 1800);
        } catch (_e) {
          btn.textContent = 'Select & Copy';
        }
      });

      bar.appendChild(left);
      bar.appendChild(btn);
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(bar);
      wrap.appendChild(pre);
    });

    // 2. Wrap bare tables in responsive Stripe-grade table containers
    document.querySelectorAll('main table').forEach((tbl) => {
      if (tbl.closest('.elite-table-wrap') || tbl.closest('.sql-studio')) return;
      const wrap = document.createElement('div');
      wrap.className = 'elite-table-wrap';
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });

    // 3. Build Sticky Quick-Jump Bar for multi-section SQL guides (>= 3 h2 headings)
    const mainEl = document.querySelector('main');
    if (mainEl && !document.querySelector('.elite-toc-bar')) {
      const headings = [...mainEl.querySelectorAll('h2')].filter((h) => h.textContent.trim().length > 2);
      if (headings.length >= 3) {
        const toc = document.createElement('nav');
        toc.className = 'elite-toc-bar';
        toc.setAttribute('aria-label', 'Jump to section');
        const label = document.createElement('span');
        label.className = 'elite-toc-label';
        label.textContent = 'Sections';
        toc.appendChild(label);

        const links = [];
        headings.slice(0, 8).forEach((h, idx) => {
          if (!h.id) {
            h.id = 'sec-' + idx + '-' + h.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32);
          }
          const a = document.createElement('a');
          a.className = 'elite-toc-link';
          a.href = '#' + h.id;
          a.textContent = h.textContent.trim().slice(0, 34);
          toc.appendChild(a);
          links.push({ h, a });
        });

        const firstHeader = mainEl.querySelector('header, .path-intro, .page-header');
        if (firstHeader && firstHeader.nextSibling) {
          firstHeader.parentNode.insertBefore(toc, firstHeader.nextSibling);
        } else {
          mainEl.prepend(toc);
        }

        if ('IntersectionObserver' in window) {
          const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                links.forEach(({ h, a }) => a.classList.toggle('is-active', h === entry.target));
              }
            });
          }, { rootMargin: '-18% 0px -68% 0px', threshold: 0 });
          links.forEach(({ h }) => io.observe(h));
        }
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhanceGuides);
  } else {
    enhanceGuides();
  }
})();
