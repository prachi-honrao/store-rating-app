import React, { useState } from 'react';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';

export default function ChangePassword() {
  const [form, setForm]     = useState({ oldPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateNew = v =>
    /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/.test(v);

  const handleSubmit = async e => {
    e.preventDefault();
    const errs = {};
    if (!form.oldPassword) errs.oldPassword = 'Current password is required';
    if (!validateNew(form.newPassword))
      errs.newPassword = 'Password must be 8–16 chars with at least one uppercase letter and one special character';
    if (form.newPassword !== form.confirm)
      errs.confirm = 'Passwords do not match';
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setErrors({});
    setLoading(true);
    try {
      await authAPI.updatePassword({ oldPassword: form.oldPassword, newPassword: form.newPassword });
      toast.success('Password updated successfully!');
      setForm({ oldPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(er => ({ ...er, [k]: '' })); };

  return (
    <>
      <div className="page-header">
        <h2>Change Password</h2>
        <p>Update your account password.</p>
      </div>

      <div className="card" style={{ maxWidth: 460 }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Current Password</label>
            <input
              type="password"
              placeholder="Enter current password"
              value={form.oldPassword}
              onChange={e => set('oldPassword', e.target.value)}
              required
            />
            {errors.oldPassword && <div className="form-error">{errors.oldPassword}</div>}
          </div>

          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              placeholder="8–16 chars, uppercase + special char"
              value={form.newPassword}
              onChange={e => set('newPassword', e.target.value)}
              required
            />
            <span className="form-hint">8–16 characters · At least 1 uppercase · At least 1 special character</span>
            {errors.newPassword && <div className="form-error">{errors.newPassword}</div>}
          </div>

          <div className="form-group">
            <label>Confirm New Password</label>
            <input
              type="password"
              placeholder="Repeat new password"
              value={form.confirm}
              onChange={e => set('confirm', e.target.value)}
              required
            />
            {errors.confirm && <div className="form-error">{errors.confirm}</div>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Updating…' : 'Update Password'}
          </button>
        </form>
      </div>
    </>
  );
}
