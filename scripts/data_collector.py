"""
data_collector.py
Coleta dados reais de liquidez global e salva em assets/data_live.json
Fontes: FRED, ECB SDW, Yahoo Finance, US Treasury, BIS (trimestral)

Rodar: python scripts/data_collector.py
Requer: FRED_API_KEY no ambiente (ou arquivo .env)
"""

import os, json, requests, logging
from datetime import datetime, timezone
from pathlib import Path

import yfinance as yf

# ── CONFIG ────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s  %(levelname)s  %(message)s',
    datefmt='%H:%M:%S'
)
log = logging.getLogger(__name__)

FRED_KEY  = os.getenv('FRED_API_KEY', '')
FRED_BASE = 'https://api.stlouisfed.org/fred/series/observations'
ECB_BASE  = 'https://data-api.ecb.europa.eu/service/data'
TREAS_BASE= 'https://api.fiscaldata.treasury.gov/services/api/v1'
OUTPUT    = Path(__file__).parent.parent / 'assets' / 'data_live.json'


# ════════════════════════════════════════════════════════════
# FRED
# ════════════════════════════════════════════════════════════
def fred(series_id, limit=52, units='lin'):
    """Busca série do FRED. Retorna lista de {date, value}."""
    if not FRED_KEY:
        raise EnvironmentError('FRED_API_KEY não definida')
    r = requests.get(FRED_BASE, params={
        'series_id':  series_id,
        'api_key':    FRED_KEY,
        'file_type':  'json',
        'sort_order': 'desc',
        'limit':      limit,
        'units':      units,
    }, timeout=15)
    r.raise_for_status()
    obs = r.json().get('observations', [])
    # filtra '.' (sem dado)
    return [{'date': o['date'], 'value': float(o['value'])}
            for o in obs if o['value'] != '.']

def fred_last(series_id, **kw):
    """Retorna apenas o valor mais recente."""
    data = fred(series_id, limit=2, **kw)
    return data[0] if data else None

def fred_history(series_id, n=52, **kw):
    """Retorna lista de valores (mais antigo → mais recente)."""
    data = fred(series_id, limit=n, **kw)
    return [d['value'] for d in reversed(data)]


# ════════════════════════════════════════════════════════════
# ECB SDW
# ════════════════════════════════════════════════════════════
def ecb(flow, key, n=24):
    """Busca série do ECB Statistical Data Warehouse."""
    url = f'{ECB_BASE}/{flow}/{key}'
    r = requests.get(url, params={
        'format': 'jsondata',
        'lastNObservations': n,
    }, timeout=15)
    r.raise_for_status()
    d = r.json()
    series = d['dataSets'][0]['series']
    obs = list(series.values())[0]['observations']
    periods = d['structure']['dimensions']['observation'][0]['values']
    result = []
    for idx, val in obs.items():
        result.append({'date': periods[int(idx)]['id'], 'value': val[0]})
    return sorted(result, key=lambda x: x['date'])

def ecb_last(flow, key):
    data = ecb(flow, key, n=3)
    return data[-1] if data else None

def ecb_history(flow, key, n=24):
    data = ecb(flow, key, n=n)
    return [d['value'] for d in data]


# ════════════════════════════════════════════════════════════
# Yahoo Finance
# ════════════════════════════════════════════════════════════
def yf_price(symbol, period='1y'):
    """Retorna preço atual e histórico."""
    tk = yf.Ticker(symbol)
    hist = tk.history(period=period)
    if hist.empty:
        return None
    closes = hist['Close']
    current = float(closes.iloc[-1])
    chg_1d  = float(closes.pct_change().iloc[-1]) * 100
    chg_1y  = float(closes.pct_change(min(252, len(closes)-1)).iloc[-1]) * 100
    return {
        'current':  round(current, 4),
        'chg_1d':   round(chg_1d, 3),
        'chg_1y':   round(chg_1y, 2),
        'history':  [round(float(v), 4) for v in closes.tolist()],
        'dates':    [str(d.date()) for d in closes.index.tolist()],
    }

def yf_fx(symbol):
    """Taxa de câmbio atual."""
    d = yf_price(symbol, period='5d')
    return d['current'] if d else None


# ════════════════════════════════════════════════════════════
# US Treasury FiscalData
# ════════════════════════════════════════════════════════════
def treasury_yields():
    """Yield curve diária do Tesouro americano."""
    url = f'{TREAS_BASE}/accounting/od/avg_interest_rates'
    # Usando endpoint de average interest rates como fallback;
    # yield curve real: endpoint abaixo
    url2 = 'https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml'
    # Tentativa via FRED que tem as séries do Treasury
    tenors = {
        '3M': 'DGS3MO', '6M': 'DGS6MO', '1Y': 'DGS1',
        '2Y': 'DGS2',   '5Y': 'DGS5',   '10Y':'DGS10', '30Y':'DGS30'
    }
    result = {}
    for tenor, series in tenors.items():
        try:
            d = fred_last(series)
            result[tenor] = d['value'] if d else None
        except Exception as e:
            log.warning(f'Treasury {tenor}: {e}')
            result[tenor] = None
    return result


# ════════════════════════════════════════════════════════════
# COLETA PRINCIPAL
# ════════════════════════════════════════════════════════════
def collect():
    data = {
        'updated_at': datetime.now(timezone.utc).isoformat(),
        'updated_brt': datetime.now().strftime('%d/%m/%Y %H:%M'),
    }

    # ── FRED: Balanço Fed e derivados ─────────────────────────
    log.info('FRED: balanço Fed...')
    try:
        walcl  = fred_last('WALCL')   # Balanço total ($M)
        wdtgal = fred_last('WDTGAL')  # TGA ($M)
        rrp    = fred_last('RRPONTSYD')# RRP ($B)
        wrbw   = fred_last('WRBWFRBL') # Reservas bancárias ($B)

        balanco_fed = walcl['value'] / 1e6 if walcl else None   # → $T
        tga         = wdtgal['value'] / 1e6 if wdtgal else None # → $T
        rrp_val     = rrp['value'] / 1e3 if rrp else None        # → $T
        net_liq     = None
        if balanco_fed and tga and rrp_val:
            net_liq = round(balanco_fed - tga - rrp_val, 3)

        data['fed'] = {
            'balance':      round(balanco_fed, 3) if balanco_fed else None,
            'tga':          round(tga, 3) if tga else None,
            'rrp':          round(rrp_val, 3) if rrp_val else None,
            'reserves':     round(rrp['value']/1e3, 3) if wrbw else None,
            'net_liquidity':net_liq,
            'date':         walcl['date'] if walcl else None,
            'history_balance': fred_history('WALCL', 52),
            'history_rrp':     fred_history('RRPONTSYD', 52),
        }
        log.info(f"  Balanço Fed: ${balanco_fed:.2f}T · Net: ${net_liq:.2f}T")
    except Exception as e:
        log.error(f'FRED Fed: {e}')
        data['fed'] = {}

    # ── FRED: M2 EUA ──────────────────────────────────────────
    log.info('FRED: M2 EUA...')
    try:
        m2  = fred_last('WM2NS')   # M2 EUA ($B)
        m2h = fred_history('WM2NS', 52)
        m2_val = m2['value'] / 1e3 if m2 else None  # → $T
        # variação a/a
        m2_hist = fred('WM2NS', limit=54)
        yoy = None
        if len(m2_hist) >= 13:
            yoy = round((m2_hist[0]['value'] / m2_hist[12]['value'] - 1) * 100, 2)
        data['m2_usa'] = {
            'value':   round(m2_val, 2) if m2_val else None,
            'date':    m2['date'] if m2 else None,
            'yoy_pct': yoy,
            'history': [round(v/1e3, 2) for v in m2h],
        }
        log.info(f"  M2 EUA: ${m2_val:.1f}T · YoY: {yoy}%")
    except Exception as e:
        log.error(f'FRED M2: {e}')
        data['m2_usa'] = {}

    # ── FRED: Taxas e spreads ──────────────────────────────────
    log.info('FRED: taxas e spreads...')
    try:
        series_map = {
            'fedfunds':  'FEDFUNDS',
            'sofr':      'SOFR',
            'effr':      'EFFR',
            'hy_spread': 'BAMLH0A0HYM2',
            'ig_spread': 'BAMLC0A0CM',
            'nfci':      'NFCI',
            't10y2y':    'T10Y2Y',
        }
        rates = {}
        for key, sid in series_map.items():
            try:
                d = fred_last(sid)
                rates[key] = {
                    'value': d['value'] if d else None,
                    'date':  d['date']  if d else None,
                    'history': fred_history(sid, 52),
                }
            except Exception as e2:
                log.warning(f'  {sid}: {e2}')
                rates[key] = {'value': None}
        data['rates'] = rates
        log.info(f"  SOFR: {rates.get('sofr',{}).get('value')}  HY: {rates.get('hy_spread',{}).get('value')}")
    except Exception as e:
        log.error(f'FRED rates: {e}')
        data['rates'] = {}

    # ── ECB: M3 Eurozona ──────────────────────────────────────
    log.info('ECB: M3 Eurozona...')
    try:
        # BSI.M.U2.Y.V.M30.X.1.Z5.0.T = M3 zona euro (€M)
        m3_data = ecb('BSI', 'M.U2.Y.V.M30.X.1.Z5.0.T', n=14)
        m3_last = m3_data[-1]['value'] / 1e6 if m3_data else None  # → €T
        yoy_ecb = None
        if len(m3_data) >= 13:
            yoy_ecb = round((m3_data[-1]['value'] / m3_data[-13]['value'] - 1) * 100, 2)
        data['m3_ecb'] = {
            'value':   round(m3_last, 2) if m3_last else None,
            'date':    m3_data[-1]['date'] if m3_data else None,
            'yoy_pct': yoy_ecb,
            'history': [round(d['value']/1e6, 2) for d in m3_data],
        }
        log.info(f"  M3 BCE: €{m3_last:.1f}T · YoY: {yoy_ecb}%")
    except Exception as e:
        log.error(f'ECB M3: {e}')
        data['m3_ecb'] = {}

    # ── ECB: Taxa BCE ──────────────────────────────────────────
    try:
        # FM.B.U2.EUR.4F.KR.DFR.LEV = taxa de depósito BCE
        taxa = ecb_last('FM', 'B.U2.EUR.4F.KR.DFR.LEV')
        data['ecb_rate'] = {
            'value': taxa['value'] if taxa else None,
            'date':  taxa['date']  if taxa else None,
        }
        log.info(f"  Taxa BCE: {data['ecb_rate']['value']}%")
    except Exception as e:
        log.error(f'ECB rate: {e}')
        data['ecb_rate'] = {}

    # ── Yahoo Finance: Câmbio (para converter balanços) ───────
    log.info('Yahoo Finance: FX...')
    try:
        fx = {
            'EURUSD': yf_fx('EURUSD=X'),
            'USDJPY': yf_fx('USDJPY=X'),
            'USDCNY': yf_fx('USDCNY=X'),
            'GBPUSD': yf_fx('GBPUSD=X'),
            'USDCHF': yf_fx('USDCHF=X'),
            'USDAUD': yf_fx('USDAUD=X'),
        }
        data['fx'] = fx
        log.info(f"  EUR/USD: {fx['EURUSD']}  USD/JPY: {fx['USDJPY']}")
    except Exception as e:
        log.error(f'Yahoo FX: {e}')
        data['fx'] = {}

    # ── Yahoo Finance: Ativos de mercado ──────────────────────
    log.info('Yahoo Finance: ativos...')
    market_tickers = {
        'dxy':    'DX=F',
        'gold':   'GC=F',
        'wti':    'CL=F',
        'vix':    '^VIX',
        't10y':   '^TNX',
        'sp500':  '^GSPC',
        'btc':    'BTC-USD',
        'eurusd': 'EURUSD=X',
    }
    data['market'] = {}
    for key, sym in market_tickers.items():
        try:
            d = yf_price(sym, period='1y')
            data['market'][key] = d
            log.info(f"  {key}: {d['current']}")
        except Exception as e:
            log.warning(f'  Yahoo {sym}: {e}')
            data['market'][key] = None

    # ── US Treasury: Yield Curve ──────────────────────────────
    log.info('US Treasury: yield curve...')
    try:
        data['yield_curve'] = treasury_yields()
        log.info(f"  10Y: {data['yield_curve'].get('10Y')}%")
    except Exception as e:
        log.error(f'Treasury: {e}')
        data['yield_curve'] = {}

    # ── GLI: Calcular total (balanços convertidos em USD) ─────
    log.info('Calculando GLI...')
    try:
        fx = data.get('fx', {})
        fed_bs = data.get('fed', {}).get('balance', 0) or 0

        # BCE: balanço ~€6.87T convertido (usa M3 como proxy se não tiver balanço)
        # Para balanço real do BCE precisaria de série específica do ECB SDW
        # Por ora usamos valor referência + variação do M3 como proxy
        bce_bs_eur = 6.87  # T (atualizar com série real futuramente)
        bce_bs_usd = round(bce_bs_eur * (fx.get('EURUSD') or 1.08), 2)

        # BoJ: balanço ~¥755T
        boj_bs_jpy = 755.0  # T
        boj_bs_usd = round(boj_bs_jpy / (fx.get('USDJPY') or 155), 2)

        # PBoC: balanço ~¥43T (Yuan)
        pboc_bs_cny = 43.1  # T
        pboc_bs_usd = round(pboc_bs_cny / (fx.get('USDCNY') or 7.24), 2)

        # BoE: ~£1.07T
        boe_bs_gbp = 1.07
        boe_bs_usd = round(boe_bs_gbp * (fx.get('GBPUSD') or 1.27), 2)

        # SNB: ~CHF 0.76T
        snb_bs_chf = 0.76
        snb_bs_usd = round(snb_bs_chf / (fx.get('USDCHF') or 0.91), 2)

        # RBA: ~AUD 0.56T
        rba_bs_aud = 0.56
        rba_bs_usd = round(rba_bs_aud / (fx.get('USDAUD') or 1.54), 2)

        gli_components = {
            'fed':  round(fed_bs, 2),
            'bce':  bce_bs_usd,
            'boj':  boj_bs_usd,
            'pboc': pboc_bs_usd,
            'boe':  boe_bs_usd,
            'snb':  snb_bs_usd,
            'rba':  rba_bs_usd,
        }
        gli_total = round(sum(gli_components.values()), 2)
        net_liq   = data.get('fed', {}).get('net_liquidity', None)

        data['gli'] = {
            'total':      gli_total,
            'components': gli_components,
            'net_liquidity_fed': net_liq,
        }
        log.info(f"  GLI Total: ${gli_total}T")
    except Exception as e:
        log.error(f'GLI calc: {e}')
        data['gli'] = {}

    # ── M2 Global G4 ──────────────────────────────────────────
    log.info('Calculando M2 Global G4...')
    try:
        fx = data.get('fx', {})
        m2_usa_val = data.get('m2_usa', {}).get('value', 21.5)
        m3_ecb_val = data.get('m3_ecb', {}).get('value', 16.4)  # €T
        m3_ecb_usd = round(m3_ecb_val * (fx.get('EURUSD') or 1.08), 2)

        # China M2 e Japão M2 — não há API direta gratuita fácil,
        # usamos valores de referência atualizados mensalmente via PBoC/BoJ website
        # TODO: adicionar scraper do PBoC e BoJ
        china_m2_cny = 300.0   # T CNY (aprox.)
        china_m2_usd = round(china_m2_cny / (fx.get('USDCNY') or 7.24), 2)

        japan_m2_jpy = 1320.0  # T JPY (aprox.)
        japan_m2_usd = round(japan_m2_jpy / (fx.get('USDJPY') or 155), 2)

        g4_total = round(m2_usa_val + m3_ecb_usd + china_m2_usd + japan_m2_usd, 2)

        data['m2_global'] = {
            'total_usd':  g4_total,
            'components': {
                'usa':    m2_usa_val,
                'ecb':    m3_ecb_usd,
                'china':  china_m2_usd,
                'japan':  japan_m2_usd,
            }
        }
        log.info(f"  M2 Global G4: ${g4_total}T")
    except Exception as e:
        log.error(f'M2 Global: {e}')
        data['m2_global'] = {}

    return data


# ════════════════════════════════════════════════════════════
# SALVAR
# ════════════════════════════════════════════════════════════
def save(data):
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    log.info(f'Salvo em {OUTPUT}  ({OUTPUT.stat().st_size/1024:.1f} KB)')


if __name__ == '__main__':
    log.info('=== Iniciando coleta de dados ===')
    result = collect()
    save(result)
    log.info('=== Concluído ===')
