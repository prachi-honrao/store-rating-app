import React from 'react';

export const Spinner = () => <div className="loading"><div className="spinner" /></div>;

export const CloseBtn = ({ onClick }) => (
  <button className="btn btn-ghost btn-sm" onClick={onClick} style={{ padding: '4px 8px' }}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  </button>
);

export const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

export const SortIcon = ({ col, sort, order }) => {
  if (sort !== col) return <span className="sort-icon">↕</span>;
  return <span className="sort-icon">{order === 'asc' ? '↑' : '↓'}</span>;
};

export const RoleBadge = ({ role }) => (
  <span className={`badge badge-${role}`}>
    {role === 'store_owner' ? 'Store Owner' : role.charAt(0).toUpperCase() + role.slice(1)}
  </span>
);

export const StarDisplay = ({ value }) => (
  <div className="stars-display">
    {[1,2,3,4,5].map(i => (
      <svg key={i} className={`star${i <= Math.round(value) ? ' filled' : ''}`} viewBox="0 0 24 24" fill={i <= Math.round(value) ? '#f59e0b' : 'none'} stroke="#f59e0b" strokeWidth="2">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    ))}
    {value && <span style={{ fontSize: 12, color: 'var(--text-2)', marginLeft: 5 }}>{Number(value).toFixed(1)}</span>}
  </div>
);

export const StarPicker = ({ value, onChange }) => (
  <div className="stars">
    {[1,2,3,4,5].map(i => (
      <svg key={i} className={`star${i <= value ? ' filled' : ''}`} onClick={() => onChange(i)} viewBox="0 0 24 24"
        fill={i <= value ? '#f59e0b' : 'none'} stroke="#f59e0b" strokeWidth="2" width="26" height="26" style={{ cursor: 'pointer' }}>
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    ))}
  </div>
);
