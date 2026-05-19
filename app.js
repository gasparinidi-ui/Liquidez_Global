const chartInstances = {};

function trendClass(trend) {
  if (trend === "up") return "trend up";
  if (trend === "down") return "trend down";
  return "trend neutral";
}

function makeChart(id, config) {
  const canvas = document.getElementById(id);
  if (!canvas || typeof Chart === "undefined") return;
  if (chartInstances[id]) chartInstances[id].destroy();
  chartInstances[id] = new Chart(canvas, config);
}

function chartDefaults() {
  Chart.defaults.font.family = 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  Chart.defaults.color = '#475569';
}

async function loadJson(path) {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) throw new Error(`Não foi possível carregar ${path}`);
  return response.json();
}

function fillLatest(latest) {
  document.getElementById("last-update").textContent = `Atualizado: ${latest.last_update}`;
  document.getElementById("regime-pill").textContent = latest.regime;
  document.getElementById("global-index").textContent = latest.summary.global_index;
  document.getElementById("global-30d").textContent = latest.summary.global_30d;
  document.getElementById("global-90d").textContent = latest.summary.global_90d;
  document.getElementById("us-net-liquidity").textContent = latest.summary.us_net_liquidity;
  document.getElementById("us-net-change").textContent = latest.summary.us_net_change;
  document.getElementById("btc-price").textContent = latest.summary.btc_price;
  document.getElementById("btc-change").textContent = latest.summary.btc_change;
  document.getElementById("fed-assets").textContent = latest.summary.fed_assets;
  document.getElementById("tga").textContent = latest.summary.tga;
  document.getElementById("rrp").textContent = latest.summary.reverse_repo;
  document.getElementById("net-liq-box").textContent = latest.summary.us_net_liquidity;
  document.getElementById("cb-total").textContent = latest.summary.cb_total;
  document.getElementById("cb-reading").textContent = latest.summary.cb_reading;
  document.getElementById("reading-liquidity").textContent = latest.readings.liquidity;
  document.getElementById("reading-risk").textContent = latest.readings.risk;
  document.getElementById("reading-alert").textContent = latest.readings.alert;

  const grid = document.getElementById("metric-grid");
  grid.innerHTML = latest.indicators.map(item => `
    <article class="metric-card">
      <div class="metric-top">
        <div>
          <div class="metric-group">${item.group}</div>
          <div class="metric-name">${item.name}</div>
        </div>
        <span class="${trendClass(item.trend)}">${item.change}</span>
      </div>
      <div class="metric-value">${item.value}</div>
      <div class="metric-note">Variação comparada ao período anterior disponível.</div>
    </article>
  `).join("");

  const cbTbody = document.querySelector("#central-banks-table tbody");
  cbTbody.innerHTML = latest.central_banks.map(row => `
    <tr>
      <td>${row.bank}</td>
      <td>${row.currency}</td>
      <td>${row.local_value}</td>
      <td>${row.usd_value}</td>
      <td>${row.frequency}</td>
      <td>${row.reading}</td>
    </tr>
  `).join("");
}

function fillSources(sources) {
  const tbody = document.querySelector("#sources-table tbody");
  tbody.innerHTML = sources.map(row => `
    <tr>
      <td>${row.source}</td>
      <td>${row.data}</td>
      <td><span class="status-ok">${row.status}</span></td>
      <td>${row.frequency}</td>
    </tr>
  `).join("");
}

function renderCharts(history) {
  if (typeof Chart === "undefined") {
    console.warn("Chart.js não carregou. Verifique a conexão com a CDN.");
    return;
  }
  chartDefaults();

  const liquidity = history.liquidity_series;
  makeChart("chart-overview", {
    type: "line",
    data: {
      labels: liquidity.map(d => d.date),
      datasets: [
        { label: "Global Liquidity", data: liquidity.map(d => d.global), borderWidth: 3, tension: 0.35, pointRadius: 0 },
        { label: "US Net Liquidity", data: liquidity.map(d => d.us), borderWidth: 2, tension: 0.35, pointRadius: 0 },
        { label: "Global M2", data: liquidity.map(d => d.m2), borderWidth: 2, tension: 0.35, pointRadius: 0 },
        { label: "BTC", data: liquidity.map(d => d.btc), borderWidth: 2, tension: 0.35, pointRadius: 0 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom" } }, scales: { y: { beginAtZero: false } } }
  });

  const us = history.net_liquidity_parts;
  makeChart("chart-us-net", {
    type: "line",
    data: {
      labels: us.map(d => d.date),
      datasets: [
        { label: "US Net Liquidity", data: us.map(d => d.net), fill: true, borderWidth: 3, tension: 0.35, pointRadius: 3 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } }
  });

  const cb = history.central_bank_series;
  makeChart("chart-cb", {
    type: "bar",
    data: {
      labels: cb.map(d => d.bank),
      datasets: [{ label: "US$ tri", data: cb.map(d => d.usd), borderWidth: 1, borderRadius: 10 }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
  });

  const m2 = history.m2_series;
  makeChart("chart-m2", {
    type: "line",
    data: {
      labels: m2.map(d => d.date),
      datasets: [
        { label: "M2 EUA", data: m2.map(d => d.usa), borderWidth: 2, tension: 0.35, pointRadius: 0 },
        { label: "M2 Eurozona", data: m2.map(d => d.euro), borderWidth: 2, tension: 0.35, pointRadius: 0 },
        { label: "M2 China", data: m2.map(d => d.china), borderWidth: 2, tension: 0.35, pointRadius: 0 },
        { label: "M2 Japão", data: m2.map(d => d.japan), borderWidth: 2, tension: 0.35, pointRadius: 0 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } }
  });
}

function setupTabs() {
  document.querySelectorAll(".tab").forEach(button => {
    button.addEventListener("click", () => {
      const target = button.dataset.tab;
      document.querySelectorAll(".tab").forEach(item => item.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      document.getElementById(target).classList.add("active");
      Object.values(chartInstances).forEach(chart => chart.resize());
    });
  });
}

async function init() {
  try {
    const [latest, history, sources] = await Promise.all([
      loadJson("./data/liquidity_latest.json"),
      loadJson("./data/liquidity_history.json"),
      loadJson("./data/sources.json")
    ]);
    fillLatest(latest);
    fillSources(sources);
    renderCharts(history);
  } catch (error) {
    console.error(error);
    document.body.insertAdjacentHTML("afterbegin", `<div style="padding:12px;background:#fee2e2;color:#7f1d1d;text-align:center;font-weight:700;">Erro ao carregar dados do dashboard. Abra pelo servidor local ou revise os arquivos JSON.</div>`);
  }
}

document.getElementById("reload-btn").addEventListener("click", init);
setupTabs();
init();
