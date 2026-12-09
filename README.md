# Solana Token Launch Radar

Track Solana protocols that have **not launched a token yet**, see which narratives are gaining share, generate a daily market brief, and watch any public wallet read-only.

Built for the **Superteam × CoinGecko "Long Tail" Hackathon** (Analytics, Data & Media track). Live demo: https://xiongxiongly.github.io/solana-token-launch-radar/ · Demo video: https://youtu.be/IdhRJs2OptY

## What it does

1. **Pre-token radar board** — 210 protocols without a token (38 live on Solana), ranked by *implied launch value* = TVL × category multiple × growth × maturity. Filter by chain/category, search, and open any protocol for a step-by-step eligibility ("farm") plan with costs, time, and risks.
2. **Narrative rotation** — Solana pre-token TVL grouped into narratives (Staking & LST, RWA, Trading & DEX, Perps, Credit, Yield & Vaults, Infrastructure, Stablecoins) with TVL share and TVL-weighted 7-day change, plus 7d gainers/losers.
3. **Daily brief generator** — one click produces a shareable English market brief computed from the same dataset shown on the page (top implied value, narrative leader, fastest mover). Copy and post it anywhere.
4. **Wallet watch (read-only)** — paste any **public** Solana address; the app queries the public Solana JSON-RPC for SOL balance, SPL holdings, and recent activity, then matches the wallet profile to pre-token radar protocols with concrete next steps. It never signs, never trades, and never asks for a private key.

## How CoinGecko API is used

CoinGecko is the live market-data layer:

- `scripts/fetch_coingecko.py` calls the CoinGecko API with `COINGECKO_API_KEY` from the environment:
  - `/coins/categories` — market cap by category (narrative rotation inputs)
  - `/coins/markets?category=solana-ecosystem` — Solana ecosystem coins with 24h/7d change
  - `/onchain/networks/solana/trending_pools` — trending Solana DEX pools
  - `/search/trending` — trending search coins
- The fetch writes `data/coingecko_snapshot.json` with `mode: "live"`, a UTC `fetched_at` timestamp, and per-endpoint provenance, then rebuilds `data/data.js`. The UI badge switches from SNAPSHOT to LIVE and attributes market data to CoinGecko.
- **No key yet?** The repo ships a dated snapshot (`mode: "snapshot"`, as of 2026-12-08) computed locally from the radar board — aggregates only, no invented numbers — so judges can run everything offline. Hackathon Analyst keys (free until 2026-12-31) work with `COINGECKO_API_PLAN=pro`; free demo keys work with `COINGECKO_API_PLAN=demo`.
- CoinGecko data is attributed in the page footer and in generated briefs, per the CoinGecko attribution guide. API keys are never committed (see `.gitignore` / `.env.example`).

## How Solana is used

- **Solana onchain data (read-only):** the Wallet Watch queries Solana mainnet via the public JSON-RPC endpoint `https://api.mainnet-beta.solana.com` — `getBalance`, `getTokenAccountsByOwner` (SPL Token program), and `getSignaturesForAddress`. A CLI twin lives in `scripts/solana_wallet.py` and accepts `SOLANA_RPC_URL` for a private endpoint.
- **Solana-native product logic:** the board's default view is the 38 radar protocols live on Solana; narrative rotation, gainers/losers, and brief generation are computed over that Solana set; wallet profiles (holds SOL / holds SPL tokens / recently active) map to specific Solana pre-token protocols and their eligibility plans.
- **Safety:** public addresses only. No signing, no transactions, no custody, no private-key handling anywhere in the codebase.

## What was built during the hackathon (from 2026-12-01)

The underlying Token Radar research board (121 verified pre-token protocols from a DefiLlama snapshot, 210-row board with implied-value model and eligibility plans) was built on **2026-12-08**, inside the hackathon window. This Long Tail edition adds, on top of that board:

- the CoinGecko integration layer (`scripts/fetch_coingecko.py`, live/snapshot modes with provenance),
- narrative rotation analytics for the Solana set,
- the daily brief generator,
- the read-only Solana wallet watch with radar matching,
- this submission packaging (README, demo script, screenshots).

## Run it

Static site — no build step, no dependencies:

```bash
# Option A: open the file directly (data bundle is embedded)
open index.html

# Option B: serve it (recommended)
python3 -m http.server 8000
# then visit http://localhost:8000
```

Refresh data:

```bash
# Rebuild the offline snapshot + browser bundle from data/board.json
python3 scripts/build_snapshot.py

# Live CoinGecko data (key stays in your environment, never in the repo)
export COINGECKO_API_KEY="your-key"
export COINGECKO_API_PLAN="pro"   # or "demo" for free demo keys
python3 scripts/fetch_coingecko.py

# Read-only wallet check from the CLI
python3 scripts/solana_wallet.py <PUBLIC_ADDRESS>
```

## Data provenance & methodology

- **Protocol universe:** DefiLlama free API snapshot crawled 2026-12-08 04:59 UTC; protocols with no token (`symbol: "-"`, no `gecko_id`, no market cap), excluding wrapped/staked products of traded tokens and tokenized parents' children. 121 candidates passed manual verification (3 false positives removed: Extended, FstSwap, Popdex/Morph — all had in fact launched tokens).
- **Implied launch value:** TVL × category median mcap/TVL multiple × growth multiplier (7d TVL change) × maturity multiplier (age). It is a ranking heuristic, not a valuation opinion.
- **TVL caveat:** TVL figures are each protocol's all-chain TVL; the Solana set is "protocols live on Solana," not Solana-only TVL. The UI states this wherever aggregates appear.
- **Live mode:** CoinGecko market data replaces snapshot market inputs; the snapshot file records which mode produced the numbers on screen.

## Repository layout

```
index.html                  app shell (English UI)
app.js / app.css            board, rotation, brief generator, wallet watch
data/board.json             210-row radar board (snapshot data)
data/coingecko_snapshot.json  aggregates + provenance (snapshot or live)
data/data.js                generated browser bundle (file:// support)
scripts/build_snapshot.py   board -> snapshot aggregates + bundle
scripts/fetch_coingecko.py  live CoinGecko fetch (env key only)
scripts/solana_wallet.py    read-only wallet CLI
screenshots/                submission screenshots
DEMO_SCRIPT.md              3-minute demo video script + shot list
SUBMISSION.md               Superteam Earn submission draft
```

## Screenshots

![Radar board](screenshots/1-board.png)
![Narrative rotation and brief](screenshots/2-rotation-brief.png)
![Wallet watch](screenshots/3-wallet.png)
![Protocol detail](screenshots/4-detail.png)

## Disclaimer

Research tool, not financial advice. Every eligibility plan puts real capital at risk; points may never convert to a token. Verify regional access and terms on each protocol's own site before depositing.
