import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchItems = useCallback(async (signal, overrides = {}) => {
    try {
      setLoading(true);
      setError(null);
      const currentPage = overrides.page ?? page;
      const currentPageSize = overrides.pageSize ?? pageSize;
      const currentQuery = overrides.q ?? query;
      const params = new URLSearchParams();
      if (currentQuery) params.set('q', currentQuery);
      if (currentPage) params.set('page', String(currentPage));
      if (currentPageSize) params.set('pageSize', String(currentPageSize));
      const res = await fetch('http://localhost:3001/api/items?' + params.toString(), { signal });
      if (!res.ok) {
        const text = await res.text();
        throw new Error((() => { try { return JSON.parse(text).error || text } catch { return text || 'Request failed' } })());
      }
      const json = await res.json();
      if (Array.isArray(json)) {
        // Back-compat path (no pagination info)
        setItems(json);
        setTotal(json.length);
      } else {
        setItems(json.items || []);
        setTotal(json.total || 0);
        setPage(json.page || 1);
        setPageSize(json.pageSize || 10);
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, query]);

  return (
    <DataContext.Provider value={{ items, total, page, pageSize, query, loading, error, setQuery, setPage, setPageSize, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);