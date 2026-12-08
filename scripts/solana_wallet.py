#!/usr/bin/env python3
"""Read-only Solana wallet watch (CLI twin of the in-page Wallet Watch).

Queries a PUBLIC Solana address over the public JSON-RPC endpoint:
SOL balance, SPL token accounts, recent signature count. It never signs,
never sends transactions, and never asks for a private key or seed phrase.
Only ever pass a public address.

Usage:
  python3 scripts/solana_wallet.py <PUBLIC_ADDRESS>
  SOLANA_RPC_URL=https://... python3 scripts/solana_wallet.py <PUBLIC_ADDRESS>
"""
import json
import os
import sys
import urllib.request

RPC = os.environ.get("SOLANA_RPC_URL", "https://api.mainnet-beta.solana.com")
TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"


def rpc(method, params):
    body = json.dumps({"jsonrpc": "2.0", "id": 1, "method": method, "params": params}).encode()
    req = urllib.request.Request(RPC, data=body, headers={"content-type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        out = json.loads(resp.read().decode())
    if "error" in out:
        raise RuntimeError(out["error"])
    return out["result"]


def main():
    if len(sys.argv) != 2 or len(sys.argv[1]) < 32:
        print("usage: solana_wallet.py <PUBLIC_ADDRESS>  (public address only, never a private key)")
        return 2
    addr = sys.argv[1].strip()
    lamports = rpc("getBalance", [addr])["value"]
    tokens = rpc("getTokenAccountsByOwner", [addr, {"programId": TOKEN_PROGRAM}, {"encoding": "jsonParsed"}])["value"]
    sigs = rpc("getSignaturesForAddress", [addr, {"limit": 20}])
    holdings = []
    for t in tokens:
        info = t["account"]["data"]["parsed"]["info"]
        amt = info["tokenAmount"]
        if float(amt["uiAmount"] or 0) > 0:
            holdings.append({"mint": info["mint"], "ui_amount": amt["uiAmount"], "decimals": amt["decimals"]})
    print(json.dumps({
        "address": addr,
        "sol_balance": lamports / 1e9,
        "spl_token_accounts_with_balance": len(holdings),
        "holdings": holdings[:25],
        "recent_signatures_sampled": len(sigs),
        "read_only": True,
        "rpc": RPC,
    }, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
