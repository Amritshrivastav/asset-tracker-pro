const express = require('express');
const router = express.Router();
const axios = require('axios');
const { protect } = require('../middleware/auth');

const ALPHA_VANTAGE_KEY = process.env.ALPHA_VANTAGE_API_KEY || 'demo';

// Dummy asset database for autocomplete
const ASSET_DB = [
    { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', category: 'stocks', exchange: 'NSE' },
    { symbol: 'TCS', name: 'Tata Consultancy Services', category: 'stocks', exchange: 'NSE' },
    { symbol: 'INFY', name: 'Infosys Ltd', category: 'stocks', exchange: 'NSE' },
    { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', category: 'stocks', exchange: 'NSE' },
    { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', category: 'stocks', exchange: 'NSE' },
    { symbol: 'WIPRO', name: 'Wipro Ltd', category: 'stocks', exchange: 'NSE' },
    { symbol: 'TATASTEEL', name: 'Tata Steel Ltd', category: 'stocks', exchange: 'NSE' },
    { symbol: 'ONGC', name: 'Oil and Natural Gas Corp', category: 'stocks', exchange: 'NSE' },
    { symbol: 'ITC', name: 'ITC Ltd', category: 'stocks', exchange: 'NSE' },
    { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', category: 'stocks', exchange: 'NSE' },
    { symbol: 'BTC', name: 'Bitcoin', category: 'crypto', exchange: 'CRYPTO' },
    { symbol: 'ETH', name: 'Ethereum', category: 'crypto', exchange: 'CRYPTO' },
    { symbol: 'BNB', name: 'Binance Coin', category: 'crypto', exchange: 'CRYPTO' },
    { symbol: 'SOL', name: 'Solana', category: 'crypto', exchange: 'CRYPTO' },
    { symbol: 'ADA', name: 'Cardano', category: 'crypto', exchange: 'CRYPTO' },
    { symbol: 'DOGE', name: 'Dogecoin', category: 'crypto', exchange: 'CRYPTO' },
    { symbol: 'GOLD', name: 'Gold (24K)', category: 'gold', exchange: 'MCX' },
    { symbol: 'SILVER', name: 'Silver', category: 'gold', exchange: 'MCX' },
    { symbol: 'HDFC_MF', name: 'HDFC Top 100 Fund', category: 'mutual_funds', exchange: 'MF' },
    { symbol: 'SBI_MF', name: 'SBI Bluechip Fund', category: 'mutual_funds', exchange: 'MF' },
    { symbol: 'AXIS_MF', name: 'Axis Long Term Equity Fund', category: 'mutual_funds', exchange: 'MF' },
];

// GET /api/search?q=rel
router.get('/', protect, async (req, res) => {
    const { q, category } = req.query;
    if (!q || q.length < 1) return res.json([]);

    try {
        let results = ASSET_DB.filter(
            (a) =>
                (a.symbol.toLowerCase().includes(q.toLowerCase()) ||
                    a.name.toLowerCase().includes(q.toLowerCase())) &&
                (!category || a.category === category)
        ).slice(0, 10);

        // If Alpha Vantage key available, also search there
        if (ALPHA_VANTAGE_KEY !== 'demo' && results.length < 5) {
            const response = await axios.get('https://www.alphavantage.co/query', {
                params: { function: 'SYMBOL_SEARCH', keywords: q, apikey: ALPHA_VANTAGE_KEY },
                timeout: 5000,
            });
            const matches = (response.data.bestMatches || []).map((m) => ({
                symbol: m['1. symbol'],
                name: m['2. name'],
                category: 'stocks',
                exchange: m['4. region'],
            }));
            results = [...results, ...matches].slice(0, 10);
        }

        res.json(results);
    } catch (err) {
        res.json(ASSET_DB.filter((a) => a.symbol.toLowerCase().includes(q.toLowerCase())).slice(0, 10));
    }
});

module.exports = router;
