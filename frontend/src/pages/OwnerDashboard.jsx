import React, { useEffect, useState } from 'react';
import { ownerAPI } from '../services/api';
import { toast } from 'react-toastify';
import { StarDisplay } from '../components/UI';

export default function OwnerDashboard() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ownerAPI.dashboard()
      .then(r => setData(r.data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-2)' }}>Loading…</div>;

  return (
    <>
      <div className="page-header">
        <h2>Store Owner Dashboard</h2>
        <p>See who has rated your store and your overall average.</p>
      </div>

      {/* Stores summary */}
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9h18v10a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
              <path d="M3 9l2.45-4.9A2 2 0 017.24 3h9.52a2 2 0 011.8 1.1L21 9"/>
            </svg>
          </div>
          <div className="stat-val">{data?.stores?.length ?? 0}</div>
          <div className="stat-label">My Stores</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </div>
          <div className="stat-val">{data?.avgRating ? Number(data.avgRating).toFixed(1) : '—'}</div>
          <div className="stat-label">Average Rating</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dcfce7', color: '#16a34a' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
            </svg>
          </div>
          <div className="stat-val">{data?.raters?.length ?? 0}</div>
          <div className="stat-label">Total Reviews</div>
        </div>
      </div>

      {/* My stores list */}
      {data?.stores?.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>My Stores</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {data.stores.map(s => (
              <div key={s.id} style={{ padding: '10px 14px', background: 'var(--bg)', borderRadius: 8, fontSize: 14 }}>
                <strong>{s.name}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Raters table */}
      <div className="page-header" style={{ marginBottom: 16 }}>
        <h3 style={{ fontSize: 17, fontWeight: 700 }}>Users Who Rated Your Store</h3>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrap">
          {!data?.raters?.length ? (
            <div className="empty">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              <p>No ratings received yet.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>User Name</th>
                  <th>Email</th>
                  <th>Store</th>
                  <th>Rating</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data.raters.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{r.name}</td>
                    <td>{r.email}</td>
                    <td>{r.store_name}</td>
                    <td><StarDisplay value={r.rating} /></td>
                    <td style={{ fontSize: 12, color: 'var(--text-2)' }}>
                      {new Date(r.updated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
