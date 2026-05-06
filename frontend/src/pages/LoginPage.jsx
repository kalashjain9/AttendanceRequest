import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { GraduationCap, Eye, EyeOff, Sun, Moon } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userData = await login(email, password);
      navigate(userData.mustChangePassword ? '/change-password' : '/dashboard');
    } catch {
      // error handled in context
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px',
      background: dark
        ? 'linear-gradient(135deg, #020617 0%, #0b1227 50%, #020617 100%)'
        : 'linear-gradient(135deg, #e0f2fe 0%, #ffffff 42%, #eff6ff 100%)',
      position: 'relative', overflow: 'hidden', fontFamily: "'Inter', sans-serif",
    }}>
      {/* Background blobs */}
      <div style={{ position: 'absolute', top: -150, right: -150, width: 400, height: 400, borderRadius: '50%', background: 'rgba(37,99,235,0.12)', filter: 'blur(80px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: -150, left: -150, width: 400, height: 400, borderRadius: '50%', background: 'rgba(14,165,233,0.11)', filter: 'blur(80px)', pointerEvents: 'none' }} />

      {/* Theme toggle */}
      <button onClick={toggleTheme} style={{
        position: 'absolute', top: 20, right: 20, padding: 10, borderRadius: 12,
        background: dark ? 'rgba(30,41,59,0.8)' : 'rgba(255,255,255,0.8)',
        border: dark ? '1px solid #334155' : '1px solid #e5e7eb',
        cursor: 'pointer', color: dark ? '#94a3b8' : '#6b7280', zIndex: 10,
        backdropFilter: 'blur(8px)',
      }}>
        {dark ? <Sun style={{ width: 20, height: 20 }} /> : <Moon style={{ width: 20, height: 20 }} />}
      </button>

      {/* Card */}
      <div style={{
        position: 'relative', width: '100%', maxWidth: 420, borderRadius: 24, overflow: 'hidden',
        background: dark ? 'rgba(15,23,42,0.85)' : 'rgba(255,255,255,0.95)',
        border: dark ? '1px solid #334155' : 'none',
        boxShadow: dark ? '0 25px 50px rgba(0,0,0,0.4)' : '0 25px 50px -12px rgba(0,0,0,0.12)',
        animation: 'modalIn 0.5s ease-out',
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #2563eb, #0891b2)', padding: '36px 32px', textAlign: 'center',
        }}>
          <div style={{
            width: 64, height: 64, margin: '0 auto 16px', borderRadius: 20,
            background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <GraduationCap style={{ width: 36, height: 36, color: 'white' }} />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: 'white', margin: 0 }}>AI-DS Attendance</h1>
          <p style={{ fontSize: 14, color: '#c7d2fe', marginTop: 6 }}>Dwarkadas J. Sanghvi College of Engineering</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '32px' }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: dark ? '#cbd5e1' : '#374151' }}>
              Email Address
            </label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@djsce.ac.in" required
              style={{
                width: '100%', padding: '12px 16px', borderRadius: 12, fontSize: 14, outline: 'none',
                border: dark ? '1px solid #475569' : '1px solid #d1d5db',
                background: dark ? '#0f172a' : '#f9fafb', color: dark ? '#fff' : '#111827',
                transition: 'border-color 0.2s, box-shadow 0.2s',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'; }}
              onBlur={(e) => { e.target.style.borderColor = dark ? '#475569' : '#d1d5db'; e.target.style.boxShadow = 'none'; }}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: dark ? '#cbd5e1' : '#374151' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password" required
                style={{
                  width: '100%', padding: '12px 48px 12px 16px', borderRadius: 12, fontSize: 14, outline: 'none',
                  border: dark ? '1px solid #475569' : '1px solid #d1d5db',
                  background: dark ? '#0f172a' : '#f9fafb', color: dark ? '#fff' : '#111827',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  boxSizing: 'border-box',
                }}
                onFocus={(e) => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'; }}
                onBlur={(e) => { e.target.style.borderColor = dark ? '#475569' : '#d1d5db'; e.target.style.boxShadow = 'none'; }}
              />
              <button type="button" onClick={() => setShowPw(!showPw)}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', padding: 4,
                  color: dark ? '#64748b' : '#9ca3af',
                }}>
                {showPw ? <EyeOff style={{ width: 20, height: 20 }} /> : <Eye style={{ width: 20, height: 20 }} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading}
            style={{
              width: '100%', padding: '14px', borderRadius: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
              background: 'linear-gradient(135deg, #2563eb, #0891b2)', color: 'white',
              fontSize: 15, fontWeight: 700, transition: 'all 0.2s',
              boxShadow: '0 8px 25px rgba(99,102,241,0.3)',
              opacity: loading ? 0.6 : 1,
            }}
            onMouseEnter={(e) => { if (!loading) e.currentTarget.style.boxShadow = '0 12px 35px rgba(99,102,241,0.45)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 8px 25px rgba(99,102,241,0.3)'; }}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <div style={{ width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                Signing in...
              </span>
            ) : 'Sign In'}
          </button>
        </form>

        <div style={{ padding: '0 32px 24px', textAlign: 'center', fontSize: 12, color: dark ? '#475569' : '#9ca3af' }}>
          New here? <Link to="/signup" style={{ color: '#2563eb', fontWeight: 700 }}>Register first</Link>
        </div>
      </div>

      <style>{`
        @keyframes modalIn { from { opacity:0; transform:translateY(20px) scale(0.97); } to { opacity:1; transform:translateY(0) scale(1); } }
        @keyframes spin { to { transform:rotate(360deg); } }
      `}</style>
    </div>
  );
}
