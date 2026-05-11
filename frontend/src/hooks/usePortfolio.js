import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

export const usePortfolio = () => {
    const [data, setData] = useState({ assets: [], summary: {}, categoryBreakdown: {} });
    const [loading, setLoading] = useState(true);

    const fetchPortfolio = useCallback(async () => {
        try {
            setLoading(true);
            const res = await api.get('/portfolio');
            setData(res.data);
        } catch (err) {
            toast.error('Failed to load portfolio');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchPortfolio(); }, [fetchPortfolio]);

    const addAsset = async (assetData) => {
        const res = await api.post('/portfolio', assetData);
        await fetchPortfolio();
        return res.data;
    };

    const updateAsset = async (id, assetData) => {
        const res = await api.put(`/portfolio/${id}`, assetData);
        await fetchPortfolio();
        return res.data;
    };

    const deleteAsset = async (id) => {
        await api.delete(`/portfolio/${id}`);
        await fetchPortfolio();
    };

    return { ...data, loading, refetch: fetchPortfolio, addAsset, updateAsset, deleteAsset };
};
