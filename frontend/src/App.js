import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Portfolio from './pages/Portfolio';
import Market from './pages/Market';
import News from './pages/News';
import Analytics from './pages/Analytics';
import Alerts from './pages/Alerts';

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <div className="flex items-center justify-center h-screen bg-dark-bg"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-500" /></div>;
    return user ? children : <Navigate to="/login" />;
};

export default function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <Router>
                    <Toaster position="top-right" toastOptions={{ className: 'dark:bg-dark-card dark:text-white' }} />
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
                            <Route index element={<Dashboard />} />
                            <Route path="portfolio" element={<Portfolio />} />
                            <Route path="market" element={<Market />} />
                            <Route path="news" element={<News />} />
                            <Route path="analytics" element={<Analytics />} />
                            <Route path="alerts" element={<Alerts />} />
                        </Route>
                    </Routes>
                </Router>
            </AuthProvider>
        </ThemeProvider>
    );
}
