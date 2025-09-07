import React, { useEffect, useMemo, useState } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import { List } from 'react-window';

function Items() {
  const { items, total, page, pageSize, query, loading, error, setQuery, setPage, setPageSize, fetchItems } = useData();
  const [localQuery, setLocalQuery] = useState(query);

  useEffect(() => {
    const controller = new AbortController();
    fetchItems(controller.signal, { page, pageSize, q: query }).catch(console.error);
    return () => controller.abort();
  }, [fetchItems, page, pageSize, query]);

  const totalPages = Math.max(Math.ceil(total / pageSize), 1);

  return (
    <div className="panel">
      <form
        onSubmit={(e) => { e.preventDefault(); setQuery(localQuery); setPage(1); }}
        role="search"
        aria-label="Items search"
        className="toolbar"
      >
        <label htmlFor="items-search">Search</label>
        <input
          id="items-search"
          value={localQuery}
          placeholder="Search items"
          onChange={e => setLocalQuery(e.target.value)}
          type="text"
        />
        <button type="submit" disabled={loading}>Search</button>
      </form>
      <div className="toolbar" style={{borderTop: '1px solid var(--border)'}}>
        <label htmlFor="page-size-select" style={{display: 'flex', alignItems: 'center', gap: 8}}>
          Page size:
          <select id="page-size-select" value={pageSize} onChange={e => { setPageSize(parseInt(e.target.value)); setPage(1); }}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </label>
      </div>
      <div aria-live="polite" style={{minHeight: 24}}>
        {loading && <span role="status" aria-live="polite">Loading…</span>}
        {error && (
          <span role="alert">
            {typeof error === 'string' ? error : (error?.message || 'Failed to load items')}
            <button type="button" style={{ marginLeft: 8 }} onClick={() => { const c = new AbortController(); fetchItems(c.signal, { page, pageSize, q: query }).catch(() => {}); }}>Retry</button>
          </span>
        )}
        {!loading && !error && !items.length && <span>No results</span>}
      </div>
      {loading && !items.length && (
        <div aria-hidden="true" className="list-wrap">
          {Array.from({ length: Math.min(pageSize, 10) }).map((_, i) => (
            <div key={i} className="skeleton-row">
              <div className="skeleton-avatar" />
              <div className="skeleton-line" />
            </div>
          ))}
        </div>
      )}
      {!!items.length && (
        <List
          rowCount={items.length}
          rowHeight={44}
          rowProps={{}}
          rowComponent={({ index, style, ariaAttributes }) => {
            const item = items[index];
            return (
              <div className="row" style={{ ...style }} {...ariaAttributes} aria-busy={loading ? 'true' : 'false'}>
                <Link to={'/items/' + item.id}>{item.name}</Link>
              </div>
            );
          }}
          style={{ height: 400, width: '100%' }}
        />
      )}
      <div className="pagination">
        <button type="button" aria-label="Previous page" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)}>Prev</button>
        <span>Page {page} of {totalPages} ({total} items)</span>
        <button type="button" aria-label="Next page" disabled={page >= totalPages || loading} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}

export default Items;