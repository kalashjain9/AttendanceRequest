import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { getUsersAPI, createUserAPI, updateUserAPI, deleteUserAPI, resetPasswordAPI, bulkUploadAPI, approveUserAPI, rejectUserAPI } from '../services/api';
import { Modal, LoadingSpinner, EmptyState } from '../components/UIComponents';
import { Users, Plus, Upload, Pencil, Trash2, Key, Search, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function UserManagementPage() {
  const { dark } = useTheme();
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [filters, setFilters] = useState({ role: '', search: '', page: 1 });
  const [formData, setFormData] = useState({
    name: '', email: '', role: 'STUDENT', password: 'djsce@123',
    sapId: '', rollNo: '', year: 'TY', division: 'A', batch: '',
    shortCode: '', assignedYear: '', phone: '',
  });
  const [csvFile, setCsvFile] = useState(null);

  useEffect(() => { loadUsers(); }, [filters]);

  const loadUsers = async () => {
    try {
      const res = await getUsersAPI(filters);
      setUsers(res.data.users);
      setTotal(res.data.total);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure? The user will be deactivated.')) return;
    try {
      await deleteUserAPI(id);
      toast.success('User deactivated');
      loadUsers();
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  const handleResetPassword = async (id) => {
    if (!confirm('Reset password to default (djsce@123)?')) return;
    try {
      await resetPasswordAPI(id, { password: 'djsce@123' });
      toast.success('Password reset, user must change on next login');
    } catch (error) {
      toast.error('Failed to reset password');
    }
  };

  const handleBulkUpload = async () => {
    if (!csvFile) { toast.error('Select a CSV file'); return; }
    const fd = new FormData();
    fd.append('file', csvFile);
    try {
      const res = await bulkUploadAPI(fd);
      toast.success(res.data.message);
      setShowBulkModal(false);
      setCsvFile(null);
      loadUsers();
    } catch (error) {
      toast.error('Bulk upload failed');
    }
  };

  const handleApprove = async (id) => {
    try {
      await approveUserAPI(id);
      toast.success('User approved');
      loadUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve user');
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Reason for rejection (optional):') || 'Registration rejected by admin';
    try {
      await rejectUserAPI(id, { reason });
      toast.success('User rejected');
      loadUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject user');
    }
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name, email: user.email, role: user.role, password: '',
      sapId: user.sapId || '', rollNo: user.rollNo || '', year: user.year || 'TY',
      division: user.division || 'A', batch: user.batch || '',
      shortCode: user.shortCode || '', assignedYear: user.assignedYear || '', phone: user.phone || '',
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '', email: '', role: 'STUDENT', password: 'djsce@123',
      sapId: '', rollNo: '', year: 'TY', division: 'A', batch: '',
      shortCode: '', assignedYear: '', phone: '',
    });
  };

  const inputStyle = { width: '100%', padding: '12px 16px', borderRadius: 12, fontSize: 14, outline: 'none', border: dark ? '1px solid #475569' : '1px solid #d1d5db', background: dark ? '#0f172a' : '#f9fafb', color: dark ? '#fff' : '#111827', boxSizing: 'border-box', transition: 'border-color 0.2s', fontFamily: 'inherit' };
  const labelStyle = { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: dark ? '#cbd5e1' : '#374151' };
  const focusH = (e) => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'; };
  const blurH = (e) => { e.target.style.borderColor = dark ? '#475569' : '#d1d5db'; e.target.style.boxShadow = 'none'; };
  const pendingUsers = users.filter((u) => u.approvalStatus === 'PENDING');

  const getRoleColor = (role) => {
    const colors = {
      ADMIN: { bg: dark ? 'rgba(239,68,68,0.15)' : '#fee2e2', text: dark ? '#fca5a5' : '#991b1b', label: 'Admin' },
      HOD: { bg: dark ? 'rgba(168,85,247,0.15)' : '#f3e8ff', text: dark ? '#d8b4fe' : '#6b21a8', label: 'HOD' },
      FACULTY_COORDINATOR: { bg: dark ? 'rgba(16,185,129,0.15)' : '#f0fdf4', text: dark ? '#86efac' : '#15803d', label: 'Coordinator' },
      STUDENT: { bg: dark ? 'rgba(59,130,246,0.15)' : '#eff6ff', text: dark ? '#93c5fd' : '#1e40af', label: 'Student' },
    };
    return colors[role] || colors.STUDENT;
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* Header Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 32, fontWeight: 800, margin: 0, color: dark ? '#fff' : '#111827' }}>User Management</h1>
          <p style={{ fontSize: 14, color: dark ? '#94a3b8' : '#6b7280', marginTop: 6 }}>Manage system users, roles, and permissions â€¢ {total} total users</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => setShowBulkModal(true)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 20px', borderRadius: 14, border: 'none', background: dark ? '#334155' : '#f3f4f6', color: dark ? '#e2e8f0' : '#374151', fontWeight: 600, fontSize: 14, cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }} onMouseEnter={(e) => e.target.style.background = dark ? '#475569' : '#e5e7eb'} onMouseLeave={(e) => e.target.style.background = dark ? '#334155' : '#f3f4f6'}>
            <Upload style={{ width: 16, height: 16 }} /> Bulk Upload
          </button>
          <button onClick={() => { resetForm(); setEditingUser(null); setShowModal(true); }} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 14, border: 'none', background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)', color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', boxShadow: '0 10px 30px rgba(99,102,241,0.3)', transition: 'all 0.2s', fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.boxShadow = '0 15px 40px rgba(99,102,241,0.4)'} onMouseLeave={(e) => e.target.style.boxShadow = '0 10px 30px rgba(99,102,241,0.3)'}>
            <Plus style={{ width: 16, height: 16 }} /> Add User
          </button>
        </div>
      
        <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value, page: 1 })} style={inputStyle}>
          <option value="">All Roles</option>
          <option value="STUDENT">Student</option>
          <option value="FACULTY_COORDINATOR">Coordinator</option>
          <option value="HOD">HOD</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      {/* Pending Users */}
      {pendingUsers.length > 0 && (
        <div style={{ borderRadius: 16, overflow: 'hidden', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, background: dark ? '#1e293b' : '#fff', boxShadow: dark ? '0 4px 6px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)' }}>
            <div className="nice-table" style={{ padding: '18px 20px', borderBottom: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, background: dark ? 'rgba(217,119,6,0.1)' : 'linear-gradient(to right, #fef3c7, #fef08a)', borderLeft: '4px solid #f59e0b' }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: dark ? '#fcd34d' : '#92400e' }}>âš  {pendingUsers.length} Pending Registrations</h3>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: dark ? '#0f172a' : '#f9fafb', borderBottom: `2px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
                  {['Name', 'Email', 'Role', 'Phone', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '14px 18px', textAlign: 'left', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: dark ? '#94a3b8' : '#6b7280' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pendingUsers.map((u, i) => (
                  <tr key={u._id} style={{ background: i % 2 === 0 ? (dark ? '#1e293b' : '#fff') : (dark ? '#0f172a' : '#f9fafb'), borderBottom: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, transition: 'all 0.15s' }} onMouseEnter={(e) => e.currentTarget.style.background = dark ? '#1e293b' : '#f3f4f6'} onMouseLeave={(e) => e.currentTarget.style.background = i % 2 === 0 ? (dark ? '#1e293b' : '#fff') : (dark ? '#0f172a' : '#f9fafb')}>
                    <td style={{ padding: '14px 18px', fontSize: 14, fontWeight: 600, color: dark ? '#e2e8f0' : '#111827' }}>{u.name}</td>
                    <td style={{ padding: '14px 18px', fontSize: 14, color: dark ? '#cbd5e1' : '#6b7280' }}>{u.email}</td>
                    <td style={{ padding: '14px 18px' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '6px 10px', borderRadius: 8, background: getRoleColor(u.role).bg, color: getRoleColor(u.role).text, textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                        {getRoleColor(u.role).label}
                      </span>
                    </td>
                    <td style={{ padding: '14px 18px', fontSize: 14, color: dark ? '#cbd5e1' : '#6b7280' }}>{u.phone || 'â€”'}</td>
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => handleApprove(u._id)} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#10b981', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.background = '#059669'} onMouseLeave={(e) => e.target.style.background = '#10b981'}>Approve</button>
                        <button onClick={() => handleReject(u._id)} style={{ padding: '8px 14px', borderRadius: 10, border: 'none', background: '#ef4444', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.background = '#dc2626'} onMouseLeave={(e) => e.target.style.background = '#ef4444'}>Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Main Table */}
        <div className="nice-table" style={{ borderRadius: 16, overflow: 'hidden', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, background: dark ? '#1e293b' : '#fff', boxShadow: dark ? '0 4px 6px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)' }}>
          {users.length === 0 ? (
          <EmptyState icon={Users} title="No users found" description="Create a new user or adjust your filters" />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', minWidth: 800, borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: dark ? '#0f172a' : '#f9fafb', borderBottom: `2px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
                  {['Name', 'Email', 'Role', 'Year', 'Status', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '16px 18px', textAlign: 'left', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: dark ? '#94a3b8' : '#6b7280' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u._id} style={{ background: i % 2 === 0 ? (dark ? '#1e293b' : '#fff') : (dark ? '#0f172a' : '#f9fafb'), borderBottom: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, transition: 'all 0.15s' }} onMouseEnter={(e) => e.currentTarget.style.background = dark ? '#334155' : '#f3f4f6'} onMouseLeave={(e) => e.currentTarget.style.background = i % 2 === 0 ? (dark ? '#1e293b' : '#fff') : (dark ? '#0f172a' : '#f9fafb')}>
                    <td style={{ padding: '14px 18px', fontSize: 14, fontWeight: 600, color: dark ? '#e2e8f0' : '#111827' }}>{u.name}</td>
                    <td style={{ padding: '14px 18px', fontSize: 13, color: dark ? '#cbd5e1' : '#6b7280' }}>{u.email}</td>
                    <td style={{ padding: '14px 18px' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '6px 10px', borderRadius: 8, background: getRoleColor(u.role).bg, color: getRoleColor(u.role).text, textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                        {getRoleColor(u.role).label}
                      </span>
                    </td>
                    <td style={{ padding: '14px 18px', fontSize: 13, color: dark ? '#cbd5e1' : '#6b7280' }}>{u.year || 'â€”'}</td>
                    <td style={{ padding: '14px 18px' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '6px 10px', borderRadius: 8, background: u.isActive ? (dark ? 'rgba(16,185,129,0.15)' : '#f0fdf4') : (dark ? 'rgba(239,68,68,0.15)' : '#fee2e2'), color: u.isActive ? (dark ? '#86efac' : '#16a34a') : (dark ? '#fca5a5' : '#dc2626'), textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {u.approvalStatus === 'PENDING' && (
                          <>
                            <button onClick={() => handleApprove(u._id)} title="Approve" style={{ padding: '8px', borderRadius: 10, border: 'none', background: dark ? '#334155' : '#f0fdf4', color: dark ? '#86efac' : '#16a34a', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.background = dark ? '#475569' : '#dcfce7'} onMouseLeave={(e) => e.target.style.background = dark ? '#334155' : '#f0fdf4'}><Check style={{ width: 16, height: 16 }} /></button>
                            <button onClick={() => handleReject(u._id)} title="Reject" style={{ padding: '8px', borderRadius: 10, border: 'none', background: dark ? '#334155' : '#fee2e2', color: dark ? '#fca5a5' : '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.background = dark ? '#475569' : '#fecaca'} onMouseLeave={(e) => e.target.style.background = dark ? '#334155' : '#fee2e2'}><X style={{ width: 16, height: 16 }} /></button>
                          </>
                        )}
                        <button onClick={() => openEdit(u)} title="Edit" style={{ padding: '8px', borderRadius: 10, border: 'none', background: dark ? '#334155' : '#eff6ff', color: dark ? '#93c5fd' : '#2563eb', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.background = dark ? '#475569' : '#dbeafe'} onMouseLeave={(e) => e.target.style.background = dark ? '#334155' : '#eff6ff'}><Pencil style={{ width: 16, height: 16 }} /></button>
                        <button onClick={() => handleResetPassword(u._id)} title="Reset password" style={{ padding: '8px', borderRadius: 10, border: 'none', background: dark ? '#334155' : '#fef3c7', color: dark ? '#fcd34d' : '#b45309', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.background = dark ? '#475569' : '#fde68a'} onMouseLeave={(e) => e.target.style.background = dark ? '#334155' : '#fef3c7'}><Key style={{ width: 16, height: 16 }} /></button>
                        <button onClick={() => handleDelete(u._id)} title="Deactivate" style={{ padding: '8px', borderRadius: 10, border: 'none', background: dark ? '#334155' : '#fee2e2', color: dark ? '#fca5a5' : '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.background = dark ? '#475569' : '#fecaca'} onMouseLeave={(e) => e.target.style.background = dark ? '#334155' : '#fee2e2'}><Trash2 style={{ width: 16, height: 16 }} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingUser ? 'Edit User' : 'Add User'} size="lg">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div><label style={labelStyle}>Name</label><input style={inputStyle} value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} onFocus={focusH} onBlur={blurH} required /></div>
            <div><label style={labelStyle}>Email</label><input style={inputStyle} type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} onFocus={focusH} onBlur={blurH} required /></div>
            <div><label style={labelStyle}>Role</label><select style={inputStyle} value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} onFocus={focusH} onBlur={blurH}><option value="STUDENT">Student</option><option value="FACULTY_COORDINATOR">Coordinator</option><option value="HOD">HOD</option><option value="ADMIN">Admin</option></select></div>
            <div><label style={labelStyle}>Phone</label><input style={inputStyle} value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} onFocus={focusH} onBlur={blurH} /></div>
          </div>
          {!editingUser && (<div><label style={labelStyle}>Password</label><input style={inputStyle} value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} onFocus={focusH} onBlur={blurH} /></div>)}
          {formData.role === 'STUDENT' && (<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16 }}>{[['sapId', 'SAP ID'], ['rollNo', 'Roll No'], ['year', 'Year'], ['division', 'Division'], ['batch', 'Batch']].map(([key, label]) => (<div key={key}><label style={labelStyle}>{label}</label>{key === 'year' ? <select style={inputStyle} value={formData[key]} onChange={(e) => setFormData({ ...formData, [key]: e.target.value })} onFocus={focusH} onBlur={blurH}><option>SY</option><option>TY</option><option>Final Year</option></select> : <input style={inputStyle} value={formData[key]} onChange={(e) => setFormData({ ...formData, [key]: e.target.value })} onFocus={focusH} onBlur={blurH} />}</div>))}</div>)}
          {formData.role === 'FACULTY_COORDINATOR' && (<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>{[['shortCode', 'Short Code'], ['assignedYear', 'Assigned Year']].map(([key, label]) => (<div key={key}><label style={labelStyle}>{label}</label>{key === 'assignedYear' ? <select style={inputStyle} value={formData[key]} onChange={(e) => setFormData({ ...formData, [key]: e.target.value })} onFocus={focusH} onBlur={blurH}><option value="">Select</option><option>SY</option><option>TY</option><option>Final Year</option></select> : <input style={inputStyle} value={formData[key]} onChange={(e) => setFormData({ ...formData, [key]: e.target.value })} onFocus={focusH} onBlur={blurH} />}</div>))}</div>)}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 12, borderTop: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
            <button type="button" onClick={() => setShowModal(false)} style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: dark ? '#334155' : '#f3f4f6', color: dark ? '#e2e8f0' : '#374151', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.background = dark ? '#475569' : '#e5e7eb'} onMouseLeave={(e) => e.target.style.background = dark ? '#334155' : '#f3f4f6'}>Cancel</button>
            <button type="submit" style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', fontWeight: 700, cursor: 'pointer', boxShadow: '0 10px 30px rgba(99,102,241,0.3)', transition: 'all 0.2s', fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.boxShadow = '0 15px 40px rgba(99,102,241,0.4)'} onMouseLeave={(e) => e.target.style.boxShadow = '0 10px 30px rgba(99,102,241,0.3)'}>{editingUser ? 'Update User' : 'Create User'}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showBulkModal} onClose={() => setShowBulkModal(false)} title="Bulk Upload Users">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ fontSize: 14, color: dark ? '#cbd5e1' : '#6b7280' }}>Upload a CSV file with columns: name, email, sapId, rollNo, year, division, batch</p>
          <div onClick={() => document.getElementById('csv-input').click()} style={{ border: `2px dashed ${dark ? '#475569' : '#d1d5db'}`, borderRadius: 16, padding: '40px 24px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', background: dark ? '#0f172a' : '#f9fafb' }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.background = dark ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.03)'; }} onMouseLeave={(e) => { e.currentTarget.style.borderColor = dark ? '#475569' : '#d1d5db'; e.currentTarget.style.background = dark ? '#0f172a' : '#f9fafb'; }}>
            <Upload style={{ width: 40, height: 40, color: dark ? '#64748b' : '#9ca3af', margin: '0 auto 12px' }} />
            <p style={{ fontSize: 14, fontWeight: 600, color: dark ? '#e2e8f0' : '#111827', margin: 0 }}>Click to select CSV file</p>
            <p style={{ fontSize: 12, color: dark ? '#94a3b8' : '#6b7280', marginTop: 4, margin: 0 }}>or drag and drop</p>
            <input id="csv-input" type="file" accept=".csv" onChange={(e) => setCsvFile(e.target.files[0])} style={{ display: 'none' }} />
            {csvFile && <p style={{ fontSize: 13, fontWeight: 600, color: '#10b981', marginTop: 12 }}>âœ“ {csvFile.name}</p>}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button onClick={() => setShowBulkModal(false)} style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: dark ? '#334155' : '#f3f4f6', color: dark ? '#e2e8f0' : '#374151', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.background = dark ? '#475569' : '#e5e7eb'} onMouseLeave={(e) => e.target.style.background = dark ? '#334155' : '#f3f4f6'}>Cancel</button>
            <button onClick={handleBulkUpload} style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', fontWeight: 700, cursor: 'pointer', boxShadow: '0 10px 30px rgba(99,102,241,0.3)', transition: 'all 0.2s', fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.boxShadow = '0 15px 40px rgba(99,102,241,0.4)'} onMouseLeave={(e) => e.target.style.boxShadow = '0 10px 30px rgba(99,102,241,0.3)'}>Upload CSV</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
