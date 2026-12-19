<div align="center">

# 💱 GlobalMoney

### Global Money. Simplified.

**A premium, Wise-inspired currency converter — live reference rates, historical analytics, and multi-currency conversion in one fast, installable app.**

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-0055FF?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![PWA](https://img.shields.io/badge/PWA-Installable-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)](#-pwa--offline)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](#-license)

</div>

---

## ✨ Overview

**GlobalMoney** is a production-quality currency conversion platform designed to look and feel like a real FinTech product — not a calculator. It pulls **live reference exchange rates** from the [Frankfurter API](https://frankfurter.dev), converts instantly as you type, and backs every number with real historical data: no hardcoded rates, no fake charts, ever.

The visual language is inspired by **Wise** — clean, spacious, trustworthy, with a soft neutral palette, large readable numbers, and purposeful micro-interactions throughout.

> 🔒 **Honesty by design:** saved/offline rates are always visibly labeled as such. Cached data is never shown as if it were live.

---

## 🖼️ Preview

| Light | Dark | Mobile |
|---|---|---|
| Clean, Wise-style neutral surfaces | Deep forest-green dark mode | Full-width, touch-first layout |

*(see the screenshots shared alongside this project)*

---

## 🚀 Features

### 💹 Core Converter
- 🔁 Live conversion as you type — debounced, no "Convert" button
- 🔄 Animated swap with instant recalculation
- 🏳️ Flag + ISO code + full currency name everywhere
- 🔎 Searchable currency dropdowns with favorites pinned to the top
- 📋 One-tap copy (result / rate) + native Share API with clipboard fallback
- 🧮 `Intl.NumberFormat`-correct formatting, tabular numerals, locale-aware

### 📊 Analytics & Insights
- 📈 Interactive historical charts — **7D / 30D / 90D / 1Y**
- 📊 Exchange-rate comparison table: current rate, previous rate, % change, 7D & 30D movement, mini trend sparkline
- 🌍 Multi-currency converter — one amount, many currencies, simultaneously
- 🗓️ Every figure traces back to a real reference-rate date — nothing is invented

### 🎨 Design & Experience
- 🌗 Full light **and** dark themes, system-aware, persisted
- 🪶 Soft, natural elevation — no glassmorphism, no neon glow
- 🎬 Framer Motion micro-interactions: swap rotation, count-up numbers, sliding nav indicators, skeleton loaders
- 📱 Mobile-first responsive design — bottom nav + bottom-sheet pickers on phones, sidebar on desktop
- ♿ Full keyboard navigation, ARIA labels, live regions, reduced-motion support

### 💾 Personalization & Offline
- ⭐ Favorite currencies, recent conversion history, default base/target
- 📴 Installable PWA with offline support — cached rates with clear "saved data" indicators
- 🔐 Everything stored locally (`localStorage`) — no accounts, no servers, no tracking

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | React 18 + Vite 5 |
| Styling | Tailwind CSS (CSS-variable theming) |
| Motion | Framer Motion |
| Charts | Recharts |
| Routing | React Router (hash-based) |
| Icons | Lucide React |
| Data | [Frankfurter API](https://frankfurter.dev) (reference exchange rates) |
| PWA | vite-plugin-pwa (Workbox) |
| Storage | Browser `localStorage` |

---

## 📦 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev

# 3. Build for production
npm run build

# 4. Preview the production build
npm run preview
```

Open **http://localhost:5173** and start converting. No API keys, no backend, no configuration required.

---

## 📁 Project Structure

```
src/
├── components/
│   ├── layout/        → Sidebar, Header, MobileNavigation, AppShell
│   ├── converter/      → CurrencyConverter, AmountInput, CurrencySelect, SwapButton, ConversionResult
│   ├── dashboard/      → Overview widgets, Favorites, RecentConversions, RateComparison
│   ├── charts/          → HistoricalChart (Recharts), Sparkline
│   └── common/          → Skeletons, ErrorMessage, RateStatus, Toaster
├── hooks/              → useRates, useSeries, useDebounce, useTheme, useMovement
├── services/           → currencyApi.js — the single Frankfurter service layer
├── context/            → AppContext.jsx — settings, favorites, history, pair state
├── utils/              → formatCurrency, conversion, storage, flags, share
├── pages/              → Dashboard, Converter, Rates, Analytics, MultiCurrency, Favorites, History, Settings
└── App.jsx / main.jsx
```

---

## 🌐 Data Source

All rates come from **[Frankfurter](https://frankfurter.dev)** — a free, open-source, reference exchange-rate API. These are **reference rates** (published once or a few times daily by central banks and official sources), **not** live forex trading prices. The app always surfaces the actual rate date so you know exactly how current a figure is.

---

## 📱 PWA & Offline

GlobalMoney installs like a native app and keeps working without a connection:
- Last successfully fetched rates are cached locally
- Offline conversions use that cached data — clearly marked as **saved**, never passed off as live
- Rates auto-refresh every 30 minutes when back online

---

## 📄 License

MIT — free to use, modify, and ship.

---

<div align="center">

**Built with care. Designed to feel real.**

*GlobalMoney — Global Money. Simplified.*

</div>

<img width="780" height="5944" alt="image" src="https://github.com/user-attachments/assets/516bbf21-3d56-4b65-81f8-fcda55826ef8" />

