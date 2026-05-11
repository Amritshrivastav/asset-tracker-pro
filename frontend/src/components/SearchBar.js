import React, { useState, useEffect, useRef } from 'react';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { CATEGORY_LABELS } from '../utils/formatters';

export default function SearchBar({ onClose }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const inputRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => { inputRef.current?.focus(); }, []);

    useEffect(() => {
        if (query.length < 1) { setResults([]); return; }
        const timer = setTimeout(async () => {
            setLoading(true);
            try {
                const res = await api.get(`/search?q=${query}`);
                setResults(res.data);
            } catch { setResults([]); }
            finally { setLoading(false); }
        }, 300);
        return () => clearTimeout(timer);
    }, [query]);

    const handleSelect = (asset) => {
        navigate('/portfolio', { state: { addAsset: asset } });
        onClose();
    };

    return (
        <div className="relative w-full max-w-lg">
            <div className="flex items-center gap-2 bg-gray-100 dark:bg-slate-800 rounded-lg px-3 py-2">
                <MagnifyingGlassIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search stocks, crypto, funds..."
                    className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"
                />
                {loading && <div className="w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />}
                <button onClick={onClose}><XMarkIcon className="w-4 h-4 text-gray-400" /></button>
            </div>

            {results.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl shadow-xl z-50 overflow-hidden">
                    {results.map((r) => (
                        <button
                            key={r.symbol}
                            onClick={() => handleSelect(r)}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors text-left"
                        >
                            <div className="w-8 h-8 bg-brand-500/10 rounded-lg flex items-center justify-center">
                                <span className="text-xs font-bold text-brand-500">{r.symbol.slice(0, 2)}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">{r.symbol}</p>
                                <p className="text-xs text-gray-500 dark:text-dark-text truncate">{r.name}</p>
                            </div>
                            <span className="text-xs text-gray-400 bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded">
                                {CATEGORY_LABELS[r.category] || r.category}
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
