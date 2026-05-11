import React, { useEffect, useState } from 'react';
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '@heroicons/react/24/outline';
import api from '../utils/api';
import { formatCurrency, formatPercent } from '../utils/formatters';

export default function Market() {
    const [indices, setIndices] = useState([]);
    const [gainersLosers, setGainersLosers] = useState({ gainers: [], losers: [] });
    const [crypto, setCrypto] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('overview');

    useEffect(() => {
        Promise.all([
            api.get('/market/indices'),
            api.get('/market/gainers-losers'),
            api.get('/market/crypto'),
        ]).then(([i, gl, c]) => {
            setIndices(i.data);
            setGainersLosers(gl.data);
            setCrypto(c.data);
        }).finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500" /></div>;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Market</h1>
                <p className="text-sm text-gray-500 dark:text-dark-text mt-0.5">Live market data and trends</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-200 dark:border-dark-border">
                {['overview', 'crypto', 'gainers'].map((t) => (
                    <button key={t} onClick={() => setTab(t)}
                        className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${tab === t ? 'border-brand-500 text-brand-500' : 'border-transparent text-gray-500 dark:text-dark-text hover:text-gray-700 dark:hover:text-gray-300'
                            }`}>
                        {t}
                    </button>
                ))}
            </div>

            {tab === 'overview' && (
                <div className="space-y-6">
                    {/* Indices */}
                    <div>
                        <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Market Indices</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                            {indices.map((idx) => (
                                <div key={idx.name} className="card">
                                    <p className="text-xs text-gray-500 dark:text-dark-text font-medium">{idx.name}</p>
                                    <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">{idx.value.toLocaleString('en-IN')}</p>
                                    <div className={`flex items-center gap-1 mt-1 text-xs font-medium ${idx.changePercent >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                        {idx.changePercent >= 0 ? <ArrowTrendingUpIcon className="w-3 h-3" /> : <ArrowTrendingDownIcon className="w-3 h-3" />}
                                        {formatPercent(idx.changePercent)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Gainers & Losers */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="card">
                            <h3 className="text-sm font-semibold text-emerald-500 mb-3 flex items-center gap-2">
                                <ArrowTrendingUpIcon className="w-4 h-4" /> Top Gainers
                            </h3>
                            <div className="space-y-2">
                                {gainersLosers.gainers.map((s) => (
                                    <div key={s.symbol} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-dark-border last:border-0">
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">{s.symbol}</p>
                                            <p className="text-xs text-gray-400">{s.name}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">{formatCurrency(s.price)}</p>
                                            <span className="badge-positive">+{s.change}%</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="card">
                            <h3 className="text-sm font-semibold text-red-500 mb-3 flex items-center gap-2">
                                <ArrowTrendingDownIcon className="w-4 h-4" /> Top Losers
                            </h3>
                            <div className="space-y-2">
                                {gainersLosers.losers.map((s) => (
                                    <div key={s.symbol} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-dark-border last:border-0">
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">{s.symbol}</p>
                                            <p className="text-xs text-gray-400">{s.name}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">{formatCurrency(s.price)}</p>
                                            <span className="badge-negative">{s.change}%</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {tab === 'crypto' && (
                <div className="card overflow-hidden p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-200 dark:border-dark-border">
                                    {['#', 'Coin', 'Price', '24h Change', 'Market Cap'].map((h) => (
                                        <th key={h} className="text-left text-xs font-medium text-gray-500 dark:text-dark-text px-4 py-3">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {crypto.map((coin, i) => (
                                    <tr key={coin.id} className="border-b border-gray-100 dark:border-dark-border/50 hover:bg-gray-50 dark:hover:bg-slate-700/30">
                                        <td className="px-4 py-3 text-gray-400 text-xs">{i + 1}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-7 h-7 bg-amber-500/10 rounded-full flex items-center justify-center text-xs font-bold text-amber-500">
                                                    {coin.symbol?.toUpperCase().slice(0, 2)}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white">{coin.name}</p>
                                                    <p className="text-xs text-gray-400 uppercase">{coin.symbol}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                                            ${coin.current_price?.toLocaleString()}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={coin.price_change_percentage_24h >= 0 ? 'badge-positive' : 'badge-negative'}>
                                                {formatPercent(coin.price_change_percentage_24h)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300 text-xs">
                                            ${(coin.market_cap / 1e9).toFixed(1)}B
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {tab === 'gainers' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="card">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">All Gainers</h3>
                        {gainersLosers.gainers.map((s) => (
                            <div key={s.symbol} className="flex justify-between items-center py-2.5 border-b border-gray-100 dark:border-dark-border last:border-0">
                                <div>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{s.symbol}</p>
                                    <p className="text-xs text-gray-400">{s.name}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(s.price)}</p>
                                    <span className="badge-positive">+{s.change}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="card">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">All Losers</h3>
                        {gainersLosers.losers.map((s) => (
                            <div key={s.symbol} className="flex justify-between items-center py-2.5 border-b border-gray-100 dark:border-dark-border last:border-0">
                                <div>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{s.symbol}</p>
                                    <p className="text-xs text-gray-400">{s.name}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(s.price)}</p>
                                    <span className="badge-negative">{s.change}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
