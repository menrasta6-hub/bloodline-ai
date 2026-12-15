# BLOODLINE AI

**INTELLIGENCE BEFORE THE MARKET MOVES.**

Premium mobile-first AI trading intelligence platform focused on XAUUSD and high-impact USD economic news.

## Features

- **Live XAUUSD spot** via free public API (xaus.com)
- **Economic calendar** with high-impact detection (pipatlas + fallback)
- **News Auto Bot** with live countdown and pre-news signal window
- **AI Chart Analyzer** — structural + indicator analysis (BOS, CHOCH, FVG, order blocks, RSI/MACD style logic)
- **Pre-news predictions** for XAUUSD / NAS100 / US30 with transparent reasoning
- **TradingView live chart** embed
- **Mobile bottom navigation** matching the reference designs
- Dark futuristic UI with neon purple / red / yellow accents

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Lucide icons
- date-fns
- Framer Motion (optional animations)

## Quick Start

```bash
cd bloodline-ai
npm install
npm run dev
```

Open the URL shown (usually http://localhost:5173). Best viewed on mobile viewport or phone.

## Real Data Notes

| Data              | Source                  | Notes                                      |
|-------------------|-------------------------|--------------------------------------------|
| Gold spot         | https://xaus.com/api/v1/spot | Free, no key, CORS open                   |
| Economic calendar | https://pipatlas.com/api/calendar | Free, fair-use; fallback included         |
| Charts            | TradingView widget      | Live OANDA:XAUUSD                         |

If an external API is down, the app shows a clear fallback or "DATA UNAVAILABLE" style state instead of inventing numbers.

## Architecture Notes

- All predictions are **timestamped** and clearly labeled `PRE-NEWS`.
- Post-news verification path is prepared (compare actual vs forecast).
- No fabricated win-rates or performance claims.
- Signals include transparent reasoning so the user can evaluate edge.
- The News Auto Bot does **not** claim to catch the exact spike; it prepares a pre-news scenario and expects the user to manage risk.

## Next Steps (Production)

1. Add Supabase auth + signal history storage
2. Server-side proxy for rate-limited APIs
3. Telegram bot notifications (BotFather token)
4. Push notification service worker
5. More sophisticated quantitative model (or LLM explanations via your own key)
6. Backtesting module against historical releases

## Disclaimer

This application is for educational and informational purposes only. It does not constitute financial advice. Trading involves substantial risk of loss. Past performance is not indicative of future results.

---

Built as a complete working foundation matching the provided UI references.
