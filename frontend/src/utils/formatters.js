export const formatCurrency = (value, currency = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
};

export const formatNumber = (value, decimals = 2) => {
    return new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(value);
};

export const formatPercent = (value) => {
    const num = parseFloat(value);
    return `${num >= 0 ? '+' : ''}${num.toFixed(2)}%`;
};

export const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
    });
};

export const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
};

export const CATEGORY_COLORS = {
    stocks: '#3b82f6',
    mutual_funds: '#8b5cf6',
    crypto: '#f59e0b',
    gold: '#eab308',
    real_estate: '#10b981',
    cash: '#6b7280',
};

export const CATEGORY_LABELS = {
    stocks: 'Stocks',
    mutual_funds: 'Mutual Funds',
    crypto: 'Crypto',
    gold: 'Gold',
    real_estate: 'Real Estate',
    cash: 'Cash',
};
