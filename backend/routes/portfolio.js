const express = require('express');
const router = express.Router();
const Asset = require('../models/Asset');
const { protect } = require('../middleware/auth');

// GET /api/portfolio - get all assets for user
router.get('/', protect, async (req, res) => {
    try {
        const assets = await Asset.find({ user: req.user._id }).sort({ createdAt: -1 });

        const totalInvested = assets.reduce((sum, a) => sum + a.quantity * a.buyPrice, 0);
        const totalCurrent = assets.reduce((sum, a) => sum + a.quantity * a.currentPrice, 0);
        const profitLoss = totalCurrent - totalInvested;
        const profitLossPercent = totalInvested > 0 ? ((profitLoss / totalInvested) * 100).toFixed(2) : 0;

        // Category breakdown
        const categoryBreakdown = {};
        assets.forEach((a) => {
            if (!categoryBreakdown[a.category]) categoryBreakdown[a.category] = 0;
            categoryBreakdown[a.category] += a.quantity * a.currentPrice;
        });

        res.json({
            assets,
            summary: { totalInvested, totalCurrent, profitLoss, profitLossPercent },
            categoryBreakdown,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/portfolio - add asset
router.post('/', protect, async (req, res) => {
    const { name, symbol, category, quantity, buyPrice, currentPrice, currency, notes, purchaseDate, isManual } = req.body;
    try {
        const asset = await Asset.create({
            user: req.user._id,
            name,
            symbol: symbol.toUpperCase(),
            category,
            quantity,
            buyPrice,
            currentPrice: currentPrice || buyPrice,
            currency: currency || req.user.currency || 'INR',
            notes,
            purchaseDate,
            isManual: isManual || false,
        });
        res.status(201).json(asset);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// PUT /api/portfolio/:id - update asset
router.put('/:id', protect, async (req, res) => {
    try {
        const asset = await Asset.findOne({ _id: req.params.id, user: req.user._id });
        if (!asset) return res.status(404).json({ message: 'Asset not found' });

        Object.assign(asset, req.body);
        await asset.save();
        res.json(asset);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE /api/portfolio/:id
router.delete('/:id', protect, async (req, res) => {
    try {
        const asset = await Asset.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!asset) return res.status(404).json({ message: 'Asset not found' });
        res.json({ message: 'Asset removed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/portfolio/update-prices - bulk update current prices
router.post('/update-prices', protect, async (req, res) => {
    const { prices } = req.body; // { SYMBOL: price, ... }
    try {
        const updates = Object.entries(prices).map(([symbol, price]) =>
            Asset.updateMany({ user: req.user._id, symbol }, { currentPrice: price })
        );
        await Promise.all(updates);
        res.json({ message: 'Prices updated' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
