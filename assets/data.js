// ═══════════════════════════════════════════════════════════
//  DATA.JS — Dados simulados (substituir por API real)
//  Fontes reais: FRED, ECB SDW, PBoC, BoJ, BIS, Yahoo Finance
// ═══════════════════════════════════════════════════════════

// ── HERO TOTALIZADORES ───────────────────────────────────────
const HERO_DATA = [
  {
    cls:'hc-gli', tag:'GLI — GLOBAL LIQUIDITY INDEX',
    val:'$28.4T', sub:'Fed+BCE+PBoC+BoJ+BoE+SNB+RBA',
    chg:'▼ $320B vs mês anterior', dir:'dn',
    note:'Balanços convertidos em USD · menos TGA e RRP do Fed'
  },
  {
    cls:'hc-m2', tag:'M2 GLOBAL (G4 AGREGADO)',
    val:'$107.2T', sub:'EUA · China · Eurozona · Japão',
    chg:'▲ +4.1% a/a em USD', dir:'up',
    note:'Ponderado por PIB nominal IMF 2025 · FRED, ECB, PBoC, BoJ'
  },
  {
    cls:'hc-bis', tag:'CRÉDITO GLOBAL (BIS GLI)',
    val:'$38T', sub:'~38% do PIB global · USD/EUR/JPY',
    chg:'▲ +7% a/a (Q3 2025)', dir:'up',
    note:'Crédito a não-bancos fora das áreas monetárias · BIS'
  },
  {
    cls:'hc-net', tag:'NET LIQUIDITY FED (AJUSTADO)',
    val:'$6.1T', sub:'Balanço Fed − TGA − RRP',
    chg:'▼ $180B no mês · QT em curso', dir:'dn',
    note:'Proxy de liquidez efetiva: FRED H.4.1 + WDTGAL + RRPONTSYD'
  }
];

// ── BALANÇOS DOS BCs (GLI) ────────────────────────────────────
const BS_DATA = [
  {flag:'🇺🇸', name:'Federal Reserve',  src:'FRED H.4.1',    color:'#3b82f6', val:7.23, pct:25.5, chg:'-0.2%', dir:'dn', yoy:'-8%',  policy:'QT', rate:'5.25–5.50%', cls:'rbg-rst'},
  {flag:'🇨🇳', name:'PBoC (China)',     src:'PBoC Stats',    color:'#a855f7', val:6.82, pct:24.0, chg:'+1.1%', dir:'up', yoy:'+5%',  policy:'Expansão', rate:'3.45%', cls:'rbg-exp'},
  {flag:'🇪🇺', name:'BCE (Eurozona)',   src:'ECB SDW',       color:'#14b8a6', val:6.87, pct:24.2, chg:'±0%',   dir:'fl', yoy:'-3%',  policy:'Pausa', rate:'3.75%', cls:'rbg-neu'},
  {flag:'🇯🇵', name:'BoJ (Japão)',      src:'BoJ stat.boj',  color:'#f59e0b', val:4.58, pct:16.1, chg:'-0.4%', dir:'dn', yoy:'-6%',  policy:'Norm.', rate:'+0.1%', cls:'rbg-nor'},
  {flag:'🇬🇧', name:'BoE (Reino Unido)',src:'BoE Data',      color:'#ef4444', val:1.62, pct:5.7,  chg:'-0.1%', dir:'dn', yoy:'-5%',  policy:'Restritivo', rate:'5.25%', cls:'rbg-rst'},
  {flag:'🇨🇭', name:'SNB (Suíça)',      src:'SNB Data',      color:'#22c55e', val:0.84, pct:2.9,  chg:'+0.3%', dir:'up', yoy:'+2%',  policy:'Neutro', rate:'1.50%', cls:'rbg-neu'},
  {flag:'🇦🇺', name:'RBA (Austrália)',  src:'RBA Stats',     color:'#06b6d4', val:0.44, pct:1.6,  chg:'±0%',   dir:'fl', yoy:'-1%',  policy:'Pausa', rate:'4.35%', cls:'rbg-neu'},
];

// ── M2 GLOBAL G4 ──────────────────────────────────────────────
const M2_DATA = [
  {flag:'🇺🇸', name:'EUA',      src:'FRED WM2NS',  color:'#3b82f6', val:21.5, local:'$21.5T',  pct:44.2, chg:'+3.1%', dir:'up', yoy:3.1},
  {flag:'🇨🇳', name:'China',    src:'PBoC',        color:'#a855f7', val:40.2, local:'¥300T',    pct:28.0, chg:'+7.2%', dir:'up', yoy:7.2},
  {flag:'🇪🇺', name:'Eurozona', src:'ECB SDW (M3)',color:'#14b8a6', val:17.6, local:'€16.4T',   pct:21.6, chg:'+2.3%', dir:'up', yoy:2.3},
  {flag:'🇯🇵', name:'Japão',    src:'BoJ',         color:'#f59e0b', val:8.9,  local:'¥1,320T',  pct:6.2,  chg:'-1.1%', dir:'dn', yoy:-1.1},
];

// ── YIELD CURVE ───────────────────────────────────────────────
const YC_DATA = [
  {t:'3M', v:'5.24%', c:'+2bps', d:'dn', num:5.24},
  {t:'6M', v:'5.18%', c:'+1bp',  d:'dn', num:5.18},
  {t:'1A', v:'5.01%', c:'±0',    d:'fl', num:5.01},
  {t:'2A', v:'4.79%', c:'-3bps', d:'up', num:4.79},
  {t:'5A', v:'4.62%', c:'-2bps', d:'up', num:4.62},
  {t:'10A',v:'4.47%', c:'+4bps', d:'dn', num:4.47},
  {t:'30A',v:'4.61%', c:'+5bps', d:'dn', num:4.61},
];

// ── BC STATUS ─────────────────────────────────────────────────
const BC_STATUS = [
  {flag:'🇺🇸', name:'Federal Reserve', val:'$7.23T', trend:'↓', cls:'rbg-rst', badge:'RESTRITIVO'},
  {flag:'🇨🇳', name:'PBoC',            val:'¥43.1T', trend:'↑', cls:'rbg-exp', badge:'EXPANSIVO'},
  {flag:'🇪🇺', name:'BCE',             val:'€6.87T', trend:'→', cls:'rbg-neu', badge:'NEUTRO'},
  {flag:'🇯🇵', name:'BoJ',             val:'¥755T',  trend:'↓', cls:'rbg-nor', badge:'NORMALIZANDO'},
  {flag:'🇬🇧', name:'BoE',             val:'£1.07T', trend:'↓', cls:'rbg-rst', badge:'RESTRITIVO'},
];

// ── REGIMES ───────────────────────────────────────────────────
const REGIMES_DATA = [
  {flag:'🇺🇸', name:'Federal Reserve', stat:'QT · Fed Funds 5.25–5.50%',         badge:'RESTRITIVO',   cls:'rbg-rst', rate:5.375, next:'12 jun'},
  {flag:'🇨🇳', name:'PBoC',            stat:'RRR↓ · Injeção ¥800B (abr)',         badge:'EXPANSIVO',    cls:'rbg-exp', rate:3.45,  next:'20 jun'},
  {flag:'🇪🇺', name:'BCE',             stat:'Depósito 3.75% · Pausa',             badge:'NEUTRO',       cls:'rbg-neu', rate:3.75,  next:'06 jun'},
  {flag:'🇯🇵', name:'BoJ',             stat:'Descontinuando YCC · taxa +0.1%',    badge:'NORMALIZANDO', cls:'rbg-nor', rate:0.1,   next:'14 jun'},
  {flag:'🇬🇧', name:'BoE',             stat:'Bank rate 5.25% · pausa',            badge:'RESTRITIVO',   cls:'rbg-rst', rate:5.25,  next:'20 jun'},
  {flag:'🇨🇭', name:'SNB',             stat:'Cortou para 1.5% em mar',            badge:'NEUTRO',       cls:'rbg-neu', rate:1.5,   next:'19 set'},
  {flag:'🇦🇺', name:'RBA',             stat:'4.35% · pausa aguardando inflação',  badge:'NEUTRO',       cls:'rbg-neu', rate:4.35,  next:'18 jun'},
];

// ── SINAIS MACRO ──────────────────────────────────────────────
const SIGNALS_DATA = [
  {name:'Inversão da Yield Curve',  b:'BEARISH', bc:'sb-bear', d:'2y–10y invertida em -28bps. Histórico: recessão em 12–18 meses após desinversão.',          s:'US Treasury · FRED (T10Y2Y)'},
  {name:'Net Liquidity Fed Caindo', b:'BEARISH', bc:'sb-bear', d:'Reservas líquidas do Fed em queda com QT em curso. RRP zerado; pressão nas reservas bancárias.', s:'FRED: RRPONTSYD · WDTGAL · H.4.1'},
  {name:'M2 Global Acelerando',     b:'BULLISH', bc:'sb-bull', d:'M2 global cresceu +4.1% a/a em USD, acima do nível neutro de ~3%. Positivo para ativos de risco.', s:'FRED · ECB · PBoC · BoJ'},
  {name:'PBoC Compensando',         b:'BULLISH', bc:'sb-bull', d:'Estímulo chinês injeta ~$110B em liquidez global. Compensa parcialmente o aperto do Fed e BoJ.', s:'PBoC · BIS GLI'},
  {name:'Crédito BIS em Alta',      b:'NEUTRO',  bc:'sb-neu',  d:'Crédito global em USD fora dos EUA +7% a/a em Q3 2025, puxado por dólar fraco.',             s:'BIS GLI Quarterly'},
];

// ── EVENTOS ───────────────────────────────────────────────────
const EVENTS_DATA = [
  {d:'21', m:'MAI', name:'Fed Minutes',         sub:'Ata da reunião do FOMC de maio'},
  {d:'28', m:'MAI', name:'BCE — Decisão de Taxa',sub:'Expectativa: manutenção em 3.75%'},
  {d:'30', m:'MAI', name:'M2 EUA (abr)',         sub:'FRED · Release H.6 do Fed'},
  {d:'06', m:'JUN', name:'BCE Reunião',           sub:'Possível corte de 25bps'},
  {d:'12', m:'JUN', name:'FOMC — Decisão',        sub:'Fed Funds rate · dot plot atualizado'},
  {d:'14', m:'JUN', name:'BoJ — Decisão',         sub:'Possível alta · normalização YCC'},
];

// ── MERCADO ───────────────────────────────────────────────────
const MARKET_DATA = [
  {ticker:'DX=F',  name:'DXY — Índice do Dólar',     val:'104.2', chg:'-0.3%', dir:'dn', src:'Yahoo Finance'},
  {ticker:'GC=F',  name:'Ouro (XAU/USD)',              val:'$3,241',chg:'+0.8%', dir:'up', src:'Yahoo Finance'},
  {ticker:'^VIX',  name:'VIX — Volatilidade S&P 500', val:'18.4',  chg:'-1.2',  dir:'dn', src:'CBOE / Yahoo'},
  {ticker:'^TNX',  name:'Treasury 10Y Yield',          val:'4.47%', chg:'+4bps', dir:'dn', src:'US Treasury'},
  {ticker:'^GSPC', name:'S&P 500',                     val:'5,310', chg:'+0.4%', dir:'up', src:'Yahoo Finance'},
  {ticker:'CL=F',  name:'Petróleo (WTI)',               val:'$78.4', chg:'-0.6%', dir:'dn', src:'Yahoo Finance'},
  {ticker:'BTC-USD',name:'Bitcoin (USD)',               val:'$67,200',chg:'+2.1%',dir:'up', src:'Yahoo Finance'},
  {ticker:'EURUSD=X',name:'EUR/USD',                   val:'1.0842',chg:'+0.2%', dir:'up', src:'Yahoo Finance'},
];

// ── TAXAS OFICIAIS ────────────────────────────────────────────
const OFFICIAL_RATES = [
  {flag:'🇺🇸', name:'Fed Funds (EUA)',  src:'FRED: FEDFUNDS', val:'5.25–5.50%', dir:'fl'},
  {flag:'🇪🇺', name:'Taxa BCE',         src:'ECB SDW',         val:'3.75%',      dir:'dn'},
  {flag:'🇯🇵', name:'BoJ Policy Rate',  src:'BoJ',             val:'+0.10%',     dir:'up'},
  {flag:'🇬🇧', name:'Bank Rate (BoE)',  src:'BoE Data',        val:'5.25%',      dir:'fl'},
  {flag:'🇨🇭', name:'SNB Policy Rate',  src:'SNB',             val:'1.50%',      dir:'dn'},
  {flag:'🇦🇺', name:'RBA Cash Rate',    src:'RBA',             val:'4.35%',      dir:'fl'},
];

const MARKET_RATES = [
  {flag:'📊', name:'SOFR (overnight)',    src:'FRED: SOFR',       val:'5.31%', dir:'fl'},
  {flag:'📊', name:'EFFR (Fed Funds ef.)',src:'FRED: EFFR',       val:'5.33%', dir:'fl'},
  {flag:'📊', name:'NFCI (Cond. Financ)',src:'FRED: NFCI',       val:'-0.14', dir:'up'},
  {flag:'📊', name:'Spread HY EUA',       src:'FRED: BAMLH0A0HYM2',val:'3.42%',dir:'fl'},
  {flag:'📊', name:'Spread IG EUA',       src:'FRED: BAMLC0A0CM', val:'1.08%', dir:'fl'},
  {flag:'📊', name:'Reverse Repo (RRP)',  src:'FRED: RRPONTSYD',  val:'$84B',  dir:'dn'},
];

// ── BIS DATA ──────────────────────────────────────────────────
const BIS_DATA = [
  {currency:'USD', val:'$9.0T', chg:'+7% a/a', dir:'up', note:'Crédito em USD fora dos EUA · Q3 2025'},
  {currency:'EUR', val:'€3.8T', chg:'+11% a/a',dir:'up', note:'Crédito em EUR fora da Eurozona · Q3 2025'},
  {currency:'JPY', val:'¥52T',  chg:'-4% a/a', dir:'dn', note:'Crédito em JPY fora do Japão · Q3 2025'},
];

const BIS_CREDIT_DATA = [
  {region:'América do Norte', usd:'$4.2T', eur:'$0.8T', jpy:'$0.3T', total:'$5.3T', chg:'+6%'},
  {region:'Europa',           usd:'$2.1T', eur:'$2.4T', jpy:'$0.2T', total:'$4.7T', chg:'+9%'},
  {region:'Ásia-Pacífico',    usd:'$1.8T', eur:'$0.4T', jpy:'$0.5T', total:'$2.7T', chg:'+8%'},
  {region:'América Latina',   usd:'$0.6T', eur:'$0.1T', jpy:'$0.1T', total:'$0.8T', chg:'+4%'},
  {region:'Oriente Médio/AF', usd:'$0.3T', eur:'$0.1T', jpy:'$0.0T', total:'$0.4T', chg:'+3%'},
];

// ── FED DECOMP ────────────────────────────────────────────────
const FED_DECOMP = [
  {label:'Balanço Total', val:'$7.23T', sub:'FRED: WALCL', color:'#3b82f6'},
  {label:'−  TGA', val:'$0.73T', sub:'FRED: WDTGAL', color:'#ef4444', op:true},
  {label:'−  RRP', val:'$0.08T', sub:'FRED: RRPONTSYD', color:'#ef4444', op:true},
  {label:'−  Outros', val:'$0.32T', sub:'Outros passivos', color:'#f59e0b', op:true},
  {label:'=  Net Liquidity', val:'$6.10T', sub:'Proxy de liquidez efetiva', color:'#22c55e'},
];

// ── FONTES ────────────────────────────────────────────────────
const SOURCES_DATA = [
  'FRED (St. Louis Fed)','ECB SDW','BIS Data Portal',
  'PBoC Statistics','BoJ stat.boj.or.jp',
  'US Treasury FiscalData','Yahoo Finance (yfinance)','IMF WEO'
];

const SOURCES_DETAIL = [
  {
    name:'FRED — St. Louis Fed', url:'fred.stlouisfed.org',
    limit:'120 req/min · histórico completo · gratuito',
    desc:'Principal fonte para dados dos EUA. API key gratuita necessária.',
    series:['WALCL (balanço Fed)','WM2NS (M2 EUA)','RRPONTSYD (RRP)','WDTGAL (TGA)','BAMLH0A0HYM2 (HY spread)','NFCI','T10Y2Y']
  },
  {
    name:'ECB Statistical Data Warehouse', url:'data.ecb.europa.eu',
    limit:'Sem limite documentado · REST público · sem cadastro',
    desc:'API REST completa do Banco Central Europeu. Dados de M3, balanço BCE, taxas.',
    series:['BSI.M.U2.Y.V.M30.X.1 (M3)','ILM.M.U2 (balanço)','FM.M.U2 (taxas)']
  },
  {
    name:'Yahoo Finance (yfinance)', url:'pypi.org/project/yfinance',
    limit:'~2.000 req/hora · sem API key · biblioteca Python',
    desc:'Acesso a preços de ativos: DXY, ouro, índices, FX, treasuries, crypto.',
    series:['DX=F (DXY)','GC=F (Ouro)','CL=F (WTI)','^VIX','^TNX (10Y)','^GSPC (S&P)','BTC-USD']
  },
  {
    name:'BIS Data Portal', url:'data.bis.org',
    limit:'Download CSV/SDMX · sem API formal · público',
    desc:'Indicadores de liquidez global (GLI), crédito transfronteiriço, estatísticas bancárias.',
    series:['GLI (Global Liquidity Indicators)','CBS (banking stats)','LBS (locational stats)']
  },
  {
    name:'US Treasury FiscalData', url:'fiscaldata.treasury.gov',
    limit:'Sem limite documentado · API JSON · sem cadastro',
    desc:'Yields dos Treasuries (curva completa), TGA, dívida pública.',
    series:['Daily Treasury Yield Curve','TGA balance','Debt to Penny']
  },
  {
    name:'IMF World Economic Outlook', url:'imf.org/en/Publications/WEO',
    limit:'Download CSV anual · Abril e Outubro',
    desc:'Dados de PIB nominal para ponderação do M2 global e pesos de países.',
    series:['NGDPD (GDP nominal USD)','PCG (inflação)','BCA (conta corrente)']
  },
];

// ── SÉRIES HISTÓRICAS SIMULADAS ───────────────────────────────
function genSeries(base, trend, n, noise=0.02){
  const arr=[];
  let v=base*(1 - trend*(n/12));
  for(let i=0;i<n;i++){
    v += v * (trend/12) + v * noise * (Math.random()-0.5);
    arr.push(parseFloat(v.toFixed(4)));
  }
  return arr;
}

const GLI_HISTORY = genSeries(28.4, -0.02, 52);

const GLI_STACKED_HISTORY = BS_DATA.map(bc =>
  genSeries(bc.val, bc.dir==='up'?0.04:bc.dir==='dn'?-0.06:0.01, 52)
);

const M2_HISTORY_MULTI = M2_DATA.map(m =>
  genSeries(m.val, parseFloat(m.chg)/100, 24)
);

// helper exposto globalmente para páginas usarem
function genSpark(base, annualTrend, n, invert=false, noise=0.03){
  return genSeries(base, invert ? -annualTrend : annualTrend, n, noise);
}
