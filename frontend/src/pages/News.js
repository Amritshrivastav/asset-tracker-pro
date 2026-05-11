import React, { useEffect, useState } from 'react';
import { MagnifyingGlassIcon, NewspaperIcon } from '@heroicons/react/24/outline';
import api from '../utils/api';
import { CATEGORY_LABELS, timeAgo } from '../utils/formatters';

const CATEGORIES = [{ value: 'all', label: 'All' }, ...Object.entries(CATEGORY_LABELS).map(([v, l]) => ({ value: v, label: l }))];

export default function News() {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [category, setCategory] = useState('all');
    const [search, setSearch] = useState('');

    useEffect(() => {
        setLoading(true);
        const params = new URLSearchParams();
        if (category !== 'all') params.set('category', category);
        if (search) params.set('q', search);
        api.get(`/news?${params}`).then((r) => setNews(r.data)).finally(() => setLoading(false));
    }, [category, search]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">News & Updates</h1>
                <p className="text-sm text-gray-500 dark:text-dark-text mt-0.5">Financial news filtered for your portfolio</p>
            </div>

            {/* Search + Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search news..."
                        className="input pl-9"
                    />
                </div>
                <div className="flex gap-2 overflow-x-auto">
                    {CATEGORIES.map((c) => (
                        <button key={c.value} onClick={() => setCategory(c.value)}
                            className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${category === c.value ? 'bg-brand-500 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                                }`}>
                            {c.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* News Grid */}
            {loading ? (
                <div className="flex items-center justify-center h-48"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500" /></div>
            ) : news.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                    <NewspaperIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No news found</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {news.map((n) => (
                        <a key={n.id} href={n.url} target="_blank" rel="noreferrer"
                            className="card hover:shadow-md transition-shadow group cursor-pointer">
                            {n.imageUrl && (
                                <img src={n.imageUrl} alt="" className="w-full h-36 object-cover rounded-lg mb-3" onError={(e) => e.target.style.display = 'none'} />
                            )}
                            <div className="flex items-start justify-between gap-2 mb-2">
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${n.sentiment === 'positive' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' :
                                        n.sentiment === 'negative' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
                                            'bg-gray-100 dark:bg-slate-700 text-gray-500'
                                    }`}>{n.sentiment}</span>
                                <span className="text-xs text-gray-400 bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">
                                    {CATEGORY_LABELS[n.category] || n.category}
                                </span>
                            </div>
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-brand-500 transition-colors line-clamp-2 mb-2">
                                {n.title}
                            </h3>
                            {n.description && (
                                <p className="text-xs text-gray-500 dark:text-dark-text line-clamp-2 mb-3">{n.description}</p>
                            )}
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                <span className="font-medium">{n.source}</span>
                                <span>•</span>
                                <span>{timeAgo(n.publishedAt)}</span>
                            </div>
                        </a>
                    ))}
                </div>
            )}
        </div>
    );
}
