const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const generateToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
        expiresIn: process.env.JWT_EXPIRE || '7d',
    });

// POST /api/auth/register
router.post(
    '/register',
    [
        body('name').notEmpty().withMessage('Name is required'),
        body('email').isEmail().withMessage('Valid email required'),
        body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        const { name, email, password } = req.body;
        try {
            const exists = await User.findOne({ email });
            if (exists) return res.status(400).json({ message: 'Email already registered' });

            const user = await User.create({ name, email, password });
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                token: generateToken(user._id),
            });
        } catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
);

// POST /api/auth/login
router.post(
    '/login',
    [
        body('email').isEmail(),
        body('password').notEmpty(),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        const { email, password } = req.body;
        try {
            const user = await User.findOne({ email });
            if (!user || !(await user.matchPassword(password))) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                currency: user.currency,
                theme: user.theme,
                token: generateToken(user._id),
            });
        } catch (err) {
            res.status(500).json({ message: err.message });
        }
    }
);

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
    res.json(req.user);
});

// PUT /api/auth/preferences
router.put('/preferences', protect, async (req, res) => {
    const { currency, theme } = req.body;
    try {
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { currency, theme },
            { new: true }
        ).select('-password');
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
