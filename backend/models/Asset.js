const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        name: { type: String, required: true },
        symbol: { type: String, required: true, uppercase: true },
        category: {
            type: String,
            required: true,
            enum: ['stocks', 'mutual_funds', 'crypto', 'gold', 'real_estate', 'cash'],
        },
        quantity: { type: Number, required: true, min: 0 },
        buyPrice: { type: Number, required: true, min: 0 },
        currentPrice: { type: Number, default: 0 },
        currency: { type: String, default: 'INR' },
        notes: { type: String },
        purchaseDate: { type: Date, default: Date.now },
        // For real estate / manual assets
        isManual: { type: Boolean, default: false },
    },
    { timestamps: true }
);

// Virtual: current value
assetSchema.virtual('currentValue').get(function () {
    return this.quantity * this.currentPrice;
});

// Virtual: invested value
assetSchema.virtual('investedValue').get(function () {
    return this.quantity * this.buyPrice;
});

// Virtual: profit/loss
assetSchema.virtual('profitLoss').get(function () {
    return this.currentValue - this.investedValue;
});

// Virtual: profit/loss %
assetSchema.virtual('profitLossPercent').get(function () {
    if (this.investedValue === 0) return 0;
    return ((this.profitLoss / this.investedValue) * 100).toFixed(2);
});

assetSchema.set('toJSON', { virtuals: true });
assetSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Asset', assetSchema);
