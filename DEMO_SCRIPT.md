# Demo video script — Solana Token Launch Radar (target 2:40, hard cap 3:00)

Format: screen recording of the live app + English voice-over (or captions). Record at 1280×800 or higher. Host on YouTube (unlisted is fine), Loom, or X — link must be viewable by anyone with the link.

## Shot list & narration

**0:00–0:15 — Hook (board overview, Solana filter on)**
> "Hundreds of Solana protocols run real TVL but haven't launched a token yet. When they do, early users are usually the ones rewarded. This is the Solana Token Launch Radar — it ranks those protocols before the launch, not after."

**0:15–0:45 — The board (scroll, sort by implied value, open one protocol)**
> "We track 210 pre-token protocols, 38 of them live on Solana. Each is ranked by implied launch value: TVL times a category multiple, adjusted for growth and maturity. Click any protocol and you get a step-by-step eligibility plan — what to do, what it costs, how long it takes, and the risks. No hype, every number traces back to its source."

**0:45–1:20 — Narrative rotation (rotation panel, gainers/losers)**
> "The rotation view groups Solana's pre-token TVL into narratives — staking, RWA, perps, yield — and shows share plus the 7-day move. Right now Yield and Vaults dominate tracked TVL, while Trading and DEX protocols are moving fastest. That's the insight layer: not just numbers, but where attention is rotating before tokens exist."

**1:20–1:50 — Daily brief generator (click Generate, show text, copy)**
> "One click turns today's data into a publishable brief — narrative leader, fastest mover, top three by implied value. Writers and community managers can paste it straight into a newsletter or thread. In live mode these numbers come from the CoinGecko API; the badge always shows whether you're looking at live data or the dated snapshot."

**1:50–2:25 — Wallet watch (paste a public address, show matches)**
> "Finally, the wallet watch. Paste any public Solana address — read-only, no signing, no keys. We read the SOL balance, SPL holdings, and recent activity from Solana RPC, then match the wallet to pre-token protocols it can realistically build eligibility with, each with its plan one click away."

**2:25–2:40 — Close (stats strip + footer attribution)**
> "Solana Token Launch Radar: find the launches before they happen. Market data by CoinGecko, protocol data by DefiLlama, Solana reads via public RPC. Thanks for watching."

## Production checklist
- [ ] Run `python3 scripts/fetch_coingecko.py` first if a key is available so the badge reads LIVE (optional; snapshot mode is honest and labeled)
- [ ] Use a real public wallet address with some activity for the wallet shot (never show a seed phrase or private key — the app never asks for one)
- [ ] Keep every number on screen readable; zoom browser to 110–125%
- [ ] End card: project name + repo URL + "Data: CoinGecko API · DefiLlama · Solana RPC"
- [ ] Export ≤3:00, upload, paste link into SUBMISSION.md and the Superteam Earn form
