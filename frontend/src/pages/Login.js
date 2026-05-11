import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChartPieIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
    const [form, setForm] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await login(form.email, form.password);
            navigate('/');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    // Demo login
    const demoLogin = async () => {
        setLoading(true);
        try {
            await login('demo@assettracker.com', 'demo123');
            navigate('/');
        } catch {
            toast.error('Demo account not set up. Please register.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-dark-bg flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-brand-500 rounded-2xl mb-4">
                        <ChartPieIcon className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Asset Tracker Pro</h1>
                    <p className="text-gray-500 dark:text-dark-text mt-1">Track all your investments in one place</p>
                </div>

                <div className="card">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Sign in</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                            <input
                                type="email" required value={form.email}
                                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                                placeholder="you@example.com" className="input"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                            <input
                                type="password" required value={form.password}
                                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                                placeholder="••••••••" className="input"
                            />
                        </div>
                        <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
                            {loading ? 'Signing in...' : 'Sign in'}
                        </button>
                    </form>

                    <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200 dark:border-dark-border" /></div>
                        <div className="relative flex justify-center"><span className="bg-white dark:bg-dark-card px-2 text-xs text-gray-400">or</span></div>
                    </div>

                    <button onClick={demoLogin} disabled={loading} className="btn-secondary w-full">
                        Try Demo Account
                    </button>

                    <p className="text-center text-sm text-gray-500 dark:text-dark-text mt-4">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-brand-500 hover:text-brand-600 font-medium">Register</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
