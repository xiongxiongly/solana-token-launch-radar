#!/usr/bin/env python3
"""Build the offline snapshot + browser data bundle from data/board.json.

The snapshot is derived ONLY from the Token Radar board (DefiLlama snapshot
crawled 2026-12-08, see README "Data provenance"). It never invents numbers:
every aggregate below is a sum / TVL-weighted mean of board rows. When a
CoinGecko API key is available, scripts/fetch_coingecko.py replaces
data/coingecko_snapshot.json with live CoinGecko data instead.

Outputs:
  data/coingecko_snapshot.json  aggregates + provenance metadata
  data/data.js                  window.RADAR_DATA bundle so index.html also
                                works from file:// without a server
"""
import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BOARD = ROOT / "data" / "board.json"
SNAPSHOT = ROOT / "data" / "coingecko_snapshot.json"
DATA_JS = ROOT / "data" / "data.js"

SNAPSHOT_AS_OF = "2026-12-08"
SNAPSHOT_SOURCE = (
    "Token Radar board built from the DefiLlama free-API snapshot crawled "
    "2026-12-08 04:59 UTC (121 verified pre-token protocols, board of 210 "
    "rows). Aggregates computed locally; run scripts/fetch_coingecko.py "
    "with COINGECKO_API_KEY to replace this file with live CoinGecko data."
)

# Radar categories -> reader-facing Solana narratives (display grouping only).
NARRATIVES = {
    "Liquid Staking": "Staking & LST",
    "Staking Pool": "Staking & LST",
    "RWA": "RWA",
    "Dexs": "Trading & DEX",
    "Derivatives": "Perps & Derivatives",
    "Basis Trading": "Perps & Derivatives",
    "Lending": "Credit & Lending",
    "CDP": "Credit & Lending",
    "Risk Curators": "Yield & Vaults",
    "Onchain Capital Allocator": "Yield & Vaults",
    "Yield": "Yield & Vaults",
    "Yield Aggregator": "Yield & Vaults",
    "Bridge": "Infrastructure",
    "Canonical Bridge": "Infrastructure",
    "Dual-Token Stablecoin": "Stablecoins",
}


def agg(rows):
    tvl = sum(r.get("tvl_usd") or 0 for r in rows)
    implied = sum(r.get("implied_value_usd") or 0 for r in rows)
    weighted_7d = None
    if tvl > 0:
        weighted_7d = round(
            sum((r.get("tvl_usd") or 0) * (r.get("change_7d") or 0) for r in rows) / tvl, 2
        )
    return {
        "protocols": len(rows),
        "tvl_usd": tvl,
        "implied_value_usd": implied,
        "tvl_weighted_change_7d_pct": weighted_7d,
    }


def main():
    board = json.loads(BOARD.read_text())
    rows = board["rows"]
    solana = [r for r in rows if "Solana" in (r.get("chains") or [])]

    by_narrative = defaultdict(list)
    for r in solana:
        by_narrative[NARRATIVES.get(r["category"], r["category"])].append(r)

    narratives = []
    total_sol_tvl = sum(r.get("tvl_usd") or 0 for r in solana) or 1
    for name, group in by_narrative.items():
        a = agg(group)
        a["name"] = name
        a["tvl_share_pct"] = round(100 * a["tvl_usd"] / total_sol_tvl, 2)
        a["top_protocols"] = [
            {"name": r["name"], "slug": r["slug"], "tvl_usd": r.get("tvl_usd"),
             "change_7d": r.get("change_7d"), "implied_value_usd": r.get("implied_value_usd")}
            for r in sorted(group, key=lambda x: -(x.get("implied_value_usd") or 0))[:3]
        ]
        narratives.append(a)
    narratives.sort(key=lambda x: -x["tvl_usd"])

    gainers = sorted(solana, key=lambda r: -(r.get("change_7d") or 0))[:5]
    losers = sorted(solana, key=lambda r: (r.get("change_7d") or 0))[:5]

    def slim(r):
        return {"name": r["name"], "slug": r["slug"], "category": r["category"],
                "tvl_usd": r.get("tvl_usd"), "change_7d": r.get("change_7d"),
                "implied_value_usd": r.get("implied_value_usd"), "rank": r.get("rank")}

    snapshot = {
        "_meta": {
            "mode": "snapshot",
            "as_of": SNAPSHOT_AS_OF,
            "source": SNAPSHOT_SOURCE,
            "live_replacement": "scripts/fetch_coingecko.py (requires COINGECKO_API_KEY)",
            "attribution": "Protocol TVL data: DefiLlama (snapshot). Live mode market data: CoinGecko API.",
        },
        "solana_overview": agg(solana),
        "all_chains_overview": agg(rows),
        "narratives": narratives,
        "solana_top_implied": [slim(r) for r in sorted(solana, key=lambda x: -(x.get("implied_value_usd") or 0))[:10]],
        "solana_gainers_7d": [slim(r) for r in gainers],
        "solana_losers_7d": [slim(r) for r in losers],
        "coingecko": None,
    }
    SNAPSHOT.write_text(json.dumps(snapshot, indent=2, ensure_ascii=False))
    DATA_JS.write_text(
        "window.RADAR_DATA = " + json.dumps({"board": board, "snapshot": snapshot}, ensure_ascii=False) + ";\n"
    )
    print(f"snapshot: {len(solana)} Solana rows, {len(narratives)} narratives -> {SNAPSHOT.name}, {DATA_JS.name}")


if __name__ == "__main__":
    main()
