"use strict";
const DATA = window.RADAR_DATA || { board: { rows: [] }, snapshot: {} };
const ROWS = DATA.board.rows || [];
const SNAP = DATA.snapshot || {};
const META = SNAP._meta || {};
const SOLANA_ROWS = ROWS.filter(r => (r.chains || []).includes("Solana"));

const $ = id => document.getElementById(id);
const fmtUSD = v => v == null ? "—" : (Math.abs(v) >= 1e9 ? "$" + (v / 1e9).toFixed(2) + "B" : Math.abs(v) >= 1e6 ? "$" + (v / 1e6).toFixed(1) + "M" : "$" + Math.round(v).toLocaleString("en-US"));
const fmtPct = v => v == null ? "—" : (v > 0 ? "+" : "") + Number(v).toFixed(2) + "%";
const pctClass = v => v == null ? "" : (v >= 0 ? "pos" : "neg");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------- mode badge + attribution ----------
(function badge() {
  const live = META.mode === "live";
  $("modeBadge").innerHTML = live
    ? "<b>LIVE</b> · CoinGecko API<br>Fetched " + esc(META.fetched_at_utc || "") + " UTC"
    : "<b>SNAPSHOT</b> · as of " + esc(META.as_of || "2026-12-08") + "<br>Set COINGECKO_API_KEY and run scripts/fetch_coingecko.py for live CoinGecko data.";
  $("attribution").textContent = META.attribution || "Protocol TVL data: DefiLlama (snapshot). Live market data: CoinGecko API.";
  $("rotationNote").textContent = live
    ? "Live CoinGecko category data is loaded in data/coingecko_snapshot.json; the bars below aggregate the radar's Solana pre-token protocols by narrative (protocol TVL is all-chain TVL for protocols live on Solana)."
    : "Snapshot mode: bars aggregate the radar's Solana pre-token protocols by narrative from the 2026-12-08 DefiLlama snapshot (protocol TVL is all-chain TVL for protocols live on Solana). Live mode replaces market inputs with CoinGecko API data.";
})();

// ---------- stats ----------
(function stats() {
  const o = SNAP.solana_overview || {};
  const cards = [
    [SOLANA_ROWS.length, "Solana pre-token protocols tracked"],
    [ROWS.length, "protocols on the full radar (all chains)"],
    [fmtUSD(o.tvl_usd), "combined protocol TVL (Solana-live set)"],
    [fmtUSD(o.implied_value_usd), "combined implied launch value"],
    [fmtPct(o.tvl_weighted_change_7d_pct), "TVL-weighted 7d change (Solana set)"],
  ];
  $("stats").innerHTML = cards.map(c => `<div class="stat"><div class="v">${esc(c[0])}</div><div class="l">${esc(c[1])}</div></div>`).join("");
})();

// ---------- narrative rotation ----------
(function rotation() {
  const ns = SNAP.narratives || [];
  const max = Math.max(...ns.map(n => n.tvl_usd || 0), 1);
  $("rotation").innerHTML = ns.map(n => `
    <div class="barRow">
      <div>${esc(n.name)}<br><span class="hint">${n.protocols} protocols</span></div>
      <div class="barTrack"><div class="barFill" style="width:${Math.max(2, 100 * (n.tvl_usd || 0) / max).toFixed(1)}%"></div></div>
      <div>${fmtUSD(n.tvl_usd)} · ${n.tvl_share_pct}% · <span class="${pctClass(n.tvl_weighted_change_7d_pct)}">${fmtPct(n.tvl_weighted_change_7d_pct)} 7d</span></div>
    </div>`).join("");
  const li = r => `<li>${esc(r.name)} <span class="${pctClass(r.change_7d)}">${fmtPct(r.change_7d)}</span> · TVL ${fmtUSD(r.tvl_usd)}</li>`;
  $("gainers").innerHTML = (SNAP.solana_gainers_7d || []).map(li).join("");
  $("losers").innerHTML = (SNAP.solana_losers_7d || []).map(li).join("");
})();

// ---------- daily brief ----------
function generateBrief() {
  const o = SNAP.solana_overview || {};
  const ns = SNAP.narratives || [];
  const lead = ns[0], fastest = [...ns].sort((a, b) => (b.tvl_weighted_change_7d_pct || -999) - (a.tvl_weighted_change_7d_pct || -999))[0];
  const top = (SNAP.solana_top_implied || []).slice(0, 3);
  const gain = (SNAP.solana_gainers_7d || [])[0];
  const date = META.mode === "live" ? (META.fetched_at_utc || "").slice(0, 10) : (META.as_of || "2026-12-08");
  const lines = [
    `Solana pre-token radar — daily brief (${date})`,
    ``,
    `We track ${o.protocols ?? SOLANA_ROWS.length} Solana protocols that have not launched a token yet, with ${fmtUSD(o.tvl_usd)} of combined protocol TVL and ${fmtUSD(o.implied_value_usd)} of implied launch value (TVL x category multiple, growth- and maturity-adjusted).`,
    ``,
    lead ? `Narrative check: ${lead.name} holds the largest share at ${lead.tvl_share_pct}% of tracked TVL (${fmtUSD(lead.tvl_usd)}), while ${fastest.name} is moving fastest at ${fmtPct(fastest.tvl_weighted_change_7d_pct)} over 7 days (TVL-weighted).` : "",
    gain ? `Biggest 7d mover: ${gain.name} at ${fmtPct(gain.change_7d)} (TVL ${fmtUSD(gain.tvl_usd)}).` : "",
    ``,
    `Top implied launch value on Solana right now:`,
    ...top.map((r, i) => `${i + 1}. ${r.name} (${r.category}) — ${fmtUSD(r.implied_value_usd)} implied on ${fmtUSD(r.tvl_usd)} TVL, ${fmtPct(r.change_7d)} 7d.`),
    ``,
    `How to use this: open a protocol on the radar board for its step-by-step eligibility (\"farm\") plan and risks. Pre-token activity always puts capital at risk and points may never convert — size accordingly.`,
    ``,
    `Data: ${META.mode === "live" ? "CoinGecko API (live) + Token Radar board" : "Token Radar board, DefiLlama snapshot " + date}. Full board: Solana Token Launch Radar.`,
  ].filter(x => x !== undefined);
  $("briefOut").value = lines.join("\n");
}
$("briefBtn").addEventListener("click", generateBrief);
$("copyBtn").addEventListener("click", async () => {
  if (!$("briefOut").value) generateBrief();
  try { await navigator.clipboard.writeText($("briefOut").value); $("copyBtn").textContent = "Copied"; setTimeout(() => $("copyBtn").textContent = "Copy brief", 1500); }
  catch { $("briefOut").select(); document.execCommand("copy"); }
});

// ---------- board ----------
const chainSel = $("chainSel"), catSel = $("catSel");
(function filters() {
  const chains = [...new Set(ROWS.flatMap(r => r.chains || []))].sort();
  chainSel.innerHTML = `<option value="">All chains</option>` + chains.map(c => `<option ${c === "Solana" ? "selected" : ""}>${esc(c)}</option>`).join("");
  const cats = [...new Set(ROWS.map(r => r.category))].sort();
  catSel.innerHTML = `<option value="">All categories</option>` + cats.map(c => `<option>${esc(c)}</option>`).join("");
})();
function renderBoard() {
  const q = $("q").value.toLowerCase(), chain = chainSel.value, cat = catSel.value, sort = $("sortSel").value;
  let rows = ROWS.filter(r => (!chain || (r.chains || []).includes(chain)) && (!cat || r.category === cat) && (!q || r.name.toLowerCase().includes(q)));
  const key = { implied: "implied_value_usd", tvl: "tvl_usd", change: "change_7d", rank: "rank" }[sort];
  rows.sort((a, b) => sort === "rank" ? (a.rank - b.rank) : ((b[key] || 0) - (a[key] || 0)));
  $("boardNote").textContent = `Showing ${Math.min(rows.length, 100)} of ${rows.length} protocols. TVL is each protocol's all-chain TVL; implied value = TVL x category multiple x growth x maturity. Click a row for the eligibility plan.`;
  $("tbody").innerHTML = rows.slice(0, 100).map(r => `<tr data-slug="${esc(r.slug)}">
    <td>${r.rank}</td><td><b>${esc(r.name)}</b></td><td>${esc(r.category)}</td>
    <td>${fmtUSD(r.tvl_usd)}</td><td class="${pctClass(r.change_7d)}">${fmtPct(r.change_7d)}</td>
    <td>${fmtUSD(r.implied_value_usd)}</td><td>${(r.chains || []).slice(0, 3).map(c => `<span class="chip">${esc(c)}</span>`).join("")}${(r.chains || []).length > 3 ? `<span class="chip">+${r.chains.length - 3}</span>` : ""}</td></tr>`).join("");
  document.querySelectorAll("#tbody tr").forEach(tr => tr.addEventListener("click", () => showDetail(tr.dataset.slug)));
}
["q", "chainSel", "catSel", "sortSel"].forEach(id => $(id).addEventListener("input", renderBoard));
renderBoard();

function showDetail(slug) {
  const r = ROWS.find(x => x.slug === slug);
  if (!r) return;
  $("detail").hidden = false;
  $("dName").textContent = `${r.name} — ${r.category}`;
  const m = r.model || {};
  $("dBody").innerHTML = `
    <p><b>TVL</b> ${fmtUSD(r.tvl_usd)} · <b>7d</b> <span class="${pctClass(r.change_7d)}">${fmtPct(r.change_7d)}</span> · <b>Implied launch value</b> ${fmtUSD(r.implied_value_usd)} · <b>Token status</b> ${esc(r.token_status)} · <b>Listed</b> ${esc(r.listed_at)} (${r.age_days} days)</p>
    <p><b>Chains:</b> ${(r.chains || []).map(c => `<span class="chip">${esc(c)}</span>`).join(" ")}</p>
    <p><b>Model:</b> base multiple ${m.base_multiple ?? "—"} x growth ${m.growth_multiplier ?? "—"} x maturity ${m.maturity_multiplier ?? "—"}. Source: <a href="https://defillama.com/protocol/${esc(r.slug)}" target="_blank" rel="noopener">DefiLlama protocol page</a>.</p>
    <h3>Eligibility plan (step by step)</h3>
    <ol>${(r.farm_steps || []).map(s => `<li>${esc(s)}</li>`).join("")}</ol>
    <p class="note">Risks: capital at risk in every step; points may never convert to a token; check regional access and KYC requirements on the protocol's own site before depositing. This is research, not financial advice.</p>`;
  $("detail").scrollIntoView({ behavior: "smooth", block: "start" });
}

// ---------- wallet watch (read-only Solana RPC) ----------
const RPCS = ["https://api.mainnet-beta.solana.com", "https://solana-rpc.publicnode.com"];
let RPC_USED = RPCS[0];
const TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
async function rpc(method, params) {
  let lastErr;
  for (const url of RPCS) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 20000);
      const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }), signal: ctrl.signal });
      clearTimeout(timer);
      const out = await res.json();
      if (out.error) throw new Error(out.error.message || JSON.stringify(out.error));
      RPC_USED = url;
      return out.result;
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error("RPC unreachable");
}
function radarMatches(profile) {
  const picks = [];
  const byCat = c => SOLANA_ROWS.filter(r => r.category === c).sort((a, b) => (b.implied_value_usd || 0) - (a.implied_value_usd || 0));
  if (profile.sol > 0.001) picks.push(...byCat("Liquid Staking").slice(0, 2).map(r => ({ r, why: "You hold SOL — liquid-staking protocols are the lowest-friction way to build pre-token eligibility while staying liquid." })));
  if (profile.splCount > 0) picks.push(...byCat("Dexs").slice(0, 2).map(r => ({ r, why: "You already hold SPL tokens — DEX activity is a natural next eligibility surface." })));
  if (profile.active) picks.push(...byCat("Lending").slice(0, 1).map(r => ({ r, why: "Your wallet is active on-chain — lending markets reward sustained, varied activity." })));
  if (!picks.length) picks.push(...[...SOLANA_ROWS].sort((a, b) => (b.implied_value_usd || 0) - (a.implied_value_usd || 0)).slice(0, 3).map(r => ({ r, why: "Highest implied launch value on the Solana radar right now." })));
  return picks.slice(0, 4);
}
function renderWalletCard(addr, sol, holdings, sigCount, sourceNote, totalCount) {
  const profile = { sol, splCount: totalCount ?? holdings.length, active: sigCount > 0 };
  const matches = radarMatches(profile);
  $("walletOut").innerHTML = `<div class="card">
      <b>${esc(addr.slice(0, 6))}…${esc(addr.slice(-4))}</b> · SOL balance <b>${sol.toLocaleString("en-US", { maximumFractionDigits: 4 })}</b> · SPL token accounts with balance: <b>${totalCount ?? holdings.length}</b> · recent signatures sampled: <b>${sigCount}</b>
      ${holdings.length ? `<div style="margin-top:8px">${holdings.slice(0, 8).map(h => `<span class="chip">${esc(h.mint.slice(0, 4))}…${esc(h.mint.slice(-4))}: ${Number(h.uiAmount ?? h.ui_amount).toLocaleString("en-US", { maximumFractionDigits: 4 })}</span>`).join(" ")}</div>` : ""}
      <h3>Radar match for this wallet</h3>
      ${matches.map(({ r, why }) => `<p><b>${esc(r.name)}</b> (${esc(r.category)}) — implied ${fmtUSD(r.implied_value_usd)}, TVL ${fmtUSD(r.tvl_usd)}.<br><span class="note">${esc(why)}</span> <a href="#" data-slug="${esc(r.slug)}" class="openDetail">Open eligibility plan</a></p>`).join("")}
      <p class="note">${esc(sourceNote)} Holdings show tokenized exposure; radar protocols are pre-token, so eligibility is built by using the protocol, not by holding its token. CLI twin: scripts/solana_wallet.py.</p>
    </div>`;
  $("walletOut").querySelectorAll(".openDetail").forEach(a => a.addEventListener("click", e => { e.preventDefault(); showDetail(a.dataset.slug); }));
}
async function watchWallet() {
  const addr = $("walletInput").value.trim();
  const out = $("walletOut");
  if (addr.length < 32 || addr.length > 44 || /[^1-9A-HJ-NP-Za-km-z]/.test(addr)) {
    out.innerHTML = `<div class="card">That does not look like a Solana <b>public</b> address. Paste a public address only — never a private key or seed phrase.</div>`;
    return;
  }
  out.innerHTML = `<div class="card">Querying Solana public RPC (read-only)…</div>`;
  try {
    const [bal, tokens, sigs] = await Promise.all([
      rpc("getBalance", [addr]),
      rpc("getTokenAccountsByOwner", [addr, { programId: TOKEN_PROGRAM }, { encoding: "jsonParsed" }]),
      rpc("getSignaturesForAddress", [addr, { limit: 20 }]),
    ]);
    const sol = bal.value / 1e9;
    const holdings = tokens.value.map(t => t.account.data.parsed.info).filter(i => Number(i.tokenAmount.uiAmount || 0) > 0)
      .map(i => ({ mint: i.mint, uiAmount: i.tokenAmount.uiAmount }));
    renderWalletCard(addr, sol, holdings, sigs.length, `Read-only via ${RPC_USED}.`);
  } catch (e) {
    out.innerHTML = `<div class="card">RPC query failed (${esc(e.message)}). The public endpoint may be rate-limiting; retry in a moment or use scripts/solana_wallet.py with your own SOLANA_RPC_URL.</div>`;
  }
}
$("walletBtn").addEventListener("click", watchWallet);
$("walletExample").addEventListener("click", () => { $("walletInput").value = "11111111111111111111111111111111"; watchWallet(); });

// ---------- screenshot hooks (?shot=detail|brief|wallet) ----------
(function shots() {
  const s = new URLSearchParams(location.search).get("shot");
  if (s === "detail" && SOLANA_ROWS.length) showDetail([...SOLANA_ROWS].sort((a, b) => (b.implied_value_usd || 0) - (a.implied_value_usd || 0))[0].slug);
  if (s === "brief") { generateBrief(); $("briefPanel").scrollIntoView(); }
  if (s === "wallet") { $("walletInput").value = "11111111111111111111111111111111"; watchWallet().then(() => $("walletPanel").scrollIntoView()); }
  if (s === "walletdemo") {
    // Real capture from scripts/solana_wallet.py on 2026-12-08 (Solana System
    // Program address), for offline demos/screenshots. Live queries above run
    // in the visitor's browser against the public RPC.
    $("walletInput").value = "11111111111111111111111111111111";
    renderWalletCard("11111111111111111111111111111111", 1e-9, [
      { mint: "8bdFDa9Bq6L9b9QbxcoTxUEu2JV5c541tnX4h2XbuMdq", uiAmount: 1.0 },
      { mint: "3aF8DcwKxyUjQkh1C2Xaf54d6rHAe3pWXiWVsPsQEXKQ", uiAmount: 157145.478888 },
      { mint: "EMzKaz3hjtFDdFmurjgEPk6SmFTVwDDGHMqYQnZxBDai", uiAmount: 3106657.443686 },
      { mint: "6pArzypZRatHvpjt9AS9S5KzwJTJd8ZRhpuUAXjRNLUr", uiAmount: 100000000.0 },
      { mint: "DR1CT8MdjxkGGXQ3vwDxTZHdFaKMkzDuE6dt3ui4jGJv", uiAmount: 188495559.0 },
    ], 20, "Demo capture (2026-12-08, via scripts/solana_wallet.py against api.mainnet-beta.solana.com; first 5 holdings shown). Live queries run in your browser.", 8181);
    $("walletPanel").scrollIntoView();
  }
})();
