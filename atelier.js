/* ==========================================================================
   DEVA DATA — Warm Linen Atelier v9 Motion Engine
   Smooth across Desktop, Laptop, Tablet & Mobile (no reduced-motion kill).
   ========================================================================== */
(function () {
  "use strict";

  // 1. Scroll Progress Hairline + Active Nav Highlight
  const progressBar = document.getElementById("scrollProgress");
  const navLinks = Array.from(document.querySelectorAll(".desktop-nav a[href^='#']"));
  const trackedSections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
    if (progressBar) progressBar.style.width = pct.toFixed(2) + "%";

    const probe = window.scrollY + 140;
    let currentId = "";
    for (const sec of trackedSections) {
      if (sec.offsetTop <= probe) currentId = "#" + sec.id;
    }
    navLinks.forEach((a) => {
      a.classList.toggle("is-active", a.getAttribute("href") === currentId);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 2. Mobile Navigation Drawer
  const menuBtn = document.getElementById("menuToggle");
  const drawer = document.getElementById("mobileDrawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. IntersectionObserver for Reveals, Architectural Dividers, Skill Meters & Sparklines
  const revealTargets = Array.from(
    document.querySelectorAll(".reveal, .rule-draw, .metric-card, .skill-card, .work-card")
  );

  function markVisible(el) {
    el.classList.add("is-visible");
    const counter = el.querySelector ? el.querySelector("[data-count]") : null;
    if (counter && !counter.dataset.counted) {
      animateCount(counter);
    }
    if (el.hasAttribute && el.hasAttribute("data-count") && !el.dataset.counted) {
      animateCount(el);
    }
  }

  function animateCount(el) {
    el.dataset.counted = "1";
    const target = parseFloat(el.dataset.count || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const duration = 1150;
    const start = performance.now();

    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      el.textContent = prefix + val.toFixed(decimals) + suffix;
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = prefix + target.toFixed(decimals) + suffix;
      }
    }
    requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            markVisible(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach(markVisible);
  }

  // Safety fallback so above-the-fold items never stall
  setTimeout(() => {
    revealTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) markVisible(el);
    });
  }, 450);

  // 4. Hero 20s Colorful Merged-Skills Video Autoplay & 4-Act Ticker Sync
  const video = document.getElementById("heroReel");
  const phases = Array.from(document.querySelectorAll(".reel-phase"));
  const ACT_DURATION = 5.0; // 4 acts x 5s = 20s

  function syncPhases() {
    if (!video || phases.length === 0) return;
    const t = video.currentTime || 0;
    const actIdx = Math.min(3, Math.floor(t / ACT_DURATION));
    const actProgress = Math.min(100, Math.max(0, ((t - actIdx * ACT_DURATION) / ACT_DURATION) * 100));

    phases.forEach((el, idx) => {
      const fill = el.querySelector(".reel-phase-fill");
      el.classList.toggle("is-active", idx === actIdx);
      if (fill) {
        if (idx < actIdx) fill.style.width = "100%";
        else if (idx === actIdx) fill.style.width = actProgress.toFixed(1) + "%";
        else fill.style.width = "0%";
      }
    });
  }

  function ensureVideoPlays() {
    if (!video) return;
    if (window.innerWidth < 768) return;
    video.muted = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }
  }

  if (video) {
    video.addEventListener("timeupdate", syncPhases);
    video.addEventListener("loadeddata", ensureVideoPlays);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) ensureVideoPlays();
    });
    window.addEventListener("pointerdown", ensureVideoPlays, { once: true });
    ensureVideoPlays();
    syncPhases();
  }

  // Subtle editorial parallax on desktop fine-pointer only
  const heroStage = document.querySelector(".hero-stage");
  if (heroStage && window.matchMedia("(pointer: fine)").matches) {
    heroStage.addEventListener("mousemove", (e) => {
      const rect = heroStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      heroStage.style.transform = `translate3d(${(nx * 6).toFixed(1)}px, ${(ny * 5).toFixed(1)}px, 0)`;
    });
    heroStage.addEventListener("mouseleave", () => {
      heroStage.style.transform = "translate3d(0, 0, 0)";
    });
  }

  // 5. Interactive 4-Skill Merged Workflow Pipeline
  const WORKFLOW_DATA = [
    {
      kicker: "STAGE 01 · SQL & POSTGRESQL",
      title: "Clean raw order logs and compute verified net revenue",
      desc: "Every analysis starts inside PostgreSQL: stripping cancelled duplicates, joining orders with products and customers, and aggregating accurate category margins before touching a chart.",
      tags: ["CTEs & Window Functions", "Multi-Table JOINs", "Zero-Duplicate Audits"],
      code: `WITH delivered_orders AS (
  SELECT order_id, category,
         net_amount, discount_pct
  FROM retail_orders
  WHERE status = 'Delivered'
)
SELECT category,
       ROUND(SUM(net_amount), 2) AS net_revenue
FROM delivered_orders
GROUP BY category
ORDER BY net_revenue DESC;`
    },
    {
      kicker: "STAGE 02 · MICROSOFT EXCEL",
      title: "Reconcile SQL outputs and stress-test unit margins",
      desc: "Exported SQL views are cross-checked in Microsoft Excel using XLOOKUP, dynamic PivotTables, and variance flags so finance and operations teams trust every single rupee.",
      tags: ["=XLOOKUP Reconciliation", "PivotTables", "Margin Variance Checks"],
      code: `=XLOOKUP(A2, SQL_Export!$A:$A, SQL_Export!$D:$D, 0)
=IF(ABS(C2-D2)>0.01, "AUDIT FLAG", "RECONCILED")

-- Reconciled Totals --
Gross Orders : 1,420
Delivered    : 83.4%
Net Revenue  : ₹11.08L (0.00 variance)`
    },
    {
      kicker: "STAGE 03 · POWER BI",
      title: "Turn reconciled tables into 5-second executive visuals",
      desc: "Build clean star-schema models and DAX measures in Power BI so decision-makers immediately spot quarterly revenue momentum, discount drag, and fulfillment health.",
      tags: ["Star Schema", "DAX KPI Measures", "Executive Drill-Downs"],
      code: `Net Revenue =
SUMX(
  FILTER(Orders, Orders[Status] = "Delivered"),
  Orders[GrossAmount] * (1 - Orders[DiscountPct])
)

Delivery Rate =
DIVIDE(
  COUNTROWS(FILTER(Orders, Orders[Status] = "Delivered")),
  COUNTROWS(Orders)
)`
    },
    {
      kicker: "STAGE 04 · AI WEB DEV (CODEX · CLAUDE CODE · GEMINI)",
      title: "Ship interactive analytics tools, guides & live web apps",
      desc: "Combine Codex, Claude Code, and Google Gemini to publish clean interactive SQL guides, browser CSV validators like PG Clean, and recruiter-ready case studies live on Vercel.",
      tags: ["Codex", "Claude Code", "Google Gemini", "Live Vercel Deploy"],
      code: `// Merged Stack Output
1. PG Clean      -> postgres-import-doctor.vercel.app
2. Retail Study  -> /projects/retail-sales-analysis/
3. 5 SQL Guides  -> /guides/ (interactive & mobile-ready)
4. Live Portfolio -> deva-data.vercel.app`
    }
  ];

  const wfButtons = Array.from(document.querySelectorAll(".wf-step"));
  const wfRailFill = document.getElementById("wfRailFill");
  const wfKicker = document.getElementById("wfKicker");
  const wfTitle = document.getElementById("wfTitle");
  const wfDesc = document.getElementById("wfDesc");
  const wfTags = document.getElementById("wfTags");
  const wfCode = document.getElementById("wfCode");
  let wfIndex = 0;
  let wfPaused = false;

  function renderWorkflow(idx) {
    wfIndex = idx;
    const item = WORKFLOW_DATA[idx];
    if (!item) return;

    wfButtons.forEach((btn, i) => {
      btn.classList.toggle("is-active", i === idx);
      btn.setAttribute("aria-selected", i === idx ? "true" : "false");
    });

    if (wfRailFill) {
      const pcts = [12, 42, 72, 100];
      wfRailFill.style.width = (pcts[idx] || 100) + "%";
    }
    if (wfKicker) wfKicker.textContent = item.kicker;
    if (wfTitle) wfTitle.textContent = item.title;
    if (wfDesc) wfDesc.textContent = item.desc;
    if (wfCode) wfCode.textContent = item.code;
    if (wfTags) {
      wfTags.innerHTML = item.tags
        .map((t) => `<span class="wf-panel-tag">${t}</span>`)
        .join("");
    }
  }

  if (wfButtons.length === 4) {
    wfButtons.forEach((btn, i) => {
      btn.addEventListener("click", () => {
        wfPaused = true;
        renderWorkflow(i);
      });
    });

    const wfShell = document.querySelector(".workflow-shell");
    if (wfShell) {
      wfShell.addEventListener("mouseenter", () => { wfPaused = true; });
      wfShell.addEventListener("mouseleave", () => { wfPaused = false; });
    }

    renderWorkflow(0);
    setInterval(() => {
      if (!wfPaused) {
        renderWorkflow((wfIndex + 1) % 4);
      }
    }, 4800);
  }
})();
