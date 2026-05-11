import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
    HomeIcon, ChartPieIcon, ChartBarIcon, NewspaperIcon,
    BellIcon, MagnifyingGlassIcon, SunIcon, MoonIcon,
    ArrowRightOnRectangleIcon, Bars3Icon, XMarkIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import SearchBar from './SearchBar';

const navItems = [
    { to: '/', label: 'Dashboard', icon: HomeIcon },
    { to: '/portfolio', label: 'Portfolio', icon: ChartPieIcon },
    { to: '/market', label: 'Market', icon: ChartBarIcon },
    { to: '/news', label: 'News', icon: NewspaperIcon },
    { to: '/analytics', label: 'Analytics', icon: ChartBarIcon },
    { to: '/alerts', label: 'Alerts', icon: BellIcon },
];

export default function Layout() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showSearch, setShowSearch] = useState(false);

    const handleLogout = () => { logout(); navigate('/login'); };

    const Sidebar = ({ mobile = false }) => (
        <div className={`flex flex-col h-full ${mobile ? '' : 'w-64'}`}>
            {/* Logo */}
            <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-200 dark:border-dark-border">
                <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
                    <ChartPieIcon className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-lg text-gray-900 dark:text-white">Asset Tracker</span>
                {mobile && (
                    <button onClick={() => setSidebarOpen(false)} className="ml-auto text-gray-500">
                        <XMarkIcon className="w-5 h-5" />
                    </button>
                )}
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {navItems.map(({ to, label, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === '/'}
                        onClick={() => setSidebarOpen(false)}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                                ? 'bg-brand-500 text-white'
                                : 'text-gray-600 dark:text-dark-text hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-white'
                            }`
                        }
                    >
                        <Icon className="w-5 h-5 flex-shrink-0" />
                        {label}
                    </NavLink>
                ))}
            </nav>

            {/* User */}
            <div className="px-4 py-4 border-t border-gray-200 dark:border-dark-border">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-brand-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        {user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user?.name}</p>
                        <p className="text-xs text-gray-500 dark:text-dark-text truncate">{user?.email}</p>
                    </div>
                    <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors">
                        <ArrowRightOnRectangleIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-white overflow-hidden">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-dark-card border-r border-gray-200 dark:border-dark-border flex-shrink-0">
                <Sidebar />
            </aside>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
                    <aside className="absolute left-0 top-0 bottom-0 w-72 bg-white dark:bg-dark-card flex flex-col">
                        <Sidebar mobile />
                    </aside>
                </div>
            )}

            {/* Main */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Topbar */}
                <header className="bg-white dark:bg-dark-card border-b border-gray-200 dark:border-dark-border px-4 py-3 flex items-center gap-3">
                    <button onClick={() => setSidebarOpen(true)} className="md:hidden text-gray-500">
                        <Bars3Icon className="w-6 h-6" />
                    </button>

                    <div className="flex-1">
                        {showSearch ? (
                            <SearchBar onClose={() => setShowSearch(false)} />
                        ) : (
                            <button
                                onClick={() => setShowSearch(true)}
                                className="flex items-center gap-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-sm"
                            >
                                <MagnifyingGlassIcon className="w-4 h-4" />
                                <span className="hidden sm:inline">Search assets...</span>
                            </button>
                        )}
                    </div>

                    <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 dark:text-gray-400 transition-colors">
                        {theme === 'dark' ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
                    </button>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-4 md:p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
