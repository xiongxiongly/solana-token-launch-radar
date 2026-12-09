# Superteam Earn submission draft — Long Tail (Analytics, Data & Media)

> Fill the TODO placeholders, then paste into the Superteam Earn form. Deadline: 2026-12-15 23:59 UTC. Results: 2026-12-22.

## Project name
Solana Token Launch Radar

## One-liner
Rank Solana's pre-token protocols by implied launch value, watch narrative rotation, generate a daily market brief, and match any public wallet to its best eligibility plays — read-only.

## Track
Analytics, Data & Media (Long Tail Hackathon by Superteam & CoinGecko)

## Links
- Live app / demo: https://xiongxiongly.github.io/solana-token-launch-radar/ (static site; deploy `index.html` + `app.js` + `app.css` + `data/` to any static host, or judge from the repo with `python3 -m http.server 8000`)
- GitHub repo (public): https://github.com/xiongxiongly/solana-token-launch-radar
- Demo video (≤3 min): https://youtu.be/IdhRJs2OptY
- Screenshots: see `screenshots/` in the repo (also embedded in README)

## Description (paste-ready)

Solana Token Launch Radar tracks protocols that run real TVL on Solana but have not launched a token yet — the "long tail" where early-user rewards are decided before launch day.

**What it does**
- A 210-protocol pre-token radar board (38 live on Solana) ranked by implied launch value (TVL × category multiple × growth × maturity), each with a step-by-step eligibility plan, costs, and risks.
- Narrative rotation analytics: Solana pre-token TVL by narrative (Staking & LST, RWA, Trading & DEX, Perps, Credit, Yield & Vaults, Infrastructure, Stablecoins) with share and TVL-weighted 7-day change, plus gainers/losers.
- A daily brief generator that turns the same dataset into a shareable English market brief in one click.
- A read-only wallet watch: paste any public Solana address to read SOL balance, SPL holdings, and recent activity via Solana RPC, matched to pre-token protocols with concrete next steps. No signing, no trading, no keys.

**How CoinGecko API is used** — `scripts/fetch_coingecko.py` pulls `/coins/categories`, Solana-ecosystem `/coins/markets`, `/onchain/networks/solana/trending_pools`, and `/search/trending` into a provenance-stamped snapshot that powers the live UI (LIVE badge + attribution). Without a key, the app runs on a dated, locally computed snapshot — clearly labeled, no invented numbers.

**How Solana is used** — Solana mainnet reads via public JSON-RPC (`getBalance`, `getTokenAccountsByOwner`, `getSignaturesForAddress`) in both the web UI and `scripts/solana_wallet.py`; all headline analytics are computed over the Solana-live protocol set.

**Built during the hackathon** — the underlying radar board was built 2026-12-08 from a DefiLlama snapshot with manual verification of 121 pre-token candidates; the CoinGecko layer, narrative rotation, brief generator, and wallet watch were built for this Long Tail submission (see README).

## Team
- Name / handle: Alex Lin (@alexlin on Superteam Earn)
- X (Twitter): @5nexiong
- Solana wallet for prizes (public address only): Superteam Earn profile wallet (Alex Lin, @alexlin) — rewards land in the Earn embedded wallet and are withdrawn to the entrant's own Solana wallet
- Contact email: 2nexiong@gmail.com

## Judging checklist (self-check before submitting)
- [ ] Live app link opens and works end to end (board filter, detail, brief, wallet)
- [ ] GitHub repo is public; README has setup steps, `.env.example` (no real keys), "How CoinGecko API is used", "How Solana is used", built-during-hackathon note, 2–4 screenshots
- [ ] Demo video ≤3:00, viewable by anyone with the link
- [ ] CoinGecko attribution visible in app footer and briefs
- [ ] No API keys, private keys, or seed phrases anywhere in repo or video
- [ ] Submitted on Superteam Earn before 2026-12-15 23:59 UTC
