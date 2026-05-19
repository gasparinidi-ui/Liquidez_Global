# Global Liquidity Monitor

Protótipo estático para acompanhar liquidez global, US Net Liquidity, Global M2, balanços de bancos centrais e ativos sensíveis.

## Arquivos principais

- `index.html` — página principal do dashboard.
- `styles.css` — layout visual.
- `app.js` — carregamento de dados, abas e gráficos.
- `data/liquidity_latest.json` — dados atuais exibidos nos cards e tabelas.
- `data/liquidity_history.json` — dados históricos usados nos gráficos.
- `data/sources.json` — tabela de fontes gratuitas.
- `scripts/fetch_liquidity.py` — script-base para atualização diária.

## Como visualizar localmente

Abra a pasta no terminal e rode:

```bash
python -m http.server 8000
```

Depois acesse:

```text
http://localhost:8000
```

Evite abrir `index.html` diretamente pelo navegador, porque alguns navegadores bloqueiam o carregamento dos arquivos JSON via `file://`.

## Deploy no Surge

Dentro da pasta do projeto:

```bash
surge .
```

## Deploy na Vercel

Suba a pasta para um repositório GitHub e conecte o repositório na Vercel como site estático. Não é necessário build.

## Atualização diária automática

O script `scripts/fetch_liquidity.py` já traz uma base para buscar séries do FRED via CSV público e atualizar os JSONs.

Para rodar manualmente:

```bash
python scripts/fetch_liquidity.py
```

Para automatizar diariamente, use:

- GitHub Actions;
- Agendador de Tarefas do Windows;
- cron em servidor Linux;
- Vercel Cron, se depois for transformado em app com API própria.

## Próximas integrações recomendadas

1. ECB Data Portal para balanço ECB e agregados monetários.
2. BoJ Time-Series Data Search para balanço BoJ e monetary base.
3. Bank of England weekly report.
4. SNB Data Portal.
5. Frankfurter para FX diário.
6. CoinGecko ou Binance público para BTC.
7. Stooq/FRED para DXY, S&P 500, Nasdaq, Gold e yields.

## Observação

Os JSONs incluídos no pacote possuem dados simulados de layout. Substitua por dados reais usando o script de atualização.
