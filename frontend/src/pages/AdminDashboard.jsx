import React, { useEffect, useState } from 'react';
import { adminAPI } from '../services/api';
import { toast } from 'react-toastify';

const StatCard = ({ label, value, color, icon }) => (
  <div className="stat-card">
    <div className="stat-icon" style={{ background: color + '22', color }}>
      {icon}
    </div>
    <div className="stat-val">{value ?? '—'}</div>
    <div className="stat-label">{label}</div>
  </div>
);

const UsersIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
  </svg>
);
const StoreIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9h18v10a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/>
    <path d="M3 9l2.45-4.9A2 2 0 017.24 3h9.52a2 2 0 011.8 1.1L21 9"/>
    <line x1="12" y1="3" x2="12" y2="9"/>
  </svg>
);
const RatingIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    adminAPI.dashboard()
      .then(r => setData(r.data.data))
      .catch(() => toast.error('Failed to load dashboard'));
  }, []);

  return (
    <>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Platform overview at a glance.</p>
      </div>

      <div className="stats-grid">
        <StatCard label="Total Users"   value={data?.userCount}   color="#4f46e5" icon={<UsersIcon />} />
        <StatCard label="Total Stores"  value={data?.storeCount}  color="#16a34a" icon={<StoreIcon />} />
        <StatCard label="Total Ratings" value={data?.ratingCount} color="#d97706" icon={<RatingIcon />} />
      </div>

      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: 8, fontSize: 15 }}>Quick Actions</h3>
        <p style={{ color: 'var(--text-2)', fontSize: 13 }}>
          Use the sidebar to manage <strong>Users</strong> and <strong>Stores</strong>. You can add new users with any role, create stores, and view all ratings.
        </p>
      </div>
    </>
  );
}
