import React, { useState, useEffect, useCallback } from 'react';
import { storeAPI } from '../services/api';
import { toast } from 'react-toastify';
import { SearchIcon, SortIcon, StarDisplay, StarPicker, CloseBtn } from '../components/UI';

function RatingModal({ store, onClose, onSave }) {
  const [rating, setRating] = useState(store.my_rating || 0);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!rating) { toast.error('Please select a rating'); return; }
    setLoading(true);
    try {
      await storeAPI.submitRating(store.id, { rating });
      toast.success(store.my_rating ? 'Rating updated!' : 'Rating submitted!');
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 400 }}>
        <div className="modal-head">
          <h3>{store.my_rating ? 'Update Rating' : 'Rate Store'}</h3>
          <CloseBtn onClick={onClose} />
        </div>
        <div className="modal-body">
          <p style={{ fontWeight: 600, marginBottom: 4 }}>{store.name}</p>
          <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 20 }}>{store.address}</p>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Your Rating (1–5)</label>
              <StarPicker value={rating} onChange={setRating} />
              {rating > 0 && (
                <p style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 6 }}>
                  You selected: <strong>{rating}</strong> star{rating !== 1 ? 's' : ''}
                </p>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading || !rating}>
                {loading ? 'Submitting…' : store.my_rating ? 'Update Rating' : 'Submit Rating'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function StoresList() {
  const [stores, setStores]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [sort, setSort]           = useState('name');
  const [order, setOrder]         = useState('asc');
  const [rateStore, setRateStore] = useState(null);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const r = await storeAPI.getStores({ search, sort, order });
      setStores(r.data.data);
    } catch { toast.error('Failed to load stores'); }
    finally { setLoading(false); }
  }, [search, sort, order]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const handleSort = col => {
    if (sort === col) setOrder(o => o === 'asc' ? 'desc' : 'asc');
    else { setSort(col); setOrder('asc'); }
  };

  const COLS = [
    { key: 'name',       label: 'Store Name' },
    { key: 'address',    label: 'Address' },
    { key: 'avg_rating', label: 'Overall Rating' },
  ];

  return (
    <>
      <div className="page-header">
        <h2>Stores</h2>
        <p>Browse stores and submit your ratings.</p>
      </div>

      <div className="toolbar">
        <div className="search-wrap">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search by name or address…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrap">
          {loading ? (
            <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-2)' }}>Loading…</div>
          ) : stores.length === 0 ? (
            <div className="empty">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 9h18v10a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path d="M3 9l2.45-4.9A2 2 0 017.24 3h9.52a2 2 0 011.8 1.1L21 9"/></svg>
              <p>No stores found</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  {COLS.map(c => (
                    <th key={c.key} onClick={() => handleSort(c.key)}>
                      {c.label} <SortIcon col={c.key} sort={sort} order={order} />
                    </th>
                  ))}
                  <th>Your Rating</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {stores.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {s.address || '—'}
                    </td>
                    <td>
                      {s.avg_rating
                        ? <StarDisplay value={s.avg_rating} />
                        : <span style={{ color: 'var(--text-3)', fontSize: 13 }}>No ratings yet</span>}
                    </td>
                    <td>
                      {s.my_rating
                        ? <StarDisplay value={s.my_rating} />
                        : <span style={{ color: 'var(--text-3)', fontSize: 13 }}>Not rated</span>}
                    </td>
                    <td>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => setRateStore(s)}
                      >
                        {s.my_rating ? 'Modify Rating' : 'Rate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {rateStore && (
        <RatingModal
          store={rateStore}
          onClose={() => setRateStore(null)}
          onSave={() => { setRateStore(null); fetchStores(); }}
        />
      )}
    </>
  );
}
