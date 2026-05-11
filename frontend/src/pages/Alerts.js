import React, { useEffect, useState } from 'react';
import { PlusIcon, TrashIcon, BellIcon, BellSlashIcon } from '@heroicons/react/24/outline';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { formatDate } from '../utils/formatters';

const ALERT_TYPES = [
    { value: 'price_above', label: 'Price Above' },
    { value: 'price_below', label: 'Price Below' },
    { value: 'news', label: 'News Alert' },
];

export default function Alerts() {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ symbol: '', type: 'price_above', value: '' });

    const fetchAlerts = async () => {
        try {
            const res = await api.get('/alerts');
            setAlerts(res.data);
        } catch { toast.error('Failed to load alerts'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchAlerts(); }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            await api.post('/alerts', form);
            toast.success('Alert created!');
            setShowForm(false);
            setForm({ symbol: '', type: 'price_above', value: '' });
            fetchAlerts();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create alert');
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/alerts/${id}`);
            toast.success('Alert removed');
            fetchAlerts();
        } catch { toast.error('Failed to remove alert'); }
    };

    const handleToggle = async (id) => {
        try {
            await api.put(`/alerts/${id}/toggle`);
            fetchAlerts();
        } catch { toast.error('Failed to toggle alert'); }
    };

    if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500" /></div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Alerts</h1>
                    <p className="text-sm text-gray-500 dark:text-dark-text mt-0.5">Get notified when prices hit your targets</p>
                </div>
                <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
                    <PlusIcon className="w-4 h-4" /> New Alert
                </button>
            </div>

            {/* Add Alert Form */}
            {showForm && (
                <div className="card">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Create Alert</h3>
                    <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-dark-text mb-1">Symbol</label>
                            <input
                                value={form.symbol} onChange={(e) => setForm((f) => ({ ...f, symbol: e.target.value }))}
                                required placeholder="e.g. RELIANCE" className="input uppercase"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-dark-text mb-1">Alert Type</label>
                            <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} className="input">
                                {ALERT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-dark-text mb-1">
                                {form.type === 'news' ? 'Keyword (optional)' : 'Target Price (₹)'}
                            </label>
                            <input
                                value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
                                type={form.type === 'news' ? 'text' : 'number'}
                                placeholder={form.type === 'news' ? 'e.g. earnings' : '0.00'}
                                className="input"
                            />
                        </div>
                        <div className="flex items-end gap-2">
                            <button type="submit" className="btn-primary flex-1">Create</button>
                            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Alerts List */}
            {alerts.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                    <BellIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">No alerts set up yet</p>
                    <button onClick={() => setShowForm(true)} className="text-brand-500 text-sm mt-1 hover:underline">
                        Create your first alert
                    </button>
                </div>
            ) : (
                <div className="space-y-3">
                    {alerts.map((alert) => (
                        <div key={alert._id} className={`card flex items-center gap-4 ${!alert.active ? 'opacity-50' : ''}`}>
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${alert.active ? 'bg-brand-500/10' : 'bg-gray-100 dark:bg-slate-700'
                                }`}>
                                {alert.active
                                    ? <BellIcon className="w-5 h-5 text-brand-500" />
                                    : <BellSlashIcon className="w-5 h-5 text-gray-400" />
                                }
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-semibold text-gray-900 dark:text-white">{alert.symbol}</span>
                                    <span className="text-xs bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">
                                        {ALERT_TYPES.find((t) => t.value === alert.type)?.label || alert.type}
                                    </span>
                                    {alert.value && (
                                        <span className="text-xs text-brand-500 font-medium">
                                            {alert.type === 'news' ? `"${alert.value}"` : `₹${alert.value}`}
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-gray-400 mt-0.5">Created {formatDate(alert.createdAt)}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handleToggle(alert._id)}
                                    className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${alert.active
                                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-200'
                                            : 'bg-gray-100 dark:bg-slate-700 text-gray-500 hover:bg-gray-200'
                                        }`}
                                >
                                    {alert.active ? 'Active' : 'Paused'}
                                </button>
                                <button
                                    onClick={() => handleDelete(alert._id)}
                                    className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                                >
                                    <TrashIcon className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
