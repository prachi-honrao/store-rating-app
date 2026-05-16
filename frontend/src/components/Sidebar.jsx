import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const NAV = {
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard',  d: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z' },
    { to: '/admin/users',     label: 'Users',      d: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75' },
    { to: '/admin/stores',    label: 'Stores',     d: 'M3 9h18M3 15h18M3 3h18v18H3zM9 3v18M15 3v18' },
  ],
  user: [
    { to: '/stores',          label: 'Stores',     d: 'M3 9h18M3 15h18M3 3h18v18H3zM9 3v18M15 3v18' },
    { to: '/change-password', label: 'Password',   d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
  ],
  store_owner: [
    { to: '/owner/dashboard', label: 'Dashboard',  d: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z' },
    { to: '/change-password', label: 'Password',   d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const doLogout = () => { logout(); toast.info('Logged out'); navigate('/login'); };
  const links = NAV[user?.role] || [];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>Roxileer</h1>
        <p>Store Rating Platform</p>
      </div>

      <nav className="sidebar-nav">
        {links.map(l => (
          <NavLink key={l.to} to={l.to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <Icon d={l.d} />{l.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="name">{user?.name?.split(' ').slice(0,2).join(' ')}</div>
          <div className="role">{user?.role?.replace('_', ' ')}</div>
        </div>
        <button className="nav-link" onClick={doLogout} style={{ color: 'var(--red)', width: '100%' }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{width:16,height:16}}>
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
          </svg>
          Logout
        </button>
      </div>
    </aside>
  );
}
