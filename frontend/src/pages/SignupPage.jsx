import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { GraduationCap, Sun, Moon, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SignupPage() {
  const navigate = useNavigate();
  const { dark, toggleTheme } = useTheme();

  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState('STUDENT');
  const [proofFile, setProofFile] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    name: '',
    email: '',
    sapId: '',
    phone: '',
    password: '',
    year: 'TY',
  });

  const isStudent = role === 'STUDENT';

  const canSubmit = useMemo(() => {
    if (!formData.email || !formData.password || !formData.phone || !proofFile) return false;
    if (formData.password.length < 6) return false;
    if (isStudent) {
      return Boolean(formData.firstName && formData.lastName && formData.sapId && formData.year);
    }
    return Boolean(formData.name);
  }, [formData, proofFile, isStudent]);

  const setField = (key, value) => setFormData((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) {
      toast.error('Please fill all required fields');
      return;
    }

    setLoading(true);
    const payload = new FormData();
    payload.append('role', role);
    payload.append('email', formData.email);
    payload.append('phone', formData.phone);
    payload.append('password', formData.password);
    payload.append('proofIdCard', proofFile);

    if (isStudent) {
      payload.append('firstName', formData.firstName);
      payload.append('lastName', formData.lastName);
      payload.append('sapId', formData.sapId);
      payload.append('year', formData.year);
    } else {
      payload.append('name', formData.name);
    }

    try {
      const res = await registerAPI(payload);
      toast.success(res.data.message || 'Registration submitted');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '12px 14px', borderRadius: 12, fontSize: 14, outline: 'none',
    border: dark ? '1px solid #475569' : '1px solid #d1d5db',
    background: dark ? '#0f172a' : '#f9fafb', color: dark ? '#fff' : '#111827',
    boxSizing: 'border-box',
  };

  const labelStyle = { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: dark ? '#cbd5e1' : '#374151' };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 18,
      background: dark
        ? 'linear-gradient(135deg, #020617 0%, #0b1227 50%, #020617 100%)'
        : 'linear-gradient(135deg, #e0f2fe 0%, #ffffff 42%, #eff6ff 100%)',
    }}>
      <button onClick={toggleTheme} style={{
        position: 'absolute', top: 20, right: 20, padding: 10, borderRadius: 12,
        background: dark ? 'rgba(30,41,59,0.8)' : 'rgba(255,255,255,0.8)',
        border: dark ? '1px solid #334155' : '1px solid #e5e7eb',
        cursor: 'pointer', color: dark ? '#94a3b8' : '#6b7280',
      }}>
        {dark ? <Sun style={{ width: 20, height: 20 }} /> : <Moon style={{ width: 20, height: 20 }} />}
      </button>

      <div style={{
        width: '100%',
        maxWidth: 760,
        borderRadius: 24,
        overflow: 'hidden',
        background: dark ? 'rgba(15,23,42,0.9)' : 'rgba(255,255,255,0.95)',
        border: dark ? '1px solid #334155' : '1px solid #e5e7eb',
        boxShadow: dark ? '0 25px 50px rgba(0,0,0,0.4)' : '0 25px 50px -12px rgba(0,0,0,0.12)',
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #2563eb, #0891b2)',
          padding: '26px 28px',
          color: '#fff',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <GraduationCap style={{ width: 28, height: 28 }} />
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>First Time Registration</h1>
          </div>
          <p style={{ marginTop: 8, fontSize: 14, color: '#dbeafe' }}>
            Register once, then login after admin approval.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={labelStyle}>I am a</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[
                { label: 'Student', value: 'STUDENT' },
                { label: 'Coordinator', value: 'FACULTY_COORDINATOR' },
                { label: 'HOD', value: 'HOD' },
              ].map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  style={{
                    padding: '9px 14px',
                    borderRadius: 999,
                    border: 'none',
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: 13,
                    background: role === r.value
                      ? 'linear-gradient(135deg, #2563eb, #0891b2)'
                      : (dark ? '#1e293b' : '#f3f4f6'),
                    color: role === r.value ? '#fff' : (dark ? '#cbd5e1' : '#374151'),
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field-grid">
            {isStudent ? (
              <>
                <div>
                  <label style={labelStyle}>First Name</label>
                  <input value={formData.firstName} onChange={(e) => setField('firstName', e.target.value)} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>Last Name</label>
                  <input value={formData.lastName} onChange={(e) => setField('lastName', e.target.value)} style={inputStyle} required />
                </div>
              </>
            ) : (
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Full Name</label>
                <input value={formData.name} onChange={(e) => setField('name', e.target.value)} style={inputStyle} required />
              </div>
            )}

            <div>
              <label style={labelStyle}>Email ID</label>
              <input type="email" value={formData.email} onChange={(e) => setField('email', e.target.value)} style={inputStyle} required />
            </div>

            <div>
              <label style={labelStyle}>Phone Number</label>
              <input value={formData.phone} onChange={(e) => setField('phone', e.target.value)} style={inputStyle} required />
            </div>

            {isStudent && (
              <>
                <div>
                  <label style={labelStyle}>SAP ID</label>
                  <input value={formData.sapId} onChange={(e) => setField('sapId', e.target.value)} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>Year</label>
                  <select value={formData.year} onChange={(e) => setField('year', e.target.value)} style={inputStyle}>
                    <option value="SY">SY</option>
                    <option value="TY">TY</option>
                    <option value="Final Year">Final Year</option>
                  </select>
                </div>
              </>
            )}

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Password</label>
              <input type="password" value={formData.password} onChange={(e) => setField('password', e.target.value)} style={inputStyle} minLength={6} required />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>ID Card Proof (PDF/JPG/PNG)</label>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                border: dark ? '1px dashed #475569' : '1px dashed #cbd5e1',
                borderRadius: 12,
                padding: '12px 14px',
                cursor: 'pointer',
                color: dark ? '#cbd5e1' : '#334155',
              }}>
                <Upload style={{ width: 18, height: 18 }} />
                <span style={{ fontSize: 13 }}>{proofFile ? proofFile.name : 'Click to upload ID card proof'}</span>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" style={{ display: 'none' }} onChange={(e) => setProofFile(e.target.files[0])} required />
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !canSubmit}
            style={{
              width: '100%',
              padding: '13px',
              borderRadius: 14,
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              background: 'linear-gradient(135deg, #2563eb, #0891b2)',
              color: '#fff',
              fontWeight: 800,
              opacity: loading || !canSubmit ? 0.6 : 1,
            }}
          >
            {loading ? 'Submitting...' : 'Register and Send for Approval'}
          </button>

          <p style={{ textAlign: 'center', fontSize: 13, color: dark ? '#94a3b8' : '#64748b' }}>
            Already have an account? <Link to="/login" style={{ color: '#2563eb', fontWeight: 700 }}>Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
