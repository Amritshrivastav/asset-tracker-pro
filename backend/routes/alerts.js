const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// GET /api/alerts
router.get('/', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        res.json(user.alerts);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/alerts
router.post('/', protect, async (req, res) => {
    const { symbol, type, value } = req.body;
    try {
        const user = await User.findById(req.user._id);
        user.alerts.push({ symbol: symbol.toUpperCase(), type, value });
        await user.save();
        res.status(201).json(user.alerts);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE /api/alerts/:alertId
router.delete('/:alertId', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        user.alerts = user.alerts.filter((a) => a._id.toString() !== req.params.alertId);
        await user.save();
        res.json({ message: 'Alert removed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/alerts/:alertId/toggle
router.put('/:alertId/toggle', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const alert = user.alerts.id(req.params.alertId);
        if (!alert) return res.status(404).json({ message: 'Alert not found' });
        alert.active = !alert.active;
        await user.save();
        res.json(alert);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
