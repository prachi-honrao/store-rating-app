import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const rules = {
  name:     v => v.length >= 20 && v.length <= 60,
  email:    v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  address:  v => !v || v.length <= 400,
  password: v => /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/.test(v),
};

export default function Register() {
  const [form, setForm]     = useState({ name: '', email: '', address: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { register }        = useAuth();
  const navigate            = useNavigate();

  const validate = () => {
    const e = {};
    if (!rules.name(form.name))
      e.name = 'Name must be between 20 and 60 characters';
    if (!rules.email(form.email))
      e.email = 'Enter a valid email address';
    if (!rules.address(form.address))
      e.address = 'Address must be max 400 characters';
    if (!rules.password(form.password))
      e.password = 'Password must be 8–16 characters, include at least one uppercase letter and one special character';
    if (form.password !== form.confirm)
      e.confirm = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setErrors({});
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, address: form.address, password: form.password });
      toast.success('Account created!');
      navigate('/stores');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(er => ({ ...er, [k]: '' })); };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 460 }}>
        <div className="auth-logo">
          <h1>Roxileer</h1>
          <p>Create your account</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              placeholder="Minimum 20 characters"
              value={form.name}
              onChange={e => set('name', e.target.value)}
              required
            />
            <span className="form-hint">{form.name.length}/60 characters (min 20)</span>
            {errors.name && <div className="form-error">{errors.name}</div>}
          </div>

          <div className="form-group">
            <label>Email Address *</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => set('email', e.target.value)}
              required
            />
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>

          <div className="form-group">
            <label>Address</label>
            <textarea
              rows={2}
              placeholder="Your address (optional, max 400 characters)"
              value={form.address}
              onChange={e => set('address', e.target.value)}
            />
            {errors.address && <div className="form-error">{errors.address}</div>}
          </div>

          <div className="form-group">
            <label>Password *</label>
            <input
              type="password"
              placeholder="8–16 chars, uppercase + special char"
              value={form.password}
              onChange={e => set('password', e.target.value)}
              required
            />
            <span className="form-hint">8–16 characters · At least 1 uppercase · At least 1 special character</span>
            {errors.password && <div className="form-error">{errors.password}</div>}
          </div>

          <div className="form-group">
            <label>Confirm Password *</label>
            <input
              type="password"
              placeholder="Repeat password"
              value={form.confirm}
              onChange={e => set('confirm', e.target.value)}
              required
            />
            {errors.confirm && <div className="form-error">{errors.confirm}</div>}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: 6 }}
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
