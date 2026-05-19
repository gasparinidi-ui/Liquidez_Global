#!/usr/bin/env python3
"""
Script-base para atualização diária do Global Liquidity Monitor.

Objetivo:
- Buscar séries públicas gratuitas quando possível.
- Gerar/atualizar arquivos JSON em ../data/.
- Rodar diariamente via GitHub Actions, Windows Task Scheduler ou cron.

Observação:
- Este script inclui uma base funcional para FRED via CSV público sem API key.
- Algumas fontes internacionais exigem mapeamento fino de séries/endpoints; por isso,
  este arquivo mantém estrutura pronta para expansão gradual.
"""

from __future__ import annotations

import csv
import json
import math
import sys
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.request import urlopen, Request

BASE_DIR = Path(__file__).resolve().parents[1]
DATA_DIR = BASE_DIR / "data"

FRED_CSV = "https://fred.stlouisfed.org/graph/fredgraph.csv?id={series_id}"

# Séries FRED iniciais. Ajuste/adiciona conforme necessário.
FRED_SERIES = {
    "fed_assets": "WALCL",       # Assets: Total Assets: Total Assets (Less Eliminations from Consolidation): Wednesday Level
    "reverse_repo": "RRPONTSYD", # Overnight Reverse Repurchase Agreements: Treasury Securities Sold by the Federal Reserve
    "tga": "WDTGAL",             # Deposits: Treasury General Account: Week Average
    "m2_us": "M2SL",             # M2
    "us_10y": "DGS10",           # 10-Year Treasury Constant Maturity Rate
}


def http_get_text(url: str, timeout: int = 30) -> str:
    req = Request(url, headers={"User-Agent": "GlobalLiquidityMonitor/1.0"})
    with urlopen(req, timeout=timeout) as response:
        return response.read().decode("utf-8")


def fetch_fred_series(series_id: str, limit: int = 180) -> list[dict[str, Any]]:
    """Fetch a FRED series using the public CSV graph endpoint."""
    text = http_get_text(FRED_CSV.format(series_id=series_id))
    rows = list(csv.DictReader(text.splitlines()))
    out = []
    value_key = series_id
    for row in rows[-limit:]:
        raw = row.get(value_key, ".")
        if raw in (None, "", "."):
            continue
        try:
            value = float(raw)
        except ValueError:
            continue
        out.append({"date": row["observation_date"], "value": value})
    return out


def latest(series: list[dict[str, Any]]) -> dict[str, Any] | None:
    return series[-1] if series else None


def pct_change(current: float, previous: float) -> float | None:
    if previous == 0 or math.isnan(previous):
        return None
    return (current / previous - 1) * 100


def fmt_usd_trillion(value_billions: float) -> str:
    # FRED WALCL/WDTGAL/RRPONTSYD são comumente publicados em milhões de USD.
    trillions = value_billions / 1_000_000
    return f"US$ {trillions:.2f} tri"


def fmt_usd_billion(value_millions: float) -> str:
    billions = value_millions / 1_000
    return f"US$ {billions:.0f} bi"


def fmt_pct(value: float | None) -> str:
    if value is None:
        return "N/D"
    sign = "+" if value >= 0 else ""
    return f"{sign}{value:.1f}%"


def build_latest_from_fred() -> dict[str, Any]:
    fetched = {name: fetch_fred_series(series_id) for name, series_id in FRED_SERIES.items()}

    fed = latest(fetched["fed_assets"])
    rrp = latest(fetched["reverse_repo"])
    tga = latest(fetched["tga"])

    if not all([fed, rrp, tga]):
        raise RuntimeError("Não foi possível obter Fed Assets, RRP e TGA para calcular US Net Liquidity.")

    fed_v = float(fed["value"])
    rrp_v = float(rrp["value"])
    tga_v = float(tga["value"])
    net_v = fed_v - rrp_v - tga_v

    # Histórico curto para gráfico US Net Liquidity, alinhando por posição final.
    min_len = min(len(fetched["fed_assets"]), len(fetched["reverse_repo"]), len(fetched["tga"]), 60)
    net_history = []
    for i in range(-min_len, 0):
        f = fetched["fed_assets"][i]
        r = fetched["reverse_repo"][i]
        t = fetched["tga"][i]
        net_history.append({
            "date": f["date"],
            "fed": round(float(f["value"]) / 1_000, 2),
            "rrp": round(float(r["value"]) / 1_000, 2),
            "tga": round(float(t["value"]) / 1_000, 2),
            "net": round((float(f["value"]) - float(r["value"]) - float(t["value"])) / 1_000, 2),
        })

    prev_net = net_history[-5]["net"] if len(net_history) >= 5 else None
    current_net = net_history[-1]["net"] if net_history else None
    net_change = pct_change(current_net, prev_net) if prev_net and current_net else None

    now = datetime.now().strftime("%d/%m/%Y %H:%M")

    latest_json = {
        "last_update": now,
        "timezone": "America/Campo_Grande",
        "regime": "Atualizado com dados FRED",
        "readings": {
            "liquidity": "US Net Liquidity atualizada com base em Fed Assets, TGA e Reverse Repo.",
            "risk": "Leitura de risco depende da combinação posterior com DXY, juros, BTC e índices.",
            "alert": "Algumas séries são semanais; quando não houver observação nova, o valor anterior permanece."
        },
        "summary": {
            "global_index": "N/D",
            "global_30d": "N/D",
            "global_90d": "N/D",
            "us_net_liquidity": fmt_usd_trillion(net_v),
            "us_net_change": fmt_pct(net_change),
            "btc_price": "N/D",
            "btc_change": "N/D",
            "fed_assets": fmt_usd_trillion(fed_v),
            "tga": fmt_usd_billion(tga_v),
            "reverse_repo": fmt_usd_billion(rrp_v),
            "cb_total": "N/D",
            "cb_reading": "Aguardando integração completa de ECB, BoJ, BoE, SNB e PBoC."
        },
        "indicators": [
            { "name": "US Net Liquidity", "value": fmt_usd_trillion(net_v), "change": fmt_pct(net_change), "trend": "up" if (net_change or 0) >= 0 else "down", "group": "EUA" },
            { "name": "Fed Balance Sheet", "value": fmt_usd_trillion(fed_v), "change": "N/D", "trend": "neutral", "group": "EUA" },
            { "name": "Treasury General Account", "value": fmt_usd_billion(tga_v), "change": "N/D", "trend": "neutral", "group": "EUA" },
            { "name": "Reverse Repo", "value": fmt_usd_billion(rrp_v), "change": "N/D", "trend": "neutral", "group": "EUA" },
            { "name": "M2 EUA", "value": "N/D", "change": "N/D", "trend": "neutral", "group": "M2 Global" }
        ],
        "central_banks": [
            { "bank": "Federal Reserve", "currency": "USD", "local_value": fmt_usd_trillion(fed_v), "usd_value": fmt_usd_trillion(fed_v), "frequency": "Semanal", "reading": "Atualizado via FRED" }
        ]
    }

    history_json = {
        "liquidity_series": [
            {"date": item["date"], "global": None, "us": item["net"], "m2": None, "btc": None}
            for item in net_history[-24:]
        ],
        "net_liquidity_parts": net_history[-24:],
        "central_bank_series": [
            {"bank": "Fed", "usd": round(fed_v / 1_000_000, 2)}
        ],
        "m2_series": []
    }

    return {"latest": latest_json, "history": history_json}


def main() -> int:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    try:
        result = build_latest_from_fred()
        (DATA_DIR / "liquidity_latest.json").write_text(json.dumps(result["latest"], ensure_ascii=False, indent=2), encoding="utf-8")
        (DATA_DIR / "liquidity_history.json").write_text(json.dumps(result["history"], ensure_ascii=False, indent=2), encoding="utf-8")
        print("Dados atualizados com sucesso.")
        return 0
    except Exception as exc:
        print(f"Erro ao atualizar dados: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
