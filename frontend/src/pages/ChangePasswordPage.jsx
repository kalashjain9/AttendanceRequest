import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { changePasswordAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Lock } from 'lucide-react';

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, updateUser } = useAuth();
  const { dark } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) { toast.error('Passwords do not match'); return; }
    if (newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await changePasswordAPI({ currentPassword, newPassword });
      localStorage.setItem('token', res.data.token);
      updateUser({ ...user, mustChangePassword: false });
      toast.success('Password changed successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '12px 16px', borderRadius: 12, fontSize: 14, outline: 'none',
    border: dark ? '1px solid #475569' : '1px solid #d1d5db',
    background: dark ? '#0f172a' : '#f9fafb', color: dark ? '#fff' : '#111827',
    transition: 'border-color 0.2s, box-shadow 0.2s', boxSizing: 'border-box',
  };
  const focusHandler = (e) => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'; };
  const blurHandler = (e) => { e.target.style.borderColor = dark ? '#475569' : '#d1d5db'; e.target.style.boxShadow = 'none'; };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
      background: dark ? 'linear-gradient(135deg, #020617, #0b1227, #020617)' : 'linear-gradient(135deg, #e0f2fe, #fff, #eff6ff)',
      fontFamily: "'Inter', sans-serif",
    }}>
      <div style={{
        width: '100%', maxWidth: 420, borderRadius: 24, overflow: 'hidden',
        background: dark ? 'rgba(15,23,42,0.85)' : 'rgba(255,255,255,0.95)', border: dark ? '1px solid #334155' : 'none',
        boxShadow: dark ? '0 25px 50px rgba(0,0,0,0.4)' : '0 25px 50px -12px rgba(0,0,0,0.12)',
        animation: 'modalIn 0.5s ease-out',
      }}>
        <div style={{ background: 'linear-gradient(135deg, #2563eb, #0891b2)', padding: '36px 32px', textAlign: 'center' }}>
          <div style={{ width: 64, height: 64, margin: '0 auto 16px', borderRadius: 20, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Lock style={{ width: 36, height: 36, color: 'white' }} />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: 'white', margin: 0 }}>Change Password</h1>
          <p style={{ fontSize: 14, color: '#c7d2fe', marginTop: 6 }}>Please set a new password to continue</p>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: 32 }}>
          {[
            { label: 'Current Password', value: currentPassword, set: setCurrentPassword },
            { label: 'New Password', value: newPassword, set: setNewPassword },
            { label: 'Confirm New Password', value: confirmPassword, set: setConfirmPassword },
          ].map((f) => (
            <div key={f.label} style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: dark ? '#cbd5e1' : '#374151' }}>{f.label}</label>
              <input type="password" value={f.value} onChange={(e) => f.set(e.target.value)} required minLength={f.label.includes('New') ? 6 : undefined}
                style={inputStyle} onFocus={focusHandler} onBlur={blurHandler} />
            </div>
          ))}
          <button type="submit" disabled={loading} style={{
            width: '100%', padding: 14, borderRadius: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
            background: 'linear-gradient(135deg, #2563eb, #0891b2)', color: 'white',
            fontSize: 15, fontWeight: 700, boxShadow: '0 8px 25px rgba(99,102,241,0.3)', opacity: loading ? 0.6 : 1,
          }}>
            {loading ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      </div>
      <style>{`@keyframes modalIn { from { opacity:0; transform:translateY(20px) scale(0.97); } to { opacity:1; transform:translateY(0) scale(1); } }`}</style>
    </div>
  );
}
