// ═══════════════════════════════════════════════════════════
//  COMPONENTS.JS — Funções de render reutilizáveis
// ═══════════════════════════════════════════════════════════

// ── CLOCK ─────────────────────────────────────────────────────
function startClock(ids){
  function tick(){
    const now = new Date();
    const s = now.toLocaleString('pt-BR',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
    ids.forEach(id=>{ const el=document.getElementById(id); if(el) el.textContent=s; });
  }
  tick(); setInterval(tick,60000);
}

// ── PAGE INIT (mark active sidebar link) ──────────────────────
function initPage(pageId){
  document.querySelectorAll('.sb-item').forEach(a=>{
    if(a.dataset && a.dataset.page === pageId) a.classList.add('active');
  });
}

// ── HERO CARDS ────────────────────────────────────────────────
function renderHero(container, data){
  container.innerHTML = data.map(d=>`
    <div class="hero-card ${d.cls}">
      <div class="hc-tag">${d.tag}</div>
      <div class="hc-val">${d.val}</div>
      <div class="hc-sub">${d.sub}</div>
      <div class="hc-chg ${d.dir}">${d.chg}</div>
      <div class="hc-note">${d.note}</div>
    </div>`).join('');
}

// ── STACKED BAR + TABLE ROWS ──────────────────────────────────
function renderStackedBar(barId, rowsId, data, large=false){
  // bar
  const bar = document.getElementById(barId);
  if(bar){
    bar.innerHTML = data.map(d=>`
      <div class="sb-seg" style="flex:${d.pct};background:${d.color};opacity:.8"></div>`).join('');
  }
  // rows
  const rows = document.getElementById(rowsId);
  if(!rows) return;
  const maxPct = Math.max(...data.map(d=>d.pct));
  rows.innerHTML = data.map(d=>`
    <div class="${large?'tr-lg':'tr'}">
      <span class="tr-flag">${d.flag}</span>
      <span>
        <div class="tr-name">${d.name}</div>
        ${large?`<div class="tr-src">${d.src||''}</div>`:''}
      </span>
      <span>
        <div class="tr-bar-wrap"><div class="tr-bar" style="width:${(d.pct/maxPct)*100}%;background:${d.color}"></div></div>
        <div style="font-size:9px;color:var(--t3);font-family:var(--mono);margin-top:2px">${d.pct}%</div>
      </span>
      <span class="tr-val">$${d.val}T</span>
      <span class="tr-chg ${d.dir}">${d.chg}</span>
      ${large?`<span class="tr-chg ${d.dir==='up'?'up':d.dir==='dn'?'dn':'fl'}">${d.yoy||''}</span>`:''}
      ${large?`<span><span class="bc-badge ${d.cls||''}">${d.policy||''}</span></span>`:''}
    </div>`).join('');
}

// ── YIELD CURVE ───────────────────────────────────────────────
function renderYieldCurve(gridId, spreadId, data){
  const grid = document.getElementById(gridId);
  if(grid) grid.innerHTML = data.slice(0,6).map(y=>`
    <div class="yc-cell">
      <div class="yc-label">${y.t}</div>
      <div class="yc-val">${y.v}</div>
      <div class="yc-chg ${y.d}">${y.c}</div>
    </div>`).join('');

  const spread = document.getElementById(spreadId);
  if(spread){
    const y2 = data.find(d=>d.t==='2A');
    const y10 = data.find(d=>d.t==='10A');
    if(y2&&y10){
      const diff = (y10.num - y2.num).toFixed(2);
      const inv = diff < 0;
      spread.innerHTML = `2A–10A Spread: <strong style="color:${inv?'#f87171':'#4ade80'}">${diff > 0 ? '+':''}${diff}%</strong>&nbsp;&nbsp;
        ${inv ? '⚠ Curva invertida — sinal historicamente recessivo' : '✓ Curva normal'}`;
    }
  }
}

function renderYieldCurveLarge(gridId, statusId, data){
  const grid = document.getElementById(gridId);
  if(grid) grid.innerHTML = data.map(y=>`
    <div class="yc-cell">
      <div class="yc-label">${y.t}</div>
      <div class="yc-val">${y.v}</div>
      <div class="yc-chg ${y.d}">${y.c}</div>
    </div>`).join('');
  const st = document.getElementById(statusId);
  if(st){
    const y2 = data.find(d=>d.t==='2A');
    const y10 = data.find(d=>d.t==='10A');
    if(y2&&y10){
      const diff = (y10.num - y2.num).toFixed(2);
      st.textContent = `Spread 2A–10A: ${diff>0?'+':''}${diff}% · ${diff<0?'⚠ INVERTIDA — potencial sinal recessivo':'✓ Curva positiva'}`;
    }
  }
}

// ── BC STATUS ─────────────────────────────────────────────────
function renderBCStatus(id, data){
  const el = document.getElementById(id);
  if(!el) return;
  el.innerHTML = data.map(d=>`
    <div class="bc-row">
      <div class="bc-left">
        <span class="bc-flag">${d.flag}</span>
        <span class="bc-name">${d.name}</span>
      </div>
      <span class="bc-val">${d.val} <span style="color:${d.trend==='↑'?'#4ade80':d.trend==='↓'?'#f87171':'var(--t2)'}">${d.trend}</span></span>
      <span class="bc-badge ${d.cls}">${d.badge}</span>
    </div>`).join('');
}

// ── SIGNALS MINI ──────────────────────────────────────────────
function renderSignalsMini(id, data){
  const el = document.getElementById(id);
  if(!el) return;
  el.innerHTML = data.slice(0,3).map(s=>`
    <div class="sig-card">
      <div class="sig-hdr">
        <div class="sig-name">${s.name}</div>
        <div class="sig-badge ${s.bc}">${s.b}</div>
      </div>
      <div class="sig-desc">${s.d}</div>
      <div class="sig-src">${s.s}</div>
    </div>`).join('');
}

function renderSignalsFull(id, data){
  const el = document.getElementById(id);
  if(!el) return;
  el.innerHTML = data.map(s=>`
    <div class="sig-card" style="margin-bottom:10px">
      <div class="sig-hdr">
        <div class="sig-name" style="font-size:14px">${s.name}</div>
        <div class="sig-badge ${s.bc}" style="font-size:11px;padding:3px 10px">${s.b}</div>
      </div>
      <div class="sig-desc" style="font-size:12px">${s.d}</div>
      <div class="sig-src" style="margin-top:6px">Fonte: ${s.s}</div>
    </div>`).join('');
}

// ── EVENTS ────────────────────────────────────────────────────
function renderEvents(id, data){
  const el = document.getElementById(id);
  if(!el) return;
  el.innerHTML = data.map(e=>`
    <div class="ev-item">
      <div class="ev-date"><div class="ev-d">${e.d}</div><div class="ev-m">${e.m}</div></div>
      <div><div class="ev-name">${e.name}</div><div class="ev-sub">${e.sub}</div></div>
    </div>`).join('');
}

function renderMeetings(id, data){
  renderEvents(id, data);
}

// ── REGIME STRIP (topbar) ─────────────────────────────────────
function renderRegimeStrip(id, data){
  const el = document.getElementById(id);
  if(!el) return;
  el.innerHTML = data.slice(0,4).map(r=>`
    <span class="rp ${r.cls==='rbg-rst'?'rp-rst':r.cls==='rbg-exp'?'rp-exp':r.cls==='rbg-nor'?'rp-nor':'rp-neu'}">
      ${r.flag} ${r.badge}
    </span>`).join('');
}

// ── FOOTER SOURCES ────────────────────────────────────────────
function renderFooterSources(id, data){
  const el = document.getElementById(id);
  if(!el) return;
  el.innerHTML = data.map(s=>`<span class="fsrc">${s}</span>`).join('');
}

// ── BC DETAIL CARDS ───────────────────────────────────────────
function renderBCCards(id, data){
  const el = document.getElementById(id);
  if(!el) return;
  el.innerHTML = data.map(d=>`
    <div class="bc-card">
      <div class="bc-card-flag">${d.flag}</div>
      <div class="bc-card-name">${d.name}</div>
      <div class="bc-card-val" style="color:${d.color}">$${d.val}T</div>
      <div class="bc-card-row"><span class="bc-card-label">Peso no GLI</span><span class="bc-card-data">${d.pct}%</span></div>
      <div class="bc-card-row"><span class="bc-card-label">Var. Mês</span><span class="bc-card-data ${d.dir}">${d.chg}</span></div>
      <div class="bc-card-row"><span class="bc-card-label">Var. 12M</span><span class="bc-card-data ${d.dir}">${d.yoy}</span></div>
      <div class="bc-card-row"><span class="bc-card-label">Política</span><span class="bc-card-data"><span class="bc-badge ${d.cls}">${d.policy}</span></span></div>
      <div class="bc-card-row"><span class="bc-card-label">Taxa ref.</span><span class="bc-card-data">${d.rate}</span></div>
      <div class="bc-card-row"><span class="bc-card-label">Fonte</span><span class="bc-card-data" style="color:var(--t3)">${d.src}</span></div>
    </div>`).join('');
}

// ── FED DECOMP ────────────────────────────────────────────────
function renderFedDecomp(id, data){
  const el = document.getElementById(id);
  if(!el) return;
  el.innerHTML = data.map((d,i)=>`
    ${i>0 && i<data.length-1 ? '<div class="fd-eq">−</div>' : ''}
    ${i===data.length-1 ? '<div class="fd-eq">=</div>' : ''}
    <div class="fd-cell" style="border-top:2px solid ${d.color}">
      <div class="fd-label">${d.label}</div>
      <div class="fd-val" style="color:${d.color}">${d.val}</div>
      <div class="fd-sub">${d.sub}</div>
    </div>`).join('');
}

// ── BIS BLOCK ─────────────────────────────────────────────────
function renderBISBlock(id, data){
  const el = document.getElementById(id);
  if(!el) return;
  el.innerHTML = `
    <div style="font-size:11px;color:var(--t2);margin-bottom:12px;line-height:1.5">
      Crédito transfronteiriço em USD, EUR e JPY a não-bancos fora das respectivas áreas monetárias (BIS GLI).
    </div>` +
  data.map(d=>`
    <div class="bis-item">
      <div class="bis-currency">Crédito em ${d.currency}</div>
      <div class="bis-val" style="color:${d.currency==='USD'?'#3b82f6':d.currency==='EUR'?'#14b8a6':'#f59e0b'}">${d.val}</div>
      <div class="bis-chg ${d.dir}">${d.chg}</div>
      <div class="bis-note">${d.note}</div>
    </div>`).join('');
}

// ── BIS CREDIT TABLE ──────────────────────────────────────────
function renderBISCreditTable(id, data){
  const el = document.getElementById(id);
  if(!el) return;
  el.innerHTML = `
    <div class="bis-credit-head">
      <span>Região</span><span></span><span>USD</span><span>EUR</span><span>JPY equiv.</span><span>Total</span><span>Var. a/a</span>
    </div>` +
  data.map(d=>`
    <div class="bis-credit-row">
      <span style="font-weight:600">${d.region}</span>
      <span></span>
      <span style="font-family:var(--mono);font-size:11px">${d.usd}</span>
      <span style="font-family:var(--mono);font-size:11px">${d.eur}</span>
      <span style="font-family:var(--mono);font-size:11px">${d.jpy}</span>
      <span style="font-family:var(--mono);font-size:11px;font-weight:600">${d.total}</span>
      <span class="up" style="font-family:var(--mono);font-size:11px">${d.chg}</span>
    </div>`).join('');
}

// ── MARKET GRID ───────────────────────────────────────────────
function renderMarketGrid(id, data){
  const el = document.getElementById(id);
  if(!el) return;
  el.innerHTML = data.map(d=>`
    <div class="mkt-card">
      <div class="mkt-ticker">${d.ticker}</div>
      <div class="mkt-name">${d.name}</div>
      <div class="mkt-val">${d.val}</div>
      <div class="mkt-chg ${d.dir}">${d.chg}</div>
      <div class="mkt-src">${d.src}</div>
    </div>`).join('');
}

// ── REGIMES FULL ──────────────────────────────────────────────
function renderRegimesFull(id, data){
  const el = document.getElementById(id);
  if(!el) return;
  el.innerHTML = `
    <div class="reg-head">
      <span></span><span>Banco Central</span><span>Política Atual</span><span>Taxa Ref.</span><span>Stance</span><span>Próxima Reunião</span>
    </div>` +
  data.map(d=>`
    <div class="reg-row">
      <span style="font-size:18px">${d.flag}</span>
      <span style="font-weight:600">${d.name}</span>
      <span style="font-size:11px;color:var(--t2)">${d.stat}</span>
      <span style="font-family:var(--mono);font-weight:600">${d.rate}%</span>
      <span><span class="bc-badge ${d.cls}">${d.badge}</span></span>
      <span style="font-family:var(--mono);font-size:11px;color:var(--t2)">${d.next}</span>
    </div>`).join('');
}

// ── OFFICIAL + MARKET RATES ────────────────────────────────────
function renderOfficialRates(id, data){
  const el = document.getElementById(id);
  if(!el) return;
  el.innerHTML = data.map(d=>`
    <div class="rate-row">
      <div class="rate-left">
        <span class="rate-flag">${d.flag}</span>
        <div>
          <div class="rate-name">${d.name}</div>
          <div class="rate-src">${d.src}</div>
        </div>
      </div>
      <div class="rate-val ${d.dir}">${d.val}</div>
    </div>`).join('');
}

function renderMarketRates(id, data){
  renderOfficialRates(id, data);
}

// ── PIPELINE ──────────────────────────────────────────────────
function renderPipeline(id){
  const el = document.getElementById(id);
  if(!el) return;
  const steps = [
    {num:'01', title:'Coleta', desc:'Script Python (data_collector.py) busca dados das APIs'},
    {num:'02', title:'APIs externas', desc:'FRED · ECB SDW · Yahoo Finance · BIS · US Treasury'},
    {num:'03', title:'Processamento', desc:'Calcula GLI, M2 total, spreads, agrega em JSON'},
    {num:'04', title:'Armazenamento', desc:'Salva data.json no repositório GitHub (CSV backup)'},
    {num:'05', title:'GitHub Actions', desc:'Agendamento diário 08:00 BRT via cron · gratuito'},
    {num:'06', title:'Deploy', desc:'Site estático via Vercel / Netlify / Cloudflare Pages'},
  ];
  el.innerHTML = steps.map((s,i)=>`
    <div class="pipe-step" style="border-top:2px solid ${['#3b82f6','#a855f7','#14b8a6','#f59e0b','#22c55e','#ef4444'][i]}">
      <div class="pipe-num">${s.num}</div>
      <div class="pipe-title">${s.title}</div>
      <div class="pipe-desc">${s.desc}</div>
    </div>
    ${i<steps.length-1?'<div class="pipe-arrow">→</div>':''}`).join('');
}

// ── SOURCES GRID ──────────────────────────────────────────────
function renderSourcesGrid(id, data){
  const el = document.getElementById(id);
  if(!el) return;
  el.innerHTML = data.map(d=>`
    <div class="src-card">
      <div class="src-name">${d.name}</div>
      <div class="src-url">🔗 ${d.url}</div>
      <div class="src-limit">⚡ ${d.limit}</div>
      <div style="font-size:11px;color:var(--t2);line-height:1.5">${d.desc}</div>
      <div class="src-series">${d.series.map(s=>`<span class="src-series-tag">${s}</span>`).join('')}</div>
    </div>`).join('');
}

// ── CODE SNIPPETS ─────────────────────────────────────────────
const CODE_SNIPPETS = {
  fred:`# FRED API — Coleta automática de dados dos EUA
import requests, os

API_KEY = os.getenv('FRED_API_KEY')
BASE    = 'https://api.stlouisfed.org/fred/series/observations'

def fred_series(series_id, units='lin', limit=52):
    r = requests.get(BASE, params={
        'series_id':   series_id,
        'api_key':     API_KEY,
        'file_type':   'json',
        'sort_order':  'desc',
        'limit':       limit,
        'units':       units,
    })
    return r.json()['observations']

# Exemplos de séries relevantes
balanco_fed = fred_series('WALCL')       # Balanço do Fed ($T)
m2_eua      = fred_series('WM2NS')       # M2 EUA ($B)
rrp         = fred_series('RRPONTSYD')   # Reverse Repo ($B)
tga         = fred_series('WDTGAL')      # TGA do Tesouro ($M)
hy_spread   = fred_series('BAMLH0A0HYM2')# Spread HY (%)
nfci        = fred_series('NFCI')        # Condições financeiras
t10y2y      = fred_series('T10Y2Y')      # Spread 2y-10y

# Net Liquidity = Balanço − TGA − RRP
net_liq = float(balanco_fed[0]['value']) \
        - float(tga[0]['value'])/1e6    \
        - float(rrp[0]['value'])/1e6
print(f'Net Liquidity Fed: ${net_liq:.2f}T')`,

  ecb:`# ECB Statistical Data Warehouse — REST sem API key
import requests

ECB_BASE = 'https://data-api.ecb.europa.eu/service/data'

def ecb_series(flow, key, params=None):
    url = f'{ECB_BASE}/{flow}/{key}'
    r = requests.get(url, params={
        'format': 'jsondata',
        'lastNObservations': 24,
        **(params or {})
    })
    data = r.json()
    series = data['dataSets'][0]['series']
    obs    = list(series.values())[0]['observations']
    return {k: v[0] for k, v in obs.items()}

# M3 Eurozona (proxy M2)
m3_euro = ecb_series(
    'BSI',
    'M.U2.Y.V.M30.X.1.Z5.0.T'
)

# Taxa de depósito BCE
taxa_bce = ecb_series(
    'FM',
    'M.U2.EUR.4F.KR.DFR.LEV'
)

print('M3 Eurozona (último):', list(m3_euro.values())[-1])`,

  yf:`# Yahoo Finance — Ativos de mercado sem API key
import yfinance as yf
import pandas as pd

# Baixar preços diários
tickers = {
    'DXY':     'DX=F',    # Índice do Dólar
    'Gold':    'GC=F',    # Ouro
    'WTI':     'CL=F',    # Petróleo
    'VIX':     '^VIX',    # Volatilidade S&P
    'T10Y':    '^TNX',    # Treasury 10Y yield
    'SP500':   '^GSPC',   # S&P 500
    'BTC':     'BTC-USD', # Bitcoin
    'EURUSD':  'EURUSD=X',# EUR/USD
    'USDJPY':  'USDJPY=X',# USD/JPY
    'USDCNY':  'USDCNY=X',# USD/CNY
}

data = {}
for name, symbol in tickers.items():
    tk = yf.Ticker(symbol)
    hist = tk.history(period='1y')
    data[name] = {
        'current': hist['Close'].iloc[-1],
        'chg_1d':  hist['Close'].pct_change().iloc[-1],
        'chg_1y':  hist['Close'].pct_change(252).iloc[-1],
        'history': hist['Close'].tolist()
    }

print(f"DXY: {data['DXY']['current']:.1f}")
print(f"Gold: \${data['Gold']['current']:,.0f}")`,

  bis:`# BIS Data Portal — Download CSV para liquidez global
import pandas as pd
import requests, io

# BIS Global Liquidity Indicators (GLI)
# Download do arquivo CSV completo
BIS_GLI_URL = 'https://data.bis.org/topics/GLI/data'

# Para download direto do CSV use a URL de export:
# https://data.bis.org/api/data/GLI/...?format=csv
# Consulte docs em: https://data.bis.org/docs

# Alternativa: BIS stats warehouse
def fetch_bis_csv(dataset='WS_LONG_CPI', startPeriod='2020-01'):
    url = f'https://data.bis.org/api/data/{dataset}'
    r = requests.get(url, params={
        'startPeriod': startPeriod,
        'format': 'csv'
    })
    return pd.read_csv(io.StringIO(r.text))

# Crédito em USD fora dos EUA
# Série: BIS CBS - Consolidated Banking Statistics
print('Consulte data.bis.org/topics/GLI para IDs das séries')
print('Séries GLI disponíveis: USD, EUR, JPY cross-border credit')`,

  gh:`# .github/workflows/update-data.yml
# GitHub Actions — Atualização diária automática (gratuito)

name: Update Liquidity Data

on:
  schedule:
    - cron: '0 11 * * *'  # 08:00 BRT (UTC-3) = 11:00 UTC
  workflow_dispatch:        # Permitir execução manual

jobs:
  update:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'

      - name: Install dependencies
        run: pip install requests yfinance pandas

      - name: Run data collector
        env:
          FRED_API_KEY: \${{ secrets.FRED_API_KEY }}
        run: python scripts/data_collector.py

      - name: Commit & push updated data
        run: |
          git config user.name  "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add assets/data_live.json
          git diff --staged --quiet || git commit -m "data: update \$(date +'%Y-%m-%d %H:%M') UTC"
          git push`
};

function showCode(key){
  const el = document.getElementById('code-block');
  if(!el) return;
  document.querySelectorAll('.code-tabs .tab').forEach(t=>{
    t.classList.toggle('active', t.textContent.toLowerCase().includes(
      key==='fred'?'fred':key==='ecb'?'ecb':key==='yf'?'yahoo':key==='bis'?'bis':'github'
    ));
  });
  el.innerHTML = `<div class="code-block-inner">${escapeHtml(CODE_SNIPPETS[key]||'')}</div>`;
}

function escapeHtml(s){
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── TAB SWITCHER ──────────────────────────────────────────────
function switchTab(el, val){
  el.closest('.tab-group').querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
}
