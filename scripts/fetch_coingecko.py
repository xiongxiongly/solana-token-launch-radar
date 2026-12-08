#!/usr/bin/env python3
"""Fetch live CoinGecko data for the Solana Token Launch Radar.

Requires COINGECKO_API_KEY in the environment (never commit a real key).
Optional COINGECKO_API_PLAN: "pro" (default, Analyst/Pro keys, pro-api host)
or "demo" (free demo keys, api.coingecko.com host).

What it pulls (CoinGecko API, Solana-focused):
  - /coins/categories                     market-cap by category (rotation)
  - /coins/markets?category=solana-ecosystem   Solana ecosystem coins
  - /onchain/networks/solana/trending_pools    trending Solana DEX pools
  - /search/trending                      trending search coins

Output: data/coingecko_snapshot.json with mode="live", fetched_at (UTC),
per-endpoint provenance, then rebuilds data/data.js via build_snapshot
logic so the static UI shows live numbers with attribution.

Usage:
  COINGECKO_API_KEY=... python3 scripts/fetch_coingecko.py
  COINGECKO_API_KEY=... COINGECKO_API_PLAN=demo python3 scripts/fetch_coingecko.py
"""
import json
import os
import sys
import urllib.request
import urllib.error
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT = ROOT / "data" / "coingecko_snapshot.json"


def fetch(base, path, headers):
    req = urllib.request.Request(base + path, headers=headers)
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode())


def main():
    key = os.environ.get("COINGECKO_API_KEY", "").strip()
    if not key:
        print("COINGECKO_API_KEY is not set. Keeping the dated snapshot in "
              "data/coingecko_snapshot.json (mode=snapshot).", file=sys.stderr)
        return 1
    plan = os.environ.get("COINGECKO_API_PLAN", "pro").lower()
    if plan == "demo":
        base = "https://api.coingecko.com/api/v3"
        headers = {"x-cg-demo-api-key": key, "accept": "application/json"}
    else:
        base = "https://pro-api.coingecko.com/api/v3"
        headers = {"x-cg-pro-api-key": key, "accept": "application/json"}

    endpoints = {
        "categories": "/coins/categories",
        "solana_ecosystem_markets": "/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=50&page=1&price_change_percentage=24h,7d",
        "solana_trending_pools": "/onchain/networks/solana/trending_pools",
        "search_trending": "/search/trending",
    }
    results, errors = {}, {}
    for name, path in endpoints.items():
        try:
            results[name] = fetch(base, path, headers)
            print(f"ok  {name}")
        except urllib.error.HTTPError as e:
            errors[name] = f"HTTP {e.code}"
            print(f"ERR {name}: HTTP {e.code}", file=sys.stderr)
        except Exception as e:  # network etc: record, keep going
            errors[name] = str(e)
            print(f"ERR {name}: {e}", file=sys.stderr)

    if not results:
        print("All CoinGecko requests failed; snapshot left unchanged.", file=sys.stderr)
        return 1

    # Start from the locally computed snapshot so radar aggregates remain,
    # then overlay live CoinGecko payloads and flip the mode badge.
    snapshot = json.loads(SNAPSHOT.read_text()) if SNAPSHOT.exists() else {}
    snapshot["_meta"] = {
        "mode": "live",
        "fetched_at_utc": datetime.now(timezone.utc).isoformat(),
        "source": "CoinGecko API (live fetch via scripts/fetch_coingecko.py); "
                  "radar protocol aggregates from the Token Radar board "
                  "(DefiLlama snapshot 2026-12-08).",
        "endpoints": {k: base + v for k, v in endpoints.items() if k in results},
        "errors": errors,
        "attribution": "Market data: CoinGecko API. Protocol TVL data: DefiLlama (snapshot).",
    }
    snapshot["coingecko"] = results
    SNAPSHOT.write_text(json.dumps(snapshot, indent=2, ensure_ascii=False))

    # Refresh the browser bundle without recomputing aggregates from scratch.
    board = json.loads((ROOT / "data" / "board.json").read_text())
    (ROOT / "data" / "data.js").write_text(
        "window.RADAR_DATA = " + json.dumps({"board": board, "snapshot": snapshot}, ensure_ascii=False) + ";\n"
    )
    print(f"live snapshot written: {SNAPSHOT} ({len(results)}/{len(endpoints)} endpoints ok)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
