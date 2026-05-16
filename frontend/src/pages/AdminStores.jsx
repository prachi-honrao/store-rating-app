import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../services/api';
import { toast } from 'react-toastify';
import { SortIcon, CloseBtn, SearchIcon, StarDisplay } from '../components/UI';

function AddStoreModal({ onClose, onSave }) {
  const [form, setForm]     = useState({ name: '', email: '', address: '', owner_id: '' });
  const [errors, setErrors] = useState({});
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    adminAPI.getUsers({ sort: 'name', order: 'asc' })
      .then(r => setOwners(r.data.data.filter(u => u.role === 'store_owner')))
      .catch(() => {});
  }, []);

  const validateName    = v => v.length >= 20 && v.length <= 60;
  const validateEmail   = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const validateAddress = v => !v || v.length <= 400;

  const validate = () => {
    const e = {};
    if (!validateName(form.name))    e.name    = 'Store name must be 20–60 characters';
    if (!validateEmail(form.email))  e.email   = 'Invalid email address';
    if (!validateAddress(form.address)) e.address = 'Address max 400 characters';
    return e;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await adminAPI.createStore({ ...form, owner_id: form.owner_id || null });
      toast.success('Store created!');
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create store');
    } finally {
      setLoading(false);
    }
  };

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(er => ({ ...er, [k]: '' })); };

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head">
          <h3>Add New Store</h3>
          <CloseBtn onClick={onClose} />
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Store Name *</label>
              <input type="text" placeholder="Minimum 20 characters" value={form.name} onChange={e => set('name', e.target.value)} />
              <span className="form-hint">{form.name.length}/60 (min 20)</span>
              {errors.name && <div className="form-error">{errors.name}</div>}
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" placeholder="store@example.com" value={form.email} onChange={e => set('email', e.target.value)} />
              {errors.email && <div className="form-error">{errors.email}</div>}
            </div>
            <div className="form-group">
              <label>Address</label>
              <textarea rows={2} placeholder="Max 400 characters" value={form.address} onChange={e => set('address', e.target.value)} />
              {errors.address && <div className="form-error">{errors.address}</div>}
            </div>
            <div className="form-group">
              <label>Assign Store Owner (optional)</label>
              <select value={form.owner_id} onChange={e => set('owner_id', e.target.value)}>
                <option value="">No owner assigned</option>
                {owners.map(o => <option key={o.id} value={o.id}>{o.name} — {o.email}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating…' : 'Create Store'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function AdminStores() {
  const [stores, setStores]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [sort, setSort]       = useState('name');
  const [order, setOrder]     = useState('asc');
  const [showAdd, setShowAdd] = useState(false);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminAPI.getStores({ sort, order, search });
      setStores(r.data.data);
    } catch { toast.error('Failed to load stores'); }
    finally { setLoading(false); }
  }, [sort, order, search]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const handleSort = col => {
    if (sort === col) setOrder(o => o === 'asc' ? 'desc' : 'asc');
    else { setSort(col); setOrder('asc'); }
  };

  const COLS = [
    { key: 'name',       label: 'Store Name' },
    { key: 'email',      label: 'Email' },
    { key: 'address',    label: 'Address' },
    { key: 'avg_rating', label: 'Avg Rating' },
  ];

  return (
    <>
      <div className="page-header">
        <h2>Stores</h2>
        <p>Manage all registered stores and their ratings.</p>
      </div>

      <div className="toolbar">
        <div className="search-wrap">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search by name, email, address…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Store</button>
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
                  <th>Ratings</th>
                </tr>
              </thead>
              <tbody>
                {stores.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td>{s.email}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {s.address || '—'}
                    </td>
                    <td>
                      {s.avg_rating
                        ? <StarDisplay value={s.avg_rating} />
                        : <span style={{ color: 'var(--text-3)', fontSize: 13 }}>No ratings</span>}
                    </td>
                    <td>
                      <span style={{ fontSize: 12, color: 'var(--text-2)' }}>
                        {s.rating_count} review{s.rating_count !== 1 ? 's' : ''}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showAdd && (
        <AddStoreModal onClose={() => setShowAdd(false)} onSave={() => { setShowAdd(false); fetchStores(); }} />
      )}
    </>
  );
}
