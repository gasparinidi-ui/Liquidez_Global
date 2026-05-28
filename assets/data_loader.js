/**
 * data_loader.js
 * Carrega assets/data_live.json (gerado pelo GitHub Actions)
 * e sobrescreve os dados simulados do data.js com valores reais.
 * Chamado em todas as páginas APÓS data.js e components.js.
 */

async function loadLiveData() {
  try {
    const res = await fetch('assets/data_live.json?t=' + Date.now());
    if (!res.ok) throw new Error('data_live.json não encontrado');
    const d = await res.json();

    patchTimestamp(d);
    patchHero(d);
    patchFed(d);
    patchM2(d);
    patchRates(d);
    patchYieldCurve(d);
    patchMarket(d);
    patchGLI(d);

    console.log('[GLM] Dados reais carregados:', d.updated_brt);
  } catch (e) {
    console.warn('[GLM] Usando dados simulados —', e.message);
    // Silencia: data.js já populou tudo com valores mock
  }
}

// ── TIMESTAMP ─────────────────────────────────────────────────
function patchTimestamp(d) {
  if (!d.updated_brt) return;
  document.querySelectorAll('.live-ts, .tb-ts').forEach(el => {
    el.textContent = d.updated_brt;
  });
}

// ── HERO KPIs ─────────────────────────────────────────────────
function patchHero(d) {
  const gli   = d.gli?.total;
  const m2g   = d.m2_global?.total_usd;
  const netL  = d.gli?.net_liquidity_fed;

  if (gli !== undefined && gli !== null) {
    const cards = document.querySelectorAll('.hc-val');
    if (cards[0]) cards[0].textContent = `$${gli.toFixed(1)}T`;
  }
  if (m2g !== undefined && m2g !== null) {
    const cards = document.querySelectorAll('.hc-val');
    if (cards[1]) cards[1].textContent = `$${m2g.toFixed(1)}T`;
  }
  if (netL !== undefined && netL !== null) {
    const cards = document.querySelectorAll('.hc-val');
    if (cards[3]) cards[3].textContent = `$${netL.toFixed(1)}T`;
  }
}

// ── FED COMPONENTS ────────────────────────────────────────────
function patchFed(d) {
  if (!d.fed) return;
  const { balance, tga, rrp, net_liquidity } = d.fed;

  // Atualiza FED_DECOMP usado pelo renderFedDecomp
  if (typeof FED_DECOMP !== 'undefined') {
    if (balance)      FED_DECOMP[0].val = `$${balance.toFixed(2)}T`;
    if (tga)          FED_DECOMP[1].val = `$${tga.toFixed(2)}T`;
    if (rrp)          FED_DECOMP[2].val = `$${rrp.toFixed(2)}T`;
    if (net_liquidity)FED_DECOMP[4].val = `$${net_liquidity.toFixed(2)}T`;
  }

  // Atualiza BS_DATA (balanço do Fed)
  if (typeof BS_DATA !== 'undefined' && balance) {
    const fed = BS_DATA.find(b => b.name === 'Federal Reserve');
    if (fed) {
      fed.val = parseFloat(balance.toFixed(2));
      // Recalcula pct
      const total = BS_DATA.reduce((s, b) => s + b.val, 0);
      BS_DATA.forEach(b => { b.pct = parseFloat((b.val / total * 100).toFixed(1)); });
    }
  }
}

// ── M2 EUA ────────────────────────────────────────────────────
function patchM2(d) {
  if (!d.m2_usa) return;
  const { value, yoy_pct } = d.m2_usa;

  if (typeof M2_DATA !== 'undefined' && value) {
    const usa = M2_DATA.find(m => m.name === 'EUA');
    if (usa) {
      usa.val  = parseFloat(value.toFixed(1));
      usa.chg  = yoy_pct ? `${yoy_pct > 0 ? '+' : ''}${yoy_pct.toFixed(1)}%` : usa.chg;
      usa.yoy  = yoy_pct;
      usa.dir  = yoy_pct > 0 ? 'up' : yoy_pct < 0 ? 'dn' : 'fl';
    }
  }

  // Atualiza M2 Eurozona com dado real do ECB
  if (d.m3_ecb?.value && d.fx?.EURUSD && typeof M2_DATA !== 'undefined') {
    const ecb = M2_DATA.find(m => m.name === 'Eurozona');
    if (ecb) {
      const usd = parseFloat((d.m3_ecb.value * d.fx.EURUSD).toFixed(1));
      ecb.val   = usd;
      ecb.local = `€${d.m3_ecb.value.toFixed(1)}T`;
      ecb.chg   = d.m3_ecb.yoy_pct
        ? `${d.m3_ecb.yoy_pct > 0 ? '+' : ''}${d.m3_ecb.yoy_pct.toFixed(1)}%`
        : ecb.chg;
    }
  }

  // China e Japão com conversão FX real
  if (d.fx && typeof M2_DATA !== 'undefined') {
    const china = M2_DATA.find(m => m.name === 'China');
    if (china && d.fx.USDCNY) {
      china.val = parseFloat((300 / d.fx.USDCNY).toFixed(1));
    }
    const japan = M2_DATA.find(m => m.name === 'Japão');
    if (japan && d.fx.USDJPY) {
      japan.val = parseFloat((1320 / d.fx.USDJPY).toFixed(1));
    }
  }
}

// ── TAXAS E SPREADS ───────────────────────────────────────────
function patchRates(d) {
  if (!d.rates) return;

  if (typeof OFFICIAL_RATES !== 'undefined') {
    const ff = d.rates.fedfunds?.value;
    if (ff) {
      const fed = OFFICIAL_RATES.find(r => r.name.includes('Fed Funds'));
      if (fed) fed.val = `${ff.toFixed(2)}%`;
    }
    const bce = d.ecb_rate?.value;
    if (bce) {
      const ecbr = OFFICIAL_RATES.find(r => r.name.includes('BCE'));
      if (ecbr) ecbr.val = `${bce.toFixed(2)}%`;
    }
  }

  if (typeof MARKET_RATES !== 'undefined') {
    const map = {
      'SOFR':    d.rates.sofr?.value,
      'EFFR':    d.rates.effr?.value,
      'NFCI':    d.rates.nfci?.value,
      'HY':      d.rates.hy_spread?.value,
      'IG':      d.rates.ig_spread?.value,
      'RRP':     d.fed?.rrp,
    };
    MARKET_RATES.forEach(r => {
      if (r.name.includes('SOFR')  && map.SOFR  != null) r.val = `${map.SOFR.toFixed(2)}%`;
      if (r.name.includes('EFFR')  && map.EFFR  != null) r.val = `${map.EFFR.toFixed(2)}%`;
      if (r.name.includes('NFCI')  && map.NFCI  != null) r.val = `${map.NFCI.toFixed(2)}`;
      if (r.name.includes('HY')    && map.HY    != null) r.val = `${map.HY.toFixed(2)}%`;
      if (r.name.includes('IG')    && map.IG    != null) r.val = `${map.IG.toFixed(2)}%`;
      if (r.name.includes('Repo')  && map.RRP   != null) r.val = `$${(map.RRP * 1000).toFixed(0)}B`;
    });
  }
}

// ── YIELD CURVE ───────────────────────────────────────────────
function patchYieldCurve(d) {
  if (!d.yield_curve || typeof YC_DATA === 'undefined') return;
  const map = { '3M': '3M', '6M': '6M', '1Y': '1A', '2Y': '2A',
                '5Y': '5A', '10Y': '10A', '30Y': '30A' };
  Object.entries(map).forEach(([apiKey, displayKey]) => {
    const val = d.yield_curve[apiKey];
    if (val == null) return;
    const cell = YC_DATA.find(y => y.t === displayKey);
    if (cell) {
      cell.num = val;
      cell.v   = `${val.toFixed(2)}%`;
    }
  });
}

// ── MERCADO ───────────────────────────────────────────────────
function patchMarket(d) {
  if (!d.market || typeof MARKET_DATA === 'undefined') return;

  const map = {
    'dxy':    'DX=F',
    'gold':   'GC=F',
    'wti':    'CL=F',
    'vix':    '^VIX',
    't10y':   '^TNX',
    'sp500':  '^GSPC',
    'btc':    'BTC-USD',
    'eurusd': 'EURUSD=X',
  };
  const tickerToKey = Object.fromEntries(Object.entries(map).map(([k,v])=>[v,k]));

  MARKET_DATA.forEach(item => {
    const key = tickerToKey[item.ticker];
    const live = key && d.market[key];
    if (!live) return;
    item.val = formatMarketVal(item.ticker, live.current);
    item.chg = `${live.chg_1d > 0 ? '+' : ''}${live.chg_1d.toFixed(2)}%`;
    item.dir = live.chg_1d > 0 ? 'up' : live.chg_1d < 0 ? 'dn' : 'fl';
  });
}

function formatMarketVal(ticker, val) {
  if (ticker === 'BTC-USD')  return `$${val.toLocaleString('en-US', {maximumFractionDigits:0})}`;
  if (ticker === 'GC=F')     return `$${val.toFixed(0)}`;
  if (ticker === '^GSPC')    return val.toFixed(0);
  if (ticker === '^VIX')     return val.toFixed(1);
  if (ticker === '^TNX')     return `${val.toFixed(2)}%`;
  return val.toFixed(2);
}

// ── GLI TOTAIS ────────────────────────────────────────────────
function patchGLI(d) {
  if (!d.gli?.components || typeof BS_DATA === 'undefined') return;
  const comp = d.gli.components;
  const nameMap = {
    fed:  'Federal Reserve',
    bce:  'BCE (Eurozona)',
    boj:  'BoJ (Japão)',
    pboc: 'PBoC (China)',
    boe:  'BoE (Reino Unido)',
    snb:  'SNB (Suíça)',
    rba:  'RBA (Austrália)',
  };
  let changed = false;
  Object.entries(nameMap).forEach(([key, name]) => {
    const val = comp[key];
    if (val == null) return;
    const bc = BS_DATA.find(b => b.name === name);
    if (bc) { bc.val = parseFloat(val.toFixed(2)); changed = true; }
  });
  if (changed) {
    const total = BS_DATA.reduce((s, b) => s + b.val, 0);
    BS_DATA.forEach(b => {
      b.pct = parseFloat((b.val / total * 100).toFixed(1));
    });
    const glEl = document.getElementById('gli-total');
    if (glEl) glEl.textContent = `Total: $${total.toFixed(1)}T`;
  }
}

// ── AUTO-EXECUTAR ─────────────────────────────────────────────
// Roda após o DOM carregar; os componentes já foram renderizados
// com dados mock, e este loader sobrescreve com dados reais
document.addEventListener('DOMContentLoaded', () => {
  loadLiveData();
});
