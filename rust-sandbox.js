(() => {
  'use strict';

  const LOCAL_DATASET = [
    { city: 'Kolkata',   status: 'Delivered', gross: 142000, disc: 10 },
    { city: 'Kolkata',   status: 'Delivered', gross: 118500, disc: 8  },
    { city: 'Kolkata',   status: 'Delivered', gross: 84000,  disc: 12 },
    { city: 'Kolkata',   status: 'Returned',  gross: 41000,  disc: 25 },
    { city: 'Mumbai',    status: 'Delivered', gross: 168000, disc: 15 },
    { city: 'Mumbai',    status: 'Delivered', gross: 96000,  disc: 5  },
    { city: 'Mumbai',    status: 'Returned',  gross: 34000,  disc: 30 },
    { city: 'Bengaluru', status: 'Delivered', gross: 154000, disc: 12 },
    { city: 'Bengaluru', status: 'Delivered', gross: 89000,  disc: 6  },
    { city: 'Bengaluru', status: 'Delivered', gross: 52000,  disc: 18 },
    { city: 'Delhi',     status: 'Delivered', gross: 129000, disc: 14 },
    { city: 'Delhi',     status: 'Delivered', gross: 76000,  disc: 9  },
    { city: 'Delhi',     status: 'Returned',  gross: 28000,  disc: 22 }
  ];

  const CITY_COLORS = {
    Kolkata:   'linear-gradient(90deg, #107c41, #10b981)',
    Mumbai:    'linear-gradient(90deg, #2563eb, #60a5fa)',
    Bengaluru: 'linear-gradient(90deg, #4f46e5, #818cf8)',
    Delhi:     'linear-gradient(90deg, #d97706, #fbbf24)'
  };

  function computeLocal(city, status, maxDiscount) {
    let orders = 0, gross = 0, net = 0;
    const map = {};
    for (const r of LOCAL_DATASET) {
      if (city !== 'All' && r.city !== city) continue;
      if (status !== 'All' && r.status !== status) continue;
      if (r.disc > maxDiscount) continue;
      const n = Math.floor((r.gross * (100 - r.disc)) / 100);
      orders += 1;
      gross += r.gross;
      net += n;
      if (!map[r.city]) map[r.city] = { city: r.city, orders: 0, net_revenue_inr: 0, gross_revenue_inr: 0 };
      map[r.city].orders += 1;
      map[r.city].net_revenue_inr += n;
      map[r.city].gross_revenue_inr += r.gross;
    }
    const by_city = Object.values(map).sort((a, b) => b.net_revenue_inr - a.net_revenue_inr);
    return {
      engine: 'Deterministic Mirror (Offline Fallback)',
      summary: {
        orders,
        gross_revenue_inr: gross,
        net_revenue_inr: net,
        avg_order_value_inr: orders ? Math.floor(net / orders) : 0,
        discount_impact_inr: Math.max(0, gross - net)
      },
      by_city
    };
  }

  function formatINR(num) {
    return '₹' + Number(num || 0).toLocaleString('en-IN');
  }

  function bootRustLab() {
    const root = document.querySelector('[data-rust-lab]');
    if (!root) return;

    let city = 'All';
    let status = 'Delivered';
    let maxDiscount = 35;

    const badge = root.querySelector('[data-rust-badge]');
    const kpiNet = root.querySelector('[data-kpi-net]');
    const kpiOrders = root.querySelector('[data-kpi-orders]');
    const kpiAov = root.querySelector('[data-kpi-aov]');
    const kpiDisc = root.querySelector('[data-kpi-disc]');
    const barsEl = root.querySelector('[data-rust-bars]');
    const slider = root.querySelector('[data-disc-slider]');
    const sliderVal = root.querySelector('[data-disc-val]');

    const render = (data, elapsedMs, isLiveRust) => {
      const s = data.summary || {};
      if (kpiNet) kpiNet.textContent = formatINR(s.net_revenue_inr);
      if (kpiOrders) kpiOrders.textContent = String(s.orders ?? 0);
      if (kpiAov) kpiAov.textContent = formatINR(s.avg_order_value_inr);
      if (kpiDisc) kpiDisc.textContent = formatINR(s.discount_impact_inr);

      if (badge) {
        badge.innerHTML = isLiveRust
          ? `<span class="rust-engine-dot"></span> Live Rust API · ${elapsedMs} ms`
          : `<span class="rust-engine-dot" style="background:#38bdf8"></span> Interactive Preview · ${elapsedMs} ms`;
      }

      if (barsEl) {
        const list = data.by_city || [];
        if (!list.length) {
          barsEl.innerHTML = '<div style="font-size:13px;color:#64748b">No orders match this filter combination.</div>';
          return;
        }
        const maxVal = Math.max(1, ...list.map((x) => x.net_revenue_inr));
        barsEl.innerHTML = list.map((item) => {
          const pct = Math.max(6, Math.round((item.net_revenue_inr / maxVal) * 100));
          const bg = CITY_COLORS[item.city] || 'linear-gradient(90deg, #2563eb, #60a5fa)';
          return `<div class="rust-bar-row">
            <span>${item.city}</span>
            <div class="rust-bar-track"><div class="rust-bar-fill" style="width:${pct}%;background:${bg}"></div></div>
            <span class="rust-bar-val">${formatINR(item.net_revenue_inr)}</span>
          </div>`;
        }).join('');
      }
    };

    const runQuery = async () => {
      const t0 = performance.now();
      const qs = new URLSearchParams({ city, status, max_discount: String(maxDiscount) });
      try {
        const res = await fetch(`/api/analytics?${qs.toString()}`, { headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('API fallback');
        const json = await res.json();
        if (!json || !json.summary) throw new Error('Invalid JSON');
        render(json, Math.max(1, Math.round(performance.now() - t0)), true);
      } catch (_err) {
        const local = computeLocal(city, status, maxDiscount);
        render(local, Math.max(1, Math.round(performance.now() - t0)), false);
      }
    };

    root.querySelectorAll('[data-filter-city]').forEach((btn) => {
      btn.addEventListener('click', () => {
        city = btn.dataset.filterCity;
        root.querySelectorAll('[data-filter-city]').forEach((b) => b.classList.toggle('is-active', b === btn));
        runQuery();
      });
    });

    root.querySelectorAll('[data-filter-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        status = btn.dataset.filterStatus;
        root.querySelectorAll('[data-filter-status]').forEach((b) => b.classList.toggle('is-active', b === btn));
        runQuery();
      });
    });

    if (slider) {
      slider.addEventListener('input', () => {
        maxDiscount = parseInt(slider.value, 10) || 0;
        if (sliderVal) sliderVal.textContent = `≤ ${maxDiscount}%`;
        runQuery();
      });
    }

    // 3-Language Architecture Explorer tabs
    const tabs = [...root.querySelectorAll('[data-arch-tab]')];
    const panels = [...root.querySelectorAll('[data-arch-panel]')];
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.archTab;
        tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
        panels.forEach((p) => p.classList.toggle('is-active', p.dataset.archPanel === key));
      });
    });

    runQuery();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootRustLab);
  } else {
    bootRustLab();
  }
})();
