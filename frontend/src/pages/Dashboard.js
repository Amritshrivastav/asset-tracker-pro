import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    BanknotesIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon, ChartPieIcon,
} from '@heroicons/react/24/outline';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { usePortfolio } from '../hooks/usePortfolio';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import api from '../utils/api';
import { formatCurrency, formatPercent, CATEGORY_COLORS, CATEGORY_LABELS, timeAgo } from '../utils/formatters';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Dashboard() {
    const { user } = useAuth();
    const { assets, summary, categoryBreakdown, loading } = usePortfolio();
    const [indices, setIndices] = useState([]);
    const [news, setNews] = useState([]);
    const [gainersLosers, setGainersLosers] = useState({ gainers: [], losers: [] });

    useEffect(() => {
        api.get('/market/indices').then((r) => setIndices(r.data)).catch(() => { });
        api.get('/news?category=all').then((r) => setNews(r.data.slice(0, 4))).catch(() => { });
        api.get('/market/gainers-losers').then((r) => setGainersLosers(r.data)).catch(() => { });
    }, []);

    const pieData = {
        labels: Object.keys(categoryBreakdown).map((k) => CATEGORY_LABELS[k] || k),
        datasets: [{
            data: Object.values(categoryBreakdown),
            backgroundColor: Object.keys(categoryBreakdown).map((k) => CATEGORY_COLORS[k] || '#6b7280'),
            borderWidth: 0,
            hoverOffset: 4,
        }],
    };

    const pieOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'right', labels: { color: '#94a3b8', font: { size: 11 }, padding: 12 } },
            tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${formatCurrency(ctx.raw)}` } },
        },
        cutout: '65%',
    };

    const isProfit = (summary.profitLoss || 0) >= 0;

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500" />
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Greeting */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
                </h1>
                <p className="text-gray-500 dark:text-dark-text text-sm mt-1">Here's your portfolio overview</p>
            </div>

            {/* Market Indices Ticker */}
            <div className="flex gap-4 overflow-x-auto pb-1 scrollbar-hide">
                {indices.map((idx) => (
                    <div key={idx.name} className="flex-shrink-0 card py-2 px-4 min-w-[160px]">
                        <p className="text-xs text-gray-500 dark:text-dark-text">{idx.name}</p>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">{idx.value.toLocaleString('en-IN')}</p>
                        <p className={`text-xs font-medium ${idx.changePercent >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                            {formatPercent(idx.changePercent)}
                        </p>
                    </div>
                ))}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="Total Value"
                    value={formatCurrency(summary.totalCurrent || 0)}
                    icon={BanknotesIcon}
                />
                <StatCard
                    title="Invested"
                    value={formatCurrency(summary.totalInvested || 0)}
                    icon={ChartPieIcon}
                    iconColor="text-purple-500"
                    iconBg="bg-purple-500/10"
                />
                <StatCard
                    title="Profit / Loss"
                    value={formatCurrency(Math.abs(summary.profitLoss || 0))}
                    sub={`${isProfit ? '▲' : '▼'} ${Math.abs(summary.profitLossPercent || 0)}%`}
                    subPositive={isProfit}
                    icon={isProfit ? ArrowTrendingUpIcon : ArrowTrendingDownIcon}
                    iconColor={isProfit ? 'text-emerald-500' : 'text-red-500'}
                    iconBg={isProfit ? 'bg-emerald-500/10' : 'bg-red-500/10'}
                />
                <StatCard
                    title="Assets"
                    value={assets.length}
                    sub="across all categories"
                    icon={ChartPieIcon}
                    iconColor="text-amber-500"
                    iconBg="bg-amber-500/10"
                />
            </div>

            {/* Portfolio Allocation + Top Assets */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie Chart */}
                <div className="card">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Asset Allocation</h3>
                    {Object.keys(categoryBreakdown).length > 0 ? (
                        <div className="h-52">
                            <Doughnut data={pieData} options={pieOptions} />
                        </div>
                    ) : (
                        <div className="h-52 flex flex-col items-center justify-center text-gray-400">
                            <ChartPieIcon className="w-12 h-12 mb-2 opacity-30" />
                            <p className="text-sm">No assets yet</p>
                            <Link to="/portfolio" className="text-brand-500 text-sm mt-1 hover:underline">Add your first asset →</Link>
                        </div>
                    )}
                </div>

                {/* Top Holdings */}
                <div className="card">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Top Holdings</h3>
                        <Link to="/portfolio" className="text-xs text-brand-500 hover:underline">View all</Link>
                    </div>
                    <div className="space-y-3">
                        {assets.slice(0, 5).map((asset) => {
                            const value = asset.quantity * asset.currentPrice;
                            const pl = value - asset.quantity * asset.buyPrice;
                            const plPct = asset.quantity * asset.buyPrice > 0 ? (pl / (asset.quantity * asset.buyPrice)) * 100 : 0;
                            return (
                                <div key={asset._id} className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                                        style={{ backgroundColor: CATEGORY_COLORS[asset.category] }}>
                                        {asset.symbol.slice(0, 2)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{asset.symbol}</p>
                                        <p className="text-xs text-gray-500 dark:text-dark-text">{asset.quantity} units</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">{formatCurrency(value)}</p>
                                        <p className={`text-xs font-medium ${plPct >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                            {formatPercent(plPct)}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                        {assets.length === 0 && (
                            <p className="text-sm text-gray-400 text-center py-4">No assets in portfolio</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Gainers / Losers + News */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Gainers & Losers */}
                <div className="card">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Top Movers</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs text-emerald-500 font-medium mb-2 flex items-center gap-1">
                                <ArrowTrendingUpIcon className="w-3 h-3" /> Gainers
                            </p>
                            {gainersLosers.gainers.slice(0, 4).map((s) => (
                                <div key={s.symbol} className="flex justify-between items-center py-1.5 border-b border-gray-100 dark:border-dark-border last:border-0">
                                    <span className="text-xs font-medium text-gray-900 dark:text-white">{s.symbol}</span>
                                    <span className="badge-positive">{s.change > 0 ? '+' : ''}{s.change}%</span>
                                </div>
                            ))}
                        </div>
                        <div>
                            <p className="text-xs text-red-500 font-medium mb-2 flex items-center gap-1">
                                <ArrowTrendingDownIcon className="w-3 h-3" /> Losers
                            </p>
                            {gainersLosers.losers.slice(0, 4).map((s) => (
                                <div key={s.symbol} className="flex justify-between items-center py-1.5 border-b border-gray-100 dark:border-dark-border last:border-0">
                                    <span className="text-xs font-medium text-gray-900 dark:text-white">{s.symbol}</span>
                                    <span className="badge-negative">{s.change}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* News */}
                <div className="card">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Latest News</h3>
                        <Link to="/news" className="text-xs text-brand-500 hover:underline">View all</Link>
                    </div>
                    <div className="space-y-3">
                        {news.map((n) => (
                            <a key={n.id} href={n.url} target="_blank" rel="noreferrer"
                                className="block hover:bg-gray-50 dark:hover:bg-slate-700/50 rounded-lg p-2 -mx-2 transition-colors">
                                <p className="text-sm text-gray-900 dark:text-white font-medium line-clamp-2">{n.title}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs text-gray-400">{n.source}</span>
                                    <span className="text-xs text-gray-300 dark:text-slate-600">•</span>
                                    <span className="text-xs text-gray-400">{timeAgo(n.publishedAt)}</span>
                                    <span className={`ml-auto text-xs px-1.5 py-0.5 rounded ${n.sentiment === 'positive' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' :
                                            n.sentiment === 'negative' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
                                                'bg-gray-100 dark:bg-slate-700 text-gray-500'
                                        }`}>{n.sentiment}</span>
                                </div>
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
