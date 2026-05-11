<<<<<<< HEAD
# Asset Tracker Pro

A full-stack investment portfolio tracker with real-time market data, analytics, and news.

## Tech Stack
- **Frontend**: React 18 + Tailwind CSS + Chart.js
- **Backend**: Node.js + Express
- **Database**: MongoDB
- **APIs**: Alpha Vantage (stocks), CoinGecko (crypto), NewsAPI (news)

## Quick Start

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your API keys and MongoDB URI
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm start
```

App runs at `http://localhost:3000`, API at `http://localhost:5000`.

## API Keys (all free tiers available)
| Service | URL | Used For |
|---------|-----|----------|
| Alpha Vantage | https://www.alphavantage.co | Stock quotes & search |
| NewsAPI | https://newsapi.org | Financial news |
| CoinGecko | No key needed | Crypto prices |

> Without API keys, the app uses realistic dummy data — fully functional for demo.

## Features
- JWT authentication (register/login)
- Portfolio CRUD — stocks, crypto, mutual funds, gold, real estate, cash
- Real-time market indices ticker
- Top gainers/losers
- Crypto market table (CoinGecko)
- Financial news with sentiment tags
- Price & news alerts
- Analytics with Chart.js (line + bar + doughnut)
- AI portfolio insight
- Dark/light mode
- Mobile responsive

## Project Structure
```
asset-tracker-pro/
├── backend/
│   ├── models/         # User, Asset schemas
│   ├── routes/         # auth, portfolio, market, news, alerts, search
│   ├── middleware/     # JWT auth
│   └── server.js
└── frontend/
    └── src/
        ├── components/ # Layout, SearchBar, StatCard, AssetModal
        ├── context/    # AuthContext, ThemeContext
        ├── hooks/      # usePortfolio
        ├── pages/      # Dashboard, Portfolio, Market, News, Analytics, Alerts
        └── utils/      # api.js, formatters.js
```
=======
# asset-tracker-pro
asset-tracker-pro
>>>>>>> 9571066e0a90123e291e889290cd358a6051be83
