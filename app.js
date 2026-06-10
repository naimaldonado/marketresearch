/* ═══════════════════════════════════════════════════════════════
   ANTÍDOTO — Executive Strategic Dashboard · app.js
   Actualizado Mayo 2026
═══════════════════════════════════════════════════════════════ */

'use strict';

// ─── COLORS ──────────────────────────────────────────────────
const C = {
  purple:   '#725ddb',
  green:    '#70fea7',
  orange:   '#ff8f68',
  purpleD:  '#5a47c4',
  amber:    '#fac500',
  blue:     '#60a5fa',
  grid:     'rgba(255,255,255,0.05)',
  text:     'rgba(255,255,255,0.45)',
  textHi:   'rgba(255,255,255,0.7)',
};

Chart.defaults.color = C.text;
Chart.defaults.borderColor = C.grid;
Chart.defaults.font.family = "'DM Mono', monospace";
Chart.defaults.font.size = 11;

// ─── NAVIGATION ──────────────────────────────────────────────
const sections = ['executive','market','opportunities','industries','competitive','geographic','positioning','revenue','services','roadmap','icp'];
const sectionTitles = {
  executive:    'Executive Summary',
  market:       'Market Transformation',
  opportunities:'Opportunity Landscape',
  industries:   'Industry Intelligence',
  competitive:  'Competitive Landscape',
  geographic:   'Geographic Strategy',
  positioning:  'New Positioning',
  revenue:      'Revenue Model Evolution',
  services:     'Service Portfolio',
  roadmap:      'Strategic Roadmap',
  icp:          'ICP Intelligence',
};

function navigateTo(id) {
  sections.forEach(s => {
    document.getElementById('sec-' + s)?.classList.toggle('active', s === id);
    document.querySelector(`.nav-item[data-section="${s}"]`)?.classList.toggle('active', s === id);
  });
  document.getElementById('section-title').textContent = sectionTitles[id] || id;
  document.querySelector('.main-content')?.scrollTo({ top: 0, behavior: 'smooth' });

  if (id === 'executive'   && !window._charts_exec)    renderExecCharts();
  if (id === 'market'      && !window._charts_market)  renderMarketCharts();
  if (id === 'industries'  && !window._charts_ind)     renderIndustryBubble();
  if (id === 'competitive' && !window._charts_comp)    renderCompetitiveCharts();
  if (id === 'revenue'     && !window._charts_rev)     renderRevenueCharts();
  if (id === 'icp'         && !window._charts_icp)     renderICPRadar();

  if (window.innerWidth <= 820) {
    document.getElementById('sidebar').classList.remove('open');
  }
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ─── CHART HELPERS ───────────────────────────────────────────
function baseOptions(overrides = {}) {
  return Object.assign({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#22232d',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        titleColor: '#f0f0f5',
        bodyColor: '#9a9bb0',
        padding: 10,
        cornerRadius: 8,
      }
    }
  }, overrides);
}

// ─── BUILD: KPI CARDS ────────────────────────────────────────
function buildKpiGrid() {
  const container = document.getElementById('kpi-grid-container');
  if (!container || !DATA.kpis) return;
  container.innerHTML = DATA.kpis.map(k => `
    <div class="kpi-card">
      <div class="kpi-label">${k.label}</div>
      <div class="kpi-value">${k.value}</div>
      <div class="kpi-sub">${k.sub}</div>
      <div class="kpi-trend ${k.trend}">${k.trendText}</div>
    </div>
  `).join('');
}

// ─── BUILD: FINDINGS GRID ────────────────────────────────────
function buildFindingsGrid() {
  const container = document.getElementById('findings-grid-container');
  if (!container || !DATA.findings) return;
  container.innerHTML = DATA.findings.map(f => `
    <div class="finding-card ${f.type}">
      <div class="finding-tag">${f.tag}</div>
      <div class="finding-text">${f.text}</div>
    </div>
  `).join('');
}

// ─── BUILD: OCEAN GRID ───────────────────────────────────────
function buildOceanGrid() {
  const container = document.getElementById('ocean-grid-container');
  if (!container || !DATA.blueOceans) return;
  const competitionBadge = c => {
    const color = c === 'Casi Cero' || c === 'Muy Baja' ? '#70fea7' : '#fbbf24';
    return `<span style="color:${color};font-size:11px">${c}</span>`;
  };
  container.innerHTML = DATA.blueOceans.map(o => `
    <div class="ocean-card" style="--accent-col:${o.color}">
      <div class="ocean-rank">${o.rank}</div>
      <div class="ocean-title">${o.title}</div>
      <div class="ocean-desc">${o.desc}</div>
      <div class="ocean-stats">
        <span class="ocean-stat"><span class="stat-num">${o.urgency}</span><span class="stat-lab">Urgencia</span></span>
        <span class="ocean-stat"><span class="stat-num">$${(o.ticket/1000).toFixed(1)}k</span><span class="stat-lab">Ticket/mes</span></span>
        <span class="ocean-stat">${competitionBadge(o.competition)}<span class="stat-lab">Competencia</span></span>
      </div>
    </div>
  `).join('');
}

// ─── RENDER: EXECUTIVE ───────────────────────────────────────
function renderExecCharts() {
  window._charts_exec = true;

  const mrrEl = document.getElementById('mrrChart');
  if (!mrrEl) return;

  const mrrData = DATA.mrrProjection;
  const gradient = mrrEl.getContext('2d').createLinearGradient(0, 0, 0, 240);
  gradient.addColorStop(0, 'rgba(112,254,167,0.3)');
  gradient.addColorStop(1, 'rgba(112,254,167,0.0)');

  new Chart(mrrEl, {
    type: 'line',
    data: {
      labels: mrrData.map(d => d.month),
      datasets: [{
        data: mrrData.map(d => d.mrr),
        borderColor: C.green,
        backgroundColor: gradient,
        borderWidth: 2,
        pointBackgroundColor: C.green,
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.4,
      }]
    },
    options: baseOptions({
      scales: {
        x: { grid: { color: C.grid }, ticks: { color: C.text } },
        y: {
          grid: { color: C.grid },
          ticks: {
            color: C.text,
            callback: v => '$' + (v/1000).toFixed(0) + 'k'
          }
        }
      },
      plugins: {
        ...baseOptions().plugins,
        tooltip: {
          ...baseOptions().plugins.tooltip,
          callbacks: {
            label: ctx => ' MRR: $' + ctx.raw.toLocaleString()
          }
        }
      }
    })
  });
}

// ─── RENDER: MARKET ──────────────────────────────────────────
function renderMarketCharts() {
  window._charts_market = true;

  const msEl = document.getElementById('marketShiftChart');
  if (msEl) {
    const g1 = msEl.getContext('2d').createLinearGradient(0,0,0,260);
    g1.addColorStop(0,'rgba(255,143,104,0.15)');
    g1.addColorStop(1,'rgba(255,143,104,0)');
    const g2 = msEl.getContext('2d').createLinearGradient(0,0,0,260);
    g2.addColorStop(0,'rgba(112,254,167,0.15)');
    g2.addColorStop(1,'rgba(112,254,167,0)');

    new Chart(msEl, {
      type: 'line',
      data: {
        labels: DATA.marketShift.labels,
        datasets: [
          {
            label: 'Agencias tradicionales',
            data: DATA.marketShift.traditional,
            borderColor: C.orange,
            backgroundColor: g1,
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 3,
          },
          {
            label: 'Revenue Systems / AI',
            data: DATA.marketShift.emerging,
            borderColor: C.green,
            backgroundColor: g2,
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 3,
          }
        ]
      },
      options: baseOptions({
        plugins: {
          ...baseOptions().plugins,
          legend: {
            display: true,
            labels: {
              color: C.textHi,
              font: { family: "'DM Mono', monospace", size: 10 },
              boxWidth: 12, boxHeight: 2, useBorderRadius: true, borderRadius: 2
            }
          }
        },
        scales: {
          x: { grid: { color: C.grid }, ticks: { color: C.text } },
          y: { grid: { color: C.grid }, ticks: { color: C.text } }
        }
      })
    });
  }

  const commEl = document.getElementById('commodityChart');
  if (commEl) {
    const items = DATA.commoditization;
    const colors = items.map(i => i.score > 7 ? 'rgba(255,143,104,0.8)' : i.score > 4 ? 'rgba(250,197,0,0.8)' : 'rgba(112,254,167,0.8)');

    new Chart(commEl, {
      type: 'bar',
      data: {
        labels: items.map(i => i.service.length > 26 ? i.service.slice(0,24)+'…' : i.service),
        datasets: [{
          data: items.map(i => i.score),
          backgroundColor: colors,
          borderRadius: 3,
          barThickness: 13,
        }]
      },
      options: baseOptions({
        indexAxis: 'y',
        scales: {
          x: {
            min: 0, max: 10,
            grid: { color: C.grid }, ticks: { color: C.text }
          },
          y: { grid: { display: false }, ticks: { color: C.textHi, font: { size: 10 } } }
        }
      })
    });
  }
}

// ─── RENDER: INDUSTRY BUBBLE ─────────────────────────────────
function renderIndustryBubble() {
  window._charts_ind = true;

  const el = document.getElementById('industryBubble');
  if (!el) return;

  const inds = DATA.industries;
  new Chart(el, {
    type: 'bubble',
    data: {
      datasets: inds.map(ind => ({
        label: ind.name,
        data: [{
          x: ind.digitalization,
          y: ind.urgency,
          r: Math.max(8, ind.automation * 2.2),
        }],
        backgroundColor: ind.color + '55',
        borderColor: ind.color,
        borderWidth: 1.5,
      }))
    },
    options: baseOptions({
      layout: { padding: 20 },
      plugins: {
        ...baseOptions().plugins,
        legend: {
          display: true,
          position: 'right',
          labels: {
            color: C.textHi,
            font: { family: "'DM Mono', monospace", size: 9 },
            boxWidth: 10, boxHeight: 10, useBorderRadius: true, borderRadius: 5,
            padding: 8,
          }
        },
        tooltip: {
          ...baseOptions().plugins.tooltip,
          callbacks: {
            label: ctx => {
              const d = ctx.raw;
              return ` Urgencia: ${d.y}  Digitaliz.: ${d.x}`;
            },
            title: ctx => ctx[0].dataset.label,
          }
        }
      },
      scales: {
        x: {
          title: { display: true, text: 'Digitalización actual (1=muy baja, 10=alta)', color: C.text, font: { size: 10 } },
          min: 0, max: 8,
          grid: { color: C.grid }, ticks: { color: C.text }
        },
        y: {
          title: { display: true, text: 'Urgencia / Dolor (0–10)', color: C.text, font: { size: 10 } },
          min: 6.5, max: 10.5,
          grid: { color: C.grid }, ticks: { color: C.text }
        }
      }
    })
  });

  const container = document.getElementById('industry-cards-container');
  if (!container) return;

  container.innerHTML = DATA.industries.map(ind => `
    <div class="ind-card">
      <div class="ind-header">
        <div class="ind-name">${ind.name}</div>
        <div class="ind-score" style="color:${ind.color}">${ind.urgency}</div>
      </div>
      <div class="ind-bars">
        ${bar('Digitalización actual', ind.digitalization * 10, ind.color)}
        ${bar('Urgencia / Dolor', ind.urgency * 10, ind.color)}
        ${bar('Potencial RevOps', ind.revops * 10, ind.color)}
        ${bar('Potencial Automatización', ind.automation * 10, ind.color)}
        ${bar('ICP Fit Antídoto', ind.icpFit * 10, ind.color)}
      </div>
      <div class="ind-footer">
        <span class="badge badge-green">Ticket: $${(ind.ticket/1000).toFixed(1)}k/mes</span>
        <span class="badge badge-purple">Comp: ${ind.competition}/10</span>
      </div>
    </div>
  `).join('');
}

function bar(label, pct, color) {
  return `
    <div class="ind-bar-row">
      <span class="ind-bar-label">${label}</span>
      <div class="ind-bar-track">
        <div class="ind-bar-fill" style="width:${Math.min(pct,100)}%;background:${color}"></div>
      </div>
      <span class="ind-bar-val">${Math.round(pct/10)}/10</span>
    </div>`;
}

// ─── RENDER: COMPETITIVE ─────────────────────────────────────
function renderCompetitiveCharts() {
  window._charts_comp = true;

  const el = document.getElementById('saturationChart');
  if (!el) return;

  // Use DATA.saturation array
  const sat = DATA.saturation;
  const labels = sat.map(s => s.segment);
  const values = sat.map(s => s.score);
  const cols   = values.map(v => v > 7 ? 'rgba(255,143,104,0.75)' : 'rgba(112,254,167,0.75)');

  new Chart(el, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: cols,
        borderRadius: 4,
        barThickness: 18,
      }]
    },
    options: baseOptions({
      indexAxis: 'y',
      scales: {
        x: { min: 0, max: 10, grid: { color: C.grid }, ticks: { color: C.text } },
        y: { grid: { display: false }, ticks: { color: C.textHi, font: { size: 10 } } }
      }
    })
  });
}

// ─── RENDER: REVENUE ─────────────────────────────────────────
function renderRevenueCharts() {
  window._charts_rev = true;

  const oldEl = document.getElementById('revenueOldChart');
  const newEl = document.getElementById('revenueNewChart');

  const doughnutOpts = {
    cutout: '68%',
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: {
          color: C.textHi,
          font: { family: "'DM Mono', monospace", size: 9 },
          boxWidth: 10, boxHeight: 10, useBorderRadius: true, borderRadius: 5,
          padding: 10
        }
      },
      tooltip: {
        ...baseOptions().plugins.tooltip,
        callbacks: { label: ctx => ` ${ctx.label}: ${ctx.raw}%` }
      }
    }
  };

  if (oldEl) {
    const o = DATA.revenueModel.old;
    new Chart(oldEl, {
      type: 'doughnut',
      data: {
        labels: o.labels,
        datasets: [{ data: o.values, backgroundColor: o.colors, borderWidth: 0, hoverOffset: 4 }]
      },
      options: { ...baseOptions(), ...doughnutOpts }
    });
  }

  if (newEl) {
    const n = DATA.revenueModel.new;
    new Chart(newEl, {
      type: 'doughnut',
      data: {
        labels: n.labels,
        datasets: [{ data: n.values, backgroundColor: n.colors, borderWidth: 0, hoverOffset: 4 }]
      },
      options: { ...baseOptions(), ...doughnutOpts }
    });
  }

  const container = document.getElementById('pricing-grid-container');
  if (container) {
    container.innerHTML = DATA.pricing.map(p => `
      <div class="pricing-card">
        <div class="pricing-service">${p.service}</div>
        <div class="pricing-range">$${p.min.toLocaleString()}–$${p.max.toLocaleString()} USD</div>
        <div class="pricing-model">${p.model}</div>
        <div class="pricing-margin-bar">
          <div class="pricing-margin-fill" style="width:${p.margin}%"></div>
        </div>
        <div class="pricing-margin-label">Margen estimado: ${p.margin}%</div>
      </div>
    `).join('');
  }
}

// ─── RENDER: ICP RADAR ───────────────────────────────────────
function renderICPRadar() {
  window._charts_icp = true;

  const el = document.getElementById('icpRadar');
  if (!el) return;

  const icp = DATA.icp;
  new Chart(el, {
    type: 'radar',
    data: {
      labels: icp.map(i => i.label),
      datasets: [{
        data: icp.map(i => i.value),
        backgroundColor: 'rgba(114,93,219,0.15)',
        borderColor: C.purple,
        borderWidth: 2,
        pointBackgroundColor: C.green,
        pointRadius: 4,
        pointHoverRadius: 6,
      }]
    },
    options: baseOptions({
      scales: {
        r: {
          min: 0, max: 10,
          grid: { color: C.grid },
          angleLines: { color: C.grid },
          ticks: { display: false, stepSize: 2 },
          pointLabels: { color: C.textHi, font: { size: 10, family: "'DM Mono', monospace" } }
        }
      }
    })
  });
}

// ─── BUILD: GEOGRAPHIC ───────────────────────────────────────
function buildGeographicSection() {
  const container = document.getElementById('geo-cards-container');
  const tableBody = document.getElementById('geo-table-body');
  if (!container) return;

  const priorityColor = { P0: C.green, P1: C.purple, P2: C.orange };
  const priorityBg    = {
    P0: 'rgba(112,254,167,0.1)',
    P1: 'rgba(114,93,219,0.1)',
    P2: 'rgba(255,143,104,0.1)'
  };

  container.innerHTML = DATA.geographic.map(g => `
    <div class="geo-card">
      <span class="geo-priority-badge" style="background:${priorityBg[g.priority]};color:${priorityColor[g.priority]};border:1px solid ${priorityColor[g.priority]}40">
        ${g.priority}
      </span>
      <div class="geo-city">${g.city}</div>
      <div class="geo-score" style="color:${priorityColor[g.priority]}">Score ${g.score}/10 · ${g.competition} competencia</div>
      <div class="geo-note">${g.note}</div>
    </div>
  `).join('');

  if (tableBody) {
    tableBody.innerHTML = DATA.geographic.map(g => `
      <tr>
        <td style="color:#f0f0f5;font-weight:500">${g.city}</td>
        <td><span class="badge" style="background:${priorityBg[g.priority]};color:${priorityColor[g.priority]}">${g.priority}</span></td>
        <td style="font-family:'DM Mono',monospace;color:${priorityColor[g.priority]}">${g.score}/10</td>
        <td style="font-family:'DM Mono',monospace">${g.companies.toLocaleString()}</td>
        <td>${g.competition}</td>
        <td style="font-size:11px">${g.note}</td>
      </tr>
    `).join('');
  }
}

// ─── BUILD: ROADMAP ──────────────────────────────────────────
function buildRoadmap() {
  const container = document.getElementById('roadmap-container');
  if (!container) return;

  container.innerHTML = DATA.roadmap.map((phase) => `
    <div class="roadmap-card" style="border-top:2px solid ${phase.color}">
      <div class="rm-phase-num">${phase.phase.toUpperCase()}</div>
      <div class="rm-phase-label" style="color:${phase.color}">${phase.label}</div>
      <div class="rm-actions">
        ${phase.actions.map(a => `<div class="rm-action">${a}</div>`).join('')}
      </div>
      <div class="rm-target" style="color:${phase.color}">${phase.target}</div>
    </div>
  `).join('');
}

// ─── LOGO INJECTION ──────────────────────────────────────────
function injectLogo() {
  const img = document.getElementById('sidebar-logo-img');
  if (img && typeof LOGO_SRC !== 'undefined' && LOGO_SRC && LOGO_SRC.length > 50) {
    img.src = LOGO_SRC;
  }
}

// ─── INIT ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  injectLogo();

  // Build data-driven sections
  buildKpiGrid();
  buildFindingsGrid();
  buildOceanGrid();
  buildGeographicSection();
  buildRoadmap();

  // Render initial section charts
  renderExecCharts();

  // Close sidebar on outside click (mobile)
  document.querySelector('.main-content')?.addEventListener('click', () => {
    if (window.innerWidth <= 820) {
      document.getElementById('sidebar')?.classList.remove('open');
    }
  });
});
