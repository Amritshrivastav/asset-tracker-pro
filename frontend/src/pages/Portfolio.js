import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { PlusIcon, PencilIcon, TrashIcon, FunnelIcon } from '@heroicons/react/24/outline';
import { usePortfolio } from '../hooks/usePortfolio';
import AssetModal from '../components/AssetModal';
import { formatCurrency, formatPercent, CATEGORY_COLORS, CATEGORY_LABELS } from '../utils/formatters';
import toast from 'react-hot-toast';

const FILTERS = [{ value: 'all', label: 'All' }, ...Object.entries(CATEGORY_LABELS).map(([v, l]) => ({ value: v, label: l }))];

export default function Portfolio() {
    const { assets, summary, loading, addAsset, updateAsset, deleteAsset } = usePortfolio();
    const [modalOpen, setModalOpen] = useState(false);
    const [editAsset, setEditAsset] = useState(null);
    const [prefill, setPrefill] = useState(null);
    const [filter, setFilter] = useState('all');
    const location = useLocation();

    useEffect(() => {
        if (location.state?.addAsset) {
            setPrefill(location.state.addAsset);
            setModalOpen(true);
        }
    }, [location.state]);

    const filtered = filter === 'all' ? assets : assets.filter((a) => a.category === filter);

    const handleAdd = async (data) => {
        try {
            await addAsset(data);
            toast.success('Asset added!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to add asset');
            throw err;
        }
    };

    const handleEdit = async (data) => {
        try {
            await updateAsset(editAsset._id, data);
            toast.success('Asset updated!');
        } catch (err) {
            toast.error('Failed to update asset');
            throw err;
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Remove this asset?')) return;
        try {
            await deleteAsset(id);
            toast.success('Asset removed');
        } catch {
            toast.error('Failed to remove asset');
        }
    };

    const openEdit = (asset) => { setEditAsset(asset); setPrefill(null); setModalOpen(true); };
    const openAdd = () => { setEditAsset(null); setPrefill(null); setModalOpen(true); };

    if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500" /></div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Portfolio</h1>
                    <p className="text-sm text-gray-500 dark:text-dark-text mt-0.5">{assets.length} assets tracked</p>
                </div>
                <button onClick={openAdd} className="btn-primary flex items-center gap-2">
                    <PlusIcon className="w-4 h-4" /> Add Asset
                </button>
            </div>

            {/* Summary Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Total Value', value: formatCurrency(summary.totalCurrent || 0) },
                    { label: 'Invested', value: formatCurrency(summary.totalInvested || 0) },
                    { label: 'P&L', value: formatCurrency(Math.abs(summary.profitLoss || 0)), positive: (summary.profitLoss || 0) >= 0 },
                    { label: 'Returns', value: formatPercent(summary.profitLossPercent || 0), positive: (summary.profitLossPercent || 0) >= 0 },
                ].map((s) => (
                    <div key={s.label} className="card text-center">
                        <p className="text-xs text-gray-500 dark:text-dark-text">{s.label}</p>
                        <p className={`text-lg font-bold mt-0.5 ${s.positive === true ? 'text-emerald-500' : s.positive === false ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}>
                            {s.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Filter */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <FunnelIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                {FILTERS.map((f) => (
                    <button
                        key={f.value}
                        onClick={() => setFilter(f.value)}
                        className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === f.value ? 'bg-brand-500 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                            }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {/* Assets Table */}
            <div className="card overflow-hidden p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-200 dark:border-dark-border">
                                {['Asset', 'Category', 'Qty', 'Buy Price', 'Current', 'Value', 'P&L', 'Return', ''].map((h) => (
                                    <th key={h} className="text-left text-xs font-medium text-gray-500 dark:text-dark-text px-4 py-3 whitespace-nowrap">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((asset) => {
                                const value = asset.quantity * asset.currentPrice;
                                const invested = asset.quantity * asset.buyPrice;
                                const pl = value - invested;
                                const plPct = invested > 0 ? (pl / invested) * 100 : 0;
                                return (
                                    <tr key={asset._id} className="border-b border-gray-100 dark:border-dark-border/50 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                                                    style={{ backgroundColor: CATEGORY_COLORS[asset.category] }}>
                                                    {asset.symbol.slice(0, 2)}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white">{asset.symbol}</p>
                                                    <p className="text-xs text-gray-400 truncate max-w-[120px]">{asset.name}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[asset.category] + '20', color: CATEGORY_COLORS[asset.category] }}>
                                                {CATEGORY_LABELS[asset.category]}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{asset.quantity}</td>
                                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{formatCurrency(asset.buyPrice)}</td>
                                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{formatCurrency(asset.currentPrice)}</td>
                                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{formatCurrency(value)}</td>
                                        <td className={`px-4 py-3 font-medium ${pl >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                            {pl >= 0 ? '+' : ''}{formatCurrency(pl)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={plPct >= 0 ? 'badge-positive' : 'badge-negative'}>
                                                {formatPercent(plPct)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1">
                                                <button onClick={() => openEdit(asset)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg text-gray-400 hover:text-brand-500 transition-colors">
                                                    <PencilIcon className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDelete(asset._id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-gray-400 hover:text-red-500 transition-colors">
                                                    <TrashIcon className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {filtered.length === 0 && (
                                <tr><td colSpan={9} className="text-center py-12 text-gray-400">
                                    <p>No assets found</p>
                                    <button onClick={openAdd} className="text-brand-500 text-sm mt-1 hover:underline">Add your first asset</button>
                                </td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <AssetModal
                isOpen={modalOpen}
                onClose={() => { setModalOpen(false); setEditAsset(null); setPrefill(null); }}
                onSubmit={editAsset ? handleEdit : handleAdd}
                initialData={editAsset}
                prefill={prefill}
            />
        </div>
    );
}
