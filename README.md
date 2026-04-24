# Stellar Crypto Price Tracker

Real-time price tracker for XLM and Stellar ecosystem tokens — with live DEX order book and historical charts.

## What it does
- Live prices for XLM, USDC, AQUA, ULT, LSP, SCOP
- 1D / 7D / 30D / 90D price charts per token
- Stellar DEX order book (live bids & asks for XLM/USDC)
- Market cap, 24h volume, 24h % change

## Tech Stack
- **Prices & charts** — CoinGecko public API (no key needed)
- **Order book** — Stellar Horizon API (no key needed)
- **UI** — React + Chart.js  *(or single HTML file — zero deps)*

## Data Sources
| Source | What |
|--------|------|
| CoinGecko `/coins/markets` | Prices, market cap, volume, 24h change |
| CoinGecko `/market_chart` | Historical OHLC for chart |
| Stellar Horizon `/order_book` | Live DEX bids & asks |

## Quick Start

### Option A — Single HTML file (zero install)
```bash
# Just open in browser
open tracker.html
```

### Option B — React app
```bash
npm install
npm start
```

## Project Structure
├── tracker.html        # Standalone zero-dep version
├── src/
│   └── App.js          # React version
└── README.md
## No API Keys Required
All data sources free + public. Works out of the box.

## License
MIT
