import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export default function useProductSearch(params = {}, reloadKey = 0) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const q = typeof params.q === 'string' ? params.q.trim() : '';
  const category = params.category || '';
  const status = params.status || '';
  const page = params.page || 1;
  const limit = params.limit || 10;

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      const query = { page, limit };
      if (q) query.q = q;
      if (category) query.category = category;
      if (status) query.status = status;

      try {
        const res = await api.get('/products', {
          params: query,
          signal: controller.signal,
        });
        if (!cancelled) {
          setData(res.data.data);
          setTotal(res.data.total);
          setLoading(false);
        }
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted || cancelled) {
          return;
        }
        setError(err.response?.data?.message || err.message || 'Có lỗi xảy ra');
        setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadKey]);

  return { data, total, loading, error };
}
