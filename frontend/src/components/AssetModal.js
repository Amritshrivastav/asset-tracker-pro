import React, { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { CATEGORY_LABELS } from '../utils/formatters';

const CATEGORIES = Object.entries(CATEGORY_LABELS);

const defaultForm = {
    name: '', symbol: '', category: 'stocks',
    quantity: '', buyPrice: '', currentPrice: '',
    notes: '', purchaseDate: new Date().toISOString().split('T')[0],
};

export default function AssetModal({ isOpen, onClose, onSubmit, initialData, prefill }) {
    const [form, setForm] = useState(defaultForm);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (initialData) {
            setForm({
                ...defaultForm,
                ...initialData,
                purchaseDate: initialData.purchaseDate
                    ? new Date(initialData.purchaseDate).toISOString().split('T')[0]
                    : defaultForm.purchaseDate,
            });
        } else if (prefill) {
            setForm({ ...defaultForm, name: prefill.name, symbol: prefill.symbol, category: prefill.category });
        } else {
            setForm(defaultForm);
        }
    }, [initialData, prefill, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onSubmit({
                ...form,
                quantity: parseFloat(form.quantity),
                buyPrice: parseFloat(form.buyPrice),
                currentPrice: parseFloat(form.currentPrice || form.buyPrice),
            });
            onClose();
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={onClose} />
            <div className="relative bg-white dark:bg-dark-card rounded-2xl w-full max-w-md shadow-2xl">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-dark-border">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {initialData ? 'Edit Asset' : 'Add Asset'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                        <XMarkIcon className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-dark-text mb-1">Symbol *</label>
                            <input name="symbol" value={form.symbol} onChange={handleChange} required placeholder="e.g. RELIANCE" className="input uppercase" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-dark-text mb-1">Category *</label>
                            <select name="category" value={form.category} onChange={handleChange} className="input">
                                {CATEGORIES.map(([val, label]) => (
                                    <option key={val} value={val}>{label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-dark-text mb-1">Asset Name *</label>
                        <input name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Reliance Industries" className="input" />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-dark-text mb-1">Quantity *</label>
                            <input name="quantity" type="number" step="any" min="0" value={form.quantity} onChange={handleChange} required placeholder="0" className="input" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-dark-text mb-1">Buy Price *</label>
                            <input name="buyPrice" type="number" step="any" min="0" value={form.buyPrice} onChange={handleChange} required placeholder="0.00" className="input" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-dark-text mb-1">Current Price</label>
                            <input name="currentPrice" type="number" step="any" min="0" value={form.currentPrice} onChange={handleChange} placeholder="Same as buy" className="input" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-dark-text mb-1">Purchase Date</label>
                            <input name="purchaseDate" type="date" value={form.purchaseDate} onChange={handleChange} className="input" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-600 dark:text-dark-text mb-1">Notes</label>
                        <textarea name="notes" value={form.notes} onChange={handleChange} rows={2} placeholder="Optional notes..." className="input resize-none" />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
                        <button type="submit" disabled={loading} className="btn-primary flex-1 disabled:opacity-50">
                            {loading ? 'Saving...' : initialData ? 'Update' : 'Add Asset'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
