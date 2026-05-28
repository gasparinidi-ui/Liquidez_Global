# Global Liquidity Monitor

Site estático de acompanhamento de liquidez global com atualização diária automática via GitHub Actions.

## Estrutura

```
liquidity-dashboard/
├── index.html                  # Dashboard principal
├── global.html                 # Totalizadores GLI + M2 + BIS
├── balancesheets.html          # Balanços dos 7 BCs
├── monetary.html               # M2 Global G4
├── regimes.html                # Regimes de política
├── credit.html                 # Spreads e condições financeiras
├── rates.html                  # Yield curve, SOFR, RRP, TGA
├── market.html                 # DXY, Ouro, VIX, Treasuries
├── signals.html                # Sinais macro
├── sources.html                # Fontes e código de coleta
├── assets/
│   ├── style.css               # Tema escuro
│   ├── data.js                 # Dados simulados (fallback)
│   ├── data_live.json          # ← Gerado automaticamente pelo Actions
│   ├── data_loader.js          # Carrega data_live.json no browser
│   ├── components.js           # Funções de render
│   └── charts.js               # Gráficos (Chart.js 4)
├── scripts/
│   ├── data_collector.py       # Script de coleta
│   └── requirements.txt
└── .github/workflows/
    └── update-data.yml         # Agendamento diário
```

## Como funciona

```
GitHub Actions (todo dia 08:00 BRT)
  → data_collector.py
    → FRED API      (Fed, M2 EUA, spreads, taxas)
    → ECB SDW       (M3 Eurozona, taxa BCE)
    → Yahoo Finance (DXY, Ouro, VIX, FX, etc.)
    → US Treasury   (Yield curve)
  → salva assets/data_live.json
  → git commit + push
  → Vercel detecta o push e republica o site (~30s)
```

---

## Setup — Passo a Passo

### 1. Obter API key do FRED (gratuito)

1. Acesse https://fred.stlouisfed.org/docs/api/api_key.html
2. Crie conta gratuita
3. Solicite API key (aprovação instantânea)
4. Guarde a key: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

### 2. Criar repositório no GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/liquidity-dashboard.git
git push -u origin main
```

### 3. Adicionar secret no GitHub

1. No repositório → **Settings** → **Secrets and variables** → **Actions**
2. Clique **New repository secret**
3. Name: `FRED_API_KEY`
4. Value: sua API key do FRED
5. Clique **Add secret**

### 4. Criar data_live.json inicial

```bash
# Instalar dependências localmente
pip install requests yfinance pandas

# Rodar coleta uma vez para criar o arquivo
FRED_API_KEY=sua_key_aqui python scripts/data_collector.py

# Commit do arquivo gerado
git add assets/data_live.json
git commit -m "data: initial"
git push
```

### 5. Publicar no Vercel

1. Acesse https://vercel.com e faça login com GitHub
2. Clique **Add New Project**
3. Importe o repositório `liquidity-dashboard`
4. Configurações:
   - **Framework Preset**: Other
   - **Root Directory**: `./` (deixar padrão)
   - **Build Command**: (deixar vazio)
   - **Output Directory**: `./` (deixar padrão)
5. Clique **Deploy**

O site estará em: `https://liquidity-dashboard-xxx.vercel.app`

### 6. Testar o GitHub Actions

1. No repositório → aba **Actions**
2. Clique no workflow **Update Liquidity Data**
3. Clique **Run workflow** → **Run workflow**
4. Aguarde ~2 minutos
5. Verifique se `assets/data_live.json` foi atualizado no repositório

---

## Agendamento

O workflow roda automaticamente todo dia às **08:00 BRT** (11:00 UTC).
Para alterar, edite o cron em `.github/workflows/update-data.yml`:

```yaml
- cron: '0 11 * * *'   # 08:00 BRT
# - cron: '0 14 * * *' # 11:00 BRT
# - cron: '0 20 * * *' # 17:00 BRT
```

---

## Fontes de dados

| Fonte | Dados | API Key | Frequência |
|---|---|---|---|
| FRED (St. Louis Fed) | Balanço Fed, M2 EUA, RRP, TGA, spreads, NFCI | Gratuita | Semanal/Mensal |
| ECB SDW | M3 Eurozona, taxa BCE | Não precisa | Mensal |
| Yahoo Finance (yfinance) | DXY, Ouro, VIX, FX, Treasuries, BTC | Não precisa | Diário |
| US Treasury FiscalData | Yield curve | Não precisa | Diário |

---

## Notas

- **China M2 e Japão M2**: dados públicos sem API REST gratuita fácil. Os valores são fixos no código e atualizados pela variação de câmbio. Para dados reais, adicionar scraper do PBoC (http://www.pbc.gov.cn) e BoJ (https://www.stat-boj.or.jp).
- **Balanços BCE/BoJ/PBoC**: valores de referência ajustados pelo câmbio. Para balanços exatos, adicionar séries do ECB SDW e BoJ stat.
- O site funciona mesmo sem `data_live.json` — usa os valores simulados de `data.js` como fallback.
