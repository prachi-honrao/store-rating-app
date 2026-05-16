import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../services/api';
import { toast } from 'react-toastify';
import { SortIcon, RoleBadge, CloseBtn, SearchIcon, StarDisplay } from '../components/UI';

const ROLES = ['admin', 'user', 'store_owner'];

function AddUserModal({ onClose, onSave }) {
  const [form, setForm]     = useState({ name: '', email: '', address: '', password: '', role: 'user' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateName     = v => v.length >= 20 && v.length <= 60;
  const validateEmail    = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const validateAddress  = v => !v || v.length <= 400;
  const validatePassword = v => /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/.test(v);

  const validate = () => {
    const e = {};
    if (!validateName(form.name))     e.name     = 'Name must be 20–60 characters';
    if (!validateEmail(form.email))   e.email    = 'Invalid email address';
    if (!validateAddress(form.address)) e.address = 'Address max 400 characters';
    if (!validatePassword(form.password)) e.password = 'Password must be 8–16 chars, 1 uppercase, 1 special char';
    if (!ROLES.includes(form.role))   e.role     = 'Select a valid role';
    return e;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await adminAPI.createUser(form);
      toast.success('User created!');
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(er => ({ ...er, [k]: '' })); };

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head">
          <h3>Add New User</h3>
          <CloseBtn onClick={onClose} />
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name *</label>
              <input type="text" placeholder="Minimum 20 characters" value={form.name} onChange={e => set('name', e.target.value)} />
              <span className="form-hint">{form.name.length}/60 (min 20)</span>
              {errors.name && <div className="form-error">{errors.name}</div>}
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" placeholder="user@example.com" value={form.email} onChange={e => set('email', e.target.value)} />
              {errors.email && <div className="form-error">{errors.email}</div>}
            </div>
            <div className="form-group">
              <label>Address</label>
              <textarea rows={2} placeholder="Max 400 characters" value={form.address} onChange={e => set('address', e.target.value)} />
              {errors.address && <div className="form-error">{errors.address}</div>}
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Password *</label>
                <input type="password" placeholder="8–16 chars" value={form.password} onChange={e => set('password', e.target.value)} />
                {errors.password && <div className="form-error">{errors.password}</div>}
              </div>
              <div className="form-group">
                <label>Role *</label>
                <select value={form.role} onChange={e => set('role', e.target.value)}>
                  <option value="user">Normal User</option>
                  <option value="store_owner">Store Owner</option>
                  <option value="admin">Admin</option>
                </select>
                {errors.role && <div className="form-error">{errors.role}</div>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating…' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function UserDetailModal({ userId, onClose }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    adminAPI.getUserById(userId)
      .then(r => setData(r.data.data))
      .catch(() => toast.error('Failed to load user'));
  }, [userId]);

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head">
          <h3>User Details</h3>
          <CloseBtn onClick={onClose} />
        </div>
        <div className="modal-body">
          {!data ? <p style={{ color: 'var(--text-2)' }}>Loading…</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Name',    value: data.name },
                { label: 'Email',   value: data.email },
                { label: 'Address', value: data.address || '—' },
                { label: 'Role',    value: <RoleBadge role={data.role} /> },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', gap: 12, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
                  <span style={{ minWidth: 80, fontWeight: 600, fontSize: 13, color: 'var(--text-2)' }}>{label}</span>
                  <span style={{ fontSize: 13 }}>{value}</span>
                </div>
              ))}
              {data.role === 'store_owner' && (
                <div style={{ display: 'flex', gap: 12 }}>
                  <span style={{ minWidth: 80, fontWeight: 600, fontSize: 13, color: 'var(--text-2)' }}>Store Rating</span>
                  {data.avg_store_rating
                    ? <StarDisplay value={data.avg_store_rating} />
                    : <span style={{ fontSize: 13 }}>No ratings yet</span>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminUsers() {
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [sort, setSort]         = useState('name');
  const [order, setOrder]       = useState('asc');
  const [showAdd, setShowAdd]   = useState(false);
  const [detailId, setDetailId] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminAPI.getUsers({ sort, order, search });
      setUsers(r.data.data);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [sort, order, search]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleSort = col => {
    if (sort === col) setOrder(o => o === 'asc' ? 'desc' : 'asc');
    else { setSort(col); setOrder('asc'); }
  };

  const COLS = [
    { key: 'name',    label: 'Name' },
    { key: 'email',   label: 'Email' },
    { key: 'address', label: 'Address' },
    { key: 'role',    label: 'Role' },
  ];

  return (
    <>
      <div className="page-header">
        <h2>Users</h2>
        <p>Manage all platform users.</p>
      </div>

      <div className="toolbar">
        <div className="search-wrap">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search by name, email, address, role…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add User</button>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrap">
          {loading ? (
            <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-2)' }}>Loading…</div>
          ) : users.length === 0 ? (
            <div className="empty">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              <p>No users found</p>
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
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 500 }}>{u.name}</td>
                    <td>{u.email}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.address || '—'}</td>
                    <td><RoleBadge role={u.role} /></td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => setDetailId(u.id)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showAdd && (
        <AddUserModal onClose={() => setShowAdd(false)} onSave={() => { setShowAdd(false); fetchUsers(); }} />
      )}
      {detailId && (
        <UserDetailModal userId={detailId} onClose={() => setDetailId(null)} />
      )}
    </>
  );
}
