import React, { useEffect, useState } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS, CategoryScale, LinearScale, PointElement,
    LineElement, BarElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { usePortfolio } from '../hooks/usePortfolio';
import api from '../utils/api';
import { formatCurrency, formatPercent, CATEGORY_COLORS, CATEGORY_LABELS } from '../utils/formatters';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const PERIODS = ['1W', '1M', '3M', '1Y'];

export default function Analytics() {
    const { assets, summary, categoryBreakdown } = usePortfolio();
    const [period, setPeriod] = useState('1M');
    const [history, setHistory] = useState([]);
    const [selectedSymbol, setSelectedSymbol] = useState('');

    useEffect(() => {
        if (assets.length > 0) {
            const sym = selectedSymbol || assets[0]?.symbol;
            if (sym) {
                api.get(`/market/history/${sym}?period=${period}`)
                    .then((r) => setHistory(r.data.history))
                    .catch(() => { });
            }
        }
    }, [period, selectedSymbol, assets]);

    const lineData = {
        labels: history.map((h) => h.date),
        datasets: [{
            label: 'Price',
            data: history.map((h) => h.close),
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59,130,246,0.08)',
            borderWidth: 2,
            pointRadius: 0,
            fill: true,
            tension: 0.4,
        }],
    };

    const lineOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } },
        scales: {
            x: { grid: { display: false }, ticks: { color: '#94a3b8', maxTicksLimit: 6, font: { size: 10 } } },
            y: { grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: '#94a3b8', font: { size: 10 } } },
        },
    };

    // Category bar chart
    const barData = {
        labels: Object.keys(categoryBreakdown).map((k) => CATEGORY_LABELS[k] || k),
        datasets: [{
            label: 'Value (₹)',
            data: Object.values(categoryBreakdown),
            backgroundColor: Object.keys(categoryBreakdown).map((k) => CATEGORY_COLORS[k] || '#6b7280'),
            borderRadius: 6,
        }],
    };

    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 11 } } },
            y: { grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: '#94a3b8', font: { size: 10 } } },
        },
    };

    // Volatility (simple std dev of returns)
    const calcVolatility = () => {
        if (history.length < 2) return 0;
        const returns = history.slice(1).map((h, i) => (h.close - history[i].close) / history[i].close);
        const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
        const variance = returns.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / returns.length;
        return (Math.sqrt(variance) * Math.sqrt(252) * 100).toFixed(2);
    };

    // AI Insight
    const getInsight = () => {
        const entries = Object.entries(categoryBreakdown);
        if (entries.length === 0) return 'Add assets to get AI insights about your portfolio.';
        const total = Object.values(categoryBreakdown).reduce((a, b) => a + b, 0);
        const top = entries.sort((a, b) => b[1] - a[1])[0];
        const topPct = ((top[1] / total) * 100).toFixed(0);
        const label = CATEGORY_LABELS[top[0]] || top[0];
        if (topPct > 60) return `⚠️ Your portfolio is heavily concentrated in ${label} (${topPct}%). Consider diversifying to reduce risk.`;
        if (topPct > 40) return `📊 ${label} dominates your portfolio at ${topPct}%. Moderate diversification — consider adding more asset classes.`;
        return `✅ Your portfolio looks well-diversified. ${label} is your largest holding at ${topPct}%.`;
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics</h1>
                <p className="text-sm text-gray-500 dark:text-dark-text mt-0.5">Performance insights and risk analysis</p>
            </div>

            {/* AI Insight */}
            <div className="card bg-gradient-to-r from-brand-500/10 to-purple-500/10 border-brand-500/20">
                <p className="text-xs font-semibold text-brand-500 mb-1">AI INSIGHT</p>
                <p className="text-sm text-gray-800 dark:text-gray-200">{getInsight()}</p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Total Return', value: formatPercent(summary.profitLossPercent || 0), positive: (summary.profitLossPercent || 0) >= 0 },
                    { label: 'Annualized Vol', value: `${calcVolatility()}%`, neutral: true },
                    {
                        label: 'Best Asset', value: assets.length > 0 ? assets.reduce((a, b) => {
                            const aRet = (a.currentPrice - a.buyPrice) / a.buyPrice;
                            const bRet = (b.currentPrice - b.buyPrice) / b.buyPrice;
                            return aRet > bRet ? a : b;
                        }, assets[0])?.symbol || '-' : '-', neutral: true
                    },
                    { label: 'Asset Count', value: assets.length, neutral: true },
                ].map((m) => (
                    <div key={m.label} className="card text-center">
                        <p className="text-xs text-gray-500 dark:text-dark-text">{m.label}</p>
                        <p className={`text-xl font-bold mt-1 ${m.neutral ? 'text-gray-900 dark:text-white' : m.positive ? 'text-emerald-500' : 'text-red-500'}`}>
                            {m.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Price History Chart */}
            <div className="card">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Price History</h3>
                        <select
                            value={selectedSymbol || assets[0]?.symbol || ''}
                            onChange={(e) => setSelectedSymbol(e.target.value)}
                            className="input mt-1 text-xs py-1 w-auto"
                        >
                            {assets.map((a) => <option key={a._id} value={a.symbol}>{a.symbol} - {a.name}</option>)}
                        </select>
                    </div>
                    <div className="flex gap-1">
                        {PERIODS.map((p) => (
                            <button key={p} onClick={() => setPeriod(p)}
                                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${period === p ? 'bg-brand-500 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300'
                                    }`}>
                                {p}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="h-64">
                    {history.length > 0 ? <Line data={lineData} options={lineOptions} /> : (
                        <div className="flex items-center justify-center h-full text-gray-400 text-sm">No data available</div>
                    )}
                </div>
            </div>

            {/* Category Breakdown Bar */}
            <div className="card">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Portfolio by Category</h3>
                <div className="h-52">
                    {Object.keys(categoryBreakdown).length > 0 ? (
                        <Bar data={barData} options={barOptions} />
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-400 text-sm">No assets to display</div>
                    )}
                </div>
            </div>

            {/* Asset Performance Table */}
            <div className="card overflow-hidden p-0">
                <div className="px-4 py-3 border-b border-gray-200 dark:border-dark-border">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Asset Performance</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-dark-border">
                                {['Asset', 'Category', 'Invested', 'Current Value', 'P&L', 'Return'].map((h) => (
                                    <th key={h} className="text-left text-xs font-medium text-gray-500 dark:text-dark-text px-4 py-3">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {assets.map((a) => {
                                const invested = a.quantity * a.buyPrice;
                                const current = a.quantity * a.currentPrice;
                                const pl = current - invested;
                                const ret = invested > 0 ? (pl / invested) * 100 : 0;
                                return (
                                    <tr key={a._id} className="border-b border-gray-100 dark:border-dark-border/50 hover:bg-gray-50 dark:hover:bg-slate-700/30">
                                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{a.symbol}</td>
                                        <td className="px-4 py-3 text-xs text-gray-500">{CATEGORY_LABELS[a.category]}</td>
                                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{formatCurrency(invested)}</td>
                                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{formatCurrency(current)}</td>
                                        <td className={`px-4 py-3 font-medium ${pl >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                            {pl >= 0 ? '+' : ''}{formatCurrency(pl)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={ret >= 0 ? 'badge-positive' : 'badge-negative'}>{formatPercent(ret)}</span>
                                        </td>
                                    </tr>
                                );
                            })}
                            {assets.length === 0 && (
                                <tr><td colSpan={6} className="text-center py-8 text-gray-400 text-sm">No assets to analyze</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
