const express = require('express');
const router = express.Router();
const axios = require('axios');
const { protect } = require('../middleware/auth');

const ALPHA_VANTAGE_KEY = process.env.ALPHA_VANTAGE_API_KEY || 'demo';
const COINGECKO_BASE = process.env.COINGECKO_BASE_URL || 'https://api.coingecko.com/api/v3';

// Dummy fallback data for demo/development
const DUMMY_INDICES = [
    { name: 'NIFTY 50', value: 22450.25, change: 125.30, changePercent: 0.56 },
    { name: 'SENSEX', value: 73850.60, change: 410.75, changePercent: 0.56 },
    { name: 'BANK NIFTY', value: 47320.10, change: -85.40, changePercent: -0.18 },
    { name: 'BTC/USD', value: 67420.00, change: 1250.00, changePercent: 1.89 },
    { name: 'ETH/USD', value: 3540.00, change: 85.00, changePercent: 2.46 },
];

const DUMMY_GAINERS = [
    { symbol: 'RELIANCE', name: 'Reliance Industries', price: 2850.40, change: 3.2 },
    { symbol: 'TCS', name: 'Tata Consultancy Services', price: 3920.15, change: 2.8 },
    { symbol: 'INFY', name: 'Infosys', price: 1580.60, change: 2.1 },
    { symbol: 'BTC', name: 'Bitcoin', price: 67420, change: 1.89 },
    { symbol: 'HDFCBANK', name: 'HDFC Bank', price: 1620.30, change: 1.5 },
];

const DUMMY_LOSERS = [
    { symbol: 'WIPRO', name: 'Wipro', price: 480.20, change: -2.4 },
    { symbol: 'TATASTEEL', name: 'Tata Steel', price: 142.50, change: -1.9 },
    { symbol: 'ONGC', name: 'ONGC', price: 265.80, change: -1.5 },
    { symbol: 'DOGE', name: 'Dogecoin', price: 0.142, change: -3.2 },
    { symbol: 'ITC', name: 'ITC Ltd', price: 415.60, change: -0.8 },
];

// GET /api/market/indices
router.get('/indices', async (req, res) => {
    try {
        // In production, fetch from real API. Using dummy data for demo.
        res.json(DUMMY_INDICES);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/market/gainers-losers
router.get('/gainers-losers', async (req, res) => {
    try {
        res.json({ gainers: DUMMY_GAINERS, losers: DUMMY_LOSERS });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/market/crypto - top crypto from CoinGecko
router.get('/crypto', async (req, res) => {
    try {
        const response = await axios.get(`${COINGECKO_BASE}/coins/markets`, {
            params: {
                vs_currency: 'usd',
                order: 'market_cap_desc',
                per_page: 20,
                page: 1,
                sparkline: false,
                price_change_percentage: '24h',
            },
            timeout: 5000,
        });
        res.json(response.data);
    } catch (err) {
        // Fallback dummy crypto data
        res.json([
            { id: 'bitcoin', symbol: 'btc', name: 'Bitcoin', current_price: 67420, price_change_percentage_24h: 1.89, market_cap: 1320000000000 },
            { id: 'ethereum', symbol: 'eth', name: 'Ethereum', current_price: 3540, price_change_percentage_24h: 2.46, market_cap: 425000000000 },
            { id: 'binancecoin', symbol: 'bnb', name: 'BNB', current_price: 580, price_change_percentage_24h: -0.5, market_cap: 85000000000 },
            { id: 'solana', symbol: 'sol', name: 'Solana', current_price: 175, price_change_percentage_24h: 3.2, market_cap: 78000000000 },
        ]);
    }
});

// GET /api/market/quote/:symbol - single stock quote
router.get('/quote/:symbol', protect, async (req, res) => {
    const { symbol } = req.params;
    try {
        if (ALPHA_VANTAGE_KEY === 'demo') {
            // Return dummy quote
            return res.json({
                symbol,
                price: (Math.random() * 3000 + 100).toFixed(2),
                change: (Math.random() * 100 - 50).toFixed(2),
                changePercent: (Math.random() * 5 - 2.5).toFixed(2),
            });
        }
        const response = await axios.get('https://www.alphavantage.co/query', {
            params: { function: 'GLOBAL_QUOTE', symbol, apikey: ALPHA_VANTAGE_KEY },
            timeout: 8000,
        });
        const quote = response.data['Global Quote'];
        res.json({
            symbol: quote['01. symbol'],
            price: parseFloat(quote['05. price']),
            change: parseFloat(quote['09. change']),
            changePercent: parseFloat(quote['10. change percent']),
        });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch quote' });
    }
});

// GET /api/market/history/:symbol - historical data
router.get('/history/:symbol', protect, async (req, res) => {
    const { symbol } = req.params;
    const { period = '1M' } = req.query;

    // Generate dummy historical data
    const days = period === '1W' ? 7 : period === '1M' ? 30 : period === '3M' ? 90 : 365;
    const basePrice = 1000 + Math.random() * 2000;
    const history = [];
    let price = basePrice;

    for (let i = days; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        price = price * (1 + (Math.random() - 0.48) * 0.03);
        history.push({
            date: date.toISOString().split('T')[0],
            close: parseFloat(price.toFixed(2)),
            open: parseFloat((price * 0.99).toFixed(2)),
            high: parseFloat((price * 1.02).toFixed(2)),
            low: parseFloat((price * 0.98).toFixed(2)),
        });
    }

    res.json({ symbol, period, history });
});

module.exports = router;
