const express = require('express');
const router = express.Router();
const axios = require('axios');

const NEWS_API_KEY = process.env.NEWS_API_KEY || '';

const DUMMY_NEWS = [
    {
        id: '1',
        title: 'Nifty 50 hits all-time high as FII inflows surge',
        description: 'Foreign institutional investors poured in ₹8,500 crore into Indian equities, pushing Nifty to record levels.',
        url: '#',
        source: 'Economic Times',
        publishedAt: new Date(Date.now() - 3600000).toISOString(),
        category: 'stocks',
        sentiment: 'positive',
        imageUrl: null,
    },
    {
        id: '2',
        title: 'Bitcoin crosses $68,000 amid ETF approval optimism',
        description: 'Crypto markets rally as SEC signals positive stance on spot Bitcoin ETF applications.',
        url: '#',
        source: 'CoinDesk',
        publishedAt: new Date(Date.now() - 7200000).toISOString(),
        category: 'crypto',
        sentiment: 'positive',
        imageUrl: null,
    },
    {
        id: '3',
        title: 'Gold prices dip as dollar strengthens',
        description: 'Gold fell 0.8% to $2,310/oz as the US dollar index climbed to a 3-month high.',
        url: '#',
        source: 'Reuters',
        publishedAt: new Date(Date.now() - 10800000).toISOString(),
        category: 'gold',
        sentiment: 'negative',
        imageUrl: null,
    },
    {
        id: '4',
        title: 'Reliance Industries Q4 results beat estimates',
        description: 'RIL reports 12% YoY profit growth driven by Jio and retail segments.',
        url: '#',
        source: 'Moneycontrol',
        publishedAt: new Date(Date.now() - 14400000).toISOString(),
        category: 'stocks',
        sentiment: 'positive',
        imageUrl: null,
    },
    {
        id: '5',
        title: 'Mutual fund SIP inflows hit record ₹19,000 crore in March',
        description: 'Systematic investment plans continue to attract retail investors despite market volatility.',
        url: '#',
        source: 'AMFI',
        publishedAt: new Date(Date.now() - 18000000).toISOString(),
        category: 'mutual_funds',
        sentiment: 'positive',
        imageUrl: null,
    },
    {
        id: '6',
        title: 'Real estate prices in Mumbai up 8% YoY',
        description: 'Premium residential properties in Mumbai see strong demand from NRIs and HNIs.',
        url: '#',
        source: 'PropTiger',
        publishedAt: new Date(Date.now() - 21600000).toISOString(),
        category: 'real_estate',
        sentiment: 'positive',
        imageUrl: null,
    },
    {
        id: '7',
        title: 'Ethereum upgrade boosts network efficiency by 30%',
        description: 'The latest Ethereum protocol upgrade reduces gas fees and improves transaction throughput.',
        url: '#',
        source: 'CryptoNews',
        publishedAt: new Date(Date.now() - 25200000).toISOString(),
        category: 'crypto',
        sentiment: 'positive',
        imageUrl: null,
    },
    {
        id: '8',
        title: 'RBI keeps repo rate unchanged at 6.5%',
        description: 'Reserve Bank of India maintains status quo on interest rates citing inflation concerns.',
        url: '#',
        source: 'Business Standard',
        publishedAt: new Date(Date.now() - 28800000).toISOString(),
        category: 'stocks',
        sentiment: 'neutral',
        imageUrl: null,
    },
];

// GET /api/news?category=stocks&q=reliance
router.get('/', async (req, res) => {
    const { category, q } = req.query;

    try {
        let news = DUMMY_NEWS;

        if (NEWS_API_KEY) {
            const query = q || (category === 'crypto' ? 'cryptocurrency bitcoin' : category === 'stocks' ? 'stock market india nifty' : 'finance investment');
            const response = await axios.get('https://newsapi.org/v2/everything', {
                params: { q: query, language: 'en', sortBy: 'publishedAt', pageSize: 20, apiKey: NEWS_API_KEY },
                timeout: 5000,
            });
            news = response.data.articles.map((a, i) => ({
                id: String(i),
                title: a.title,
                description: a.description,
                url: a.url,
                source: a.source.name,
                publishedAt: a.publishedAt,
                category: category || 'general',
                sentiment: 'neutral',
                imageUrl: a.urlToImage,
            }));
        } else {
            if (category && category !== 'all') {
                news = news.filter((n) => n.category === category);
            }
            if (q) {
                news = news.filter((n) => n.title.toLowerCase().includes(q.toLowerCase()));
            }
        }

        res.json(news);
    } catch (err) {
        res.json(DUMMY_NEWS);
    }
});

module.exports = router;
