import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getRequestsAPI, downloadPDFAPI, coordinatorActionAPI, hodActionAPI } from '../services/api';
import { StatusBadge, LoadingSpinner, EmptyState, Modal } from '../components/UIComponents';
import { FileText, Download, Eye, CheckCircle, XCircle, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RequestsPage() {
  const { user } = useAuth();
  const { dark } = useTheme();
  const [requests, setRequests] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', page: 1 });
  const [selectedReq, setSelectedReq] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [actionRemarks, setActionRemarks] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => { loadRequests(); }, [filters]);

  const loadRequests = async () => {
    try {
      const res = await getRequestsAPI(filters);
      setRequests(res.data.requests);
      setTotal(res.data.total);
    } catch (error) {
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (requestId, role, action) => {
    setProcessing(true);
    try {
      if (role === 'FACULTY_COORDINATOR' || (user.role === 'ADMIN' && action.startsWith('coord'))) {
        await coordinatorActionAPI(requestId, {
          action: action.includes('approve') ? 'approve' : 'reject',
          remarks: actionRemarks,
        });
      } else {
        await hodActionAPI(requestId, {
          action: action.includes('approve') ? 'approve' : 'reject',
          remarks: actionRemarks,
        });
      }
      toast.success(`Request ${action.includes('approve') ? 'approved' : 'rejected'} successfully`);
      setShowDetail(false);
      setActionRemarks('');
      loadRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadPDF = async (id) => {
    try {
      const res = await downloadPDFAPI(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Attendance_Request.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error('Failed to download PDF');
    }
  };

  const openDetail = (req) => {
    setSelectedReq(req);
    setShowDetail(true);
    setActionRemarks('');
  };

  const canCoordinatorApprove = (req) =>
    (user.role === 'FACULTY_COORDINATOR' || user.role === 'ADMIN') && req.status === 'PENDING';

  const canHODApprove = (req) =>
    (user.role === 'HOD' || user.role === 'ADMIN') && req.status === 'COORDINATOR_APPROVED';

  const inputStyle = { width: '100%', padding: '12px 16px', borderRadius: 12, fontSize: 14, outline: 'none', border: dark ? '1px solid #475569' : '1px solid #d1d5db', background: dark ? '#0f172a' : '#f9fafb', color: dark ? '#fff' : '#111827', boxSizing: 'border-box', transition: 'border-color 0.2s', fontFamily: 'inherit' };
  const labelStyle = { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: dark ? '#cbd5e1' : '#374151' };
  const focusH = (e) => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'; };
  const blurH = (e) => { e.target.style.borderColor = dark ? '#475569' : '#d1d5db'; e.target.style.boxShadow = 'none'; };

  const getStatusColor = (status) => {
    const colors = {
      PENDING: { bg: dark ? 'rgba(244,63,94,0.15)' : '#fee2e2', text: dark ? '#f87171' : '#dc2626', label: 'Pending' },
      COORDINATOR_APPROVED: { bg: dark ? 'rgba(59,130,246,0.15)' : '#dbeafe', text: dark ? '#60a5fa' : '#1d4ed8', label: 'Approved by Coordinator' },
      HOD_APPROVED: { bg: dark ? 'rgba(16,185,129,0.15)' : '#f0fdf4', text: dark ? '#86efac' : '#16a34a', label: 'Approved' },
      REJECTED: { bg: dark ? 'rgba(107,114,128,0.15)' : '#f3f4f6', text: dark ? '#9ca3af' : '#6b7280', label: 'Rejected' },
    };
    return colors[status] || colors.PENDING;
  };

  const isStudentView = user.role === 'STUDENT';

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 28, animation: 'fadeIn 0.4s ease-out' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, margin: 0, color: dark ? '#fff' : '#111827' }}>
            {isStudentView ? 'My Requests' : 'Attendance Requests'}
          </h1>
          <p style={{ fontSize: 14, color: dark ? '#94a3b8' : '#6b7280', marginTop: 6 }}>Track and manage all attendance requests â€¢ {total} total requests</p>
        </div>
      </div>

      {/* Status Filters */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: 16, borderRadius: 14, background: dark ? '#1e293b' : '#f8fafc', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
        <Filter style={{ width: 18, height: 18, color: dark ? '#64748b' : '#9ca3af' }} />
        {['', 'PENDING', 'COORDINATOR_APPROVED', 'HOD_APPROVED', 'REJECTED'].map(s => {
          const color = getStatusColor(s || 'PENDING');
          const isActive = filters.status === s;
          return (
            <button key={s} onClick={() => setFilters({ ...filters, status: s, page: 1 })} className={`filter-pill ${isActive ? 'filter-pill--active' : ''}`} style={{ background: isActive ? undefined : (dark ? '#334155' : '#e5e7eb'), color: isActive ? undefined : (dark ? '#cbd5e1' : '#6b7280') }}>
              {s === '' ? 'All' : s === 'COORDINATOR_APPROVED' ? 'Coordinator Approved' : s === 'HOD_APPROVED' ? 'Approved' : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          );
        })}
      </div>

      {/* Requests Table */}
      <div className="nice-table" style={{ borderRadius: 16, overflow: 'hidden', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, background: dark ? '#1e293b' : '#fff', boxShadow: dark ? '0 4px 6px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)' }}>
        {requests.length === 0 ? (
          <EmptyState icon={FileText} title="No requests found" description="Try adjusting your filters" />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: dark ? '#0f172a' : '#f9fafb', borderBottom: `2px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
                  {['Request #', !isStudentView && 'Student', 'Event', 'Type', 'Lectures', 'Status', 'Date', 'Actions'].filter(Boolean).map(h => (
                    <th key={h} style={{ padding: '16px 18px', textAlign: 'left', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: dark ? '#94a3b8' : '#6b7280' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {requests.map((req, i) => (
                  <tr key={req._id} style={{ background: i % 2 === 0 ? (dark ? '#1e293b' : '#fff') : (dark ? '#0f172a' : '#f9fafb'), borderBottom: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, transition: 'all 0.15s' }} onMouseEnter={(e) => e.currentTarget.style.background = dark ? '#334155' : '#f3f4f6'} onMouseLeave={(e) => e.currentTarget.style.background = i % 2 === 0 ? (dark ? '#1e293b' : '#fff') : (dark ? '#0f172a' : '#f9fafb')}>
                    <td style={{ padding: '14px 18px', fontSize: 14, fontWeight: 600, color: dark ? '#93c5fd' : '#2563eb' }}>{req.requestNo}</td>
                    {!isStudentView && (
                      <td style={{ padding: '14px 18px', fontSize: 13, color: dark ? '#e2e8f0' : '#111827' }}>
                        <div style={{ fontWeight: 600 }}>{req.student?.name}</div>
                        <div style={{ fontSize: 12, color: dark ? '#94a3b8' : '#6b7280' }}>{req.student?.sapId}</div>
                      </td>
                    )}
                    <td style={{ padding: '14px 18px', fontSize: 13, color: dark ? '#e2e8f0' : '#111827', fontWeight: 500 }}>{req.eventName}</td>
                    <td style={{ padding: '14px 18px', fontSize: 13, color: dark ? '#cbd5e1' : '#6b7280' }}>{req.eventType}</td>
                    <td style={{ padding: '14px 18px', fontSize: 13, color: dark ? '#cbd5e1' : '#6b7280', fontWeight: 600 }}>{req.missedLectures?.length || 0}</td>
                    <td style={{ padding: '14px 18px' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: '6px 10px', borderRadius: 8, background: getStatusColor(req.status).bg, color: getStatusColor(req.status).text, textTransform: 'uppercase', letterSpacing: '0.02em', display: 'inline-block' }}>
                        {getStatusColor(req.status).label}
                      </span>
                    </td>
                    <td style={{ padding: '14px 18px', fontSize: 13, color: dark ? '#94a3b8' : '#6b7280' }}>
                      {new Date(req.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => openDetail(req)} title="View Details" className={`ui-btn ui-btn--ghost`} style={{ padding: 8, borderRadius: 10 }}><Eye className="icon-muted" style={{ width: 16, height: 16 }} /></button>
                        <button onClick={() => handleDownloadPDF(req._id)} title="Download PDF" className={`ui-btn ui-btn--ghost`} style={{ padding: 8, borderRadius: 10 }}><Download className="icon-muted" style={{ width: 16, height: 16 }} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <Modal isOpen={showDetail} onClose={() => setShowDetail(false)} title={selectedReq ? `Request ${selectedReq.requestNo}` : 'Request Details'} size="xl">
        {selectedReq && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Request Info */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, padding: 16, borderRadius: 14, background: dark ? '#0f172a' : '#f9fafb' }}>
              <div>
                <p style={labelStyle}>Student Name</p>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: dark ? '#e2e8f0' : '#111827' }}>{selectedReq.student?.name}</p>
              </div>
              <div>
                <p style={labelStyle}>SAP ID</p>
                <p style={{ margin: 0, fontSize: 14, color: dark ? '#cbd5e1' : '#6b7280' }}>{selectedReq.student?.sapId}</p>
              </div>
              <div>
                <p style={labelStyle}>Year - Division - Batch</p>
                <p style={{ margin: 0, fontSize: 14, color: dark ? '#cbd5e1' : '#6b7280' }}>{selectedReq.student?.year} - {selectedReq.student?.division} - {selectedReq.student?.batch}</p>
              </div>
              <div>
                <p style={labelStyle}>Event Name</p>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: dark ? '#e2e8f0' : '#111827' }}>{selectedReq.eventName}</p>
              </div>
              <div>
                <p style={labelStyle}>Event Type</p>
                <p style={{ margin: 0, fontSize: 14, color: dark ? '#cbd5e1' : '#6b7280' }}>{selectedReq.eventType}</p>
              </div>
              <div>
                <p style={labelStyle}>Status</p>
                <span style={{ fontSize: 11, fontWeight: 700, padding: '6px 10px', borderRadius: 8, background: getStatusColor(selectedReq.status).bg, color: getStatusColor(selectedReq.status).text, textTransform: 'uppercase', letterSpacing: '0.02em', display: 'inline-block' }}>
                  {getStatusColor(selectedReq.status).label}
                </span>
              </div>
              <div>
                <p style={labelStyle}>Organized By</p>
                <p style={{ margin: 0, fontSize: 14, color: dark ? '#cbd5e1' : '#6b7280' }}>{selectedReq.organizedBy}</p>
              </div>
              <div>
                <p style={labelStyle}>Venue</p>
                <p style={{ margin: 0, fontSize: 14, color: dark ? '#cbd5e1' : '#6b7280' }}>{selectedReq.venue}</p>
              </div>
              <div>
                <p style={labelStyle}>Event Dates</p>
                <p style={{ margin: 0, fontSize: 14, color: dark ? '#cbd5e1' : '#6b7280' }}>
                  {selectedReq.eventDates?.map(d => new Date(d).toLocaleDateString('en-IN')).join(', ')}
                </p>
              </div>
            </div>

            {/* Missed Lectures */}
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, color: dark ? '#fff' : '#111827' }}>Missed Lectures ({selectedReq.missedLectures?.length || 0})</h3>
              <div style={{ borderRadius: 12, overflow: 'hidden', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: dark ? '#0f172a' : '#f9fafb', borderBottom: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
                      {['#', 'Date', 'Time', 'Subject', 'Type', 'Faculty'].map(h => (
                        <th key={h} style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: dark ? '#94a3b8' : '#6b7280' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {selectedReq.missedLectures?.map((lec, i) => (
                      <tr key={i} style={{ borderBottom: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }} onMouseEnter={(e) => e.currentTarget.style.background = dark ? '#334155' : '#f9fafb'} onMouseLeave={(e) => e.currentTarget.style.background = dark ? '#1e293b' : '#fff'}>
                        <td style={{ padding: '12px 14px', fontSize: 13, color: dark ? '#cbd5e1' : '#6b7280' }}>{i + 1}</td>
                        <td style={{ padding: '12px 14px', fontSize: 13, color: dark ? '#cbd5e1' : '#6b7280' }}>{new Date(lec.date).toLocaleDateString('en-IN')}</td>
                        <td style={{ padding: '12px 14px', fontSize: 13, color: dark ? '#cbd5e1' : '#6b7280' }}>{lec.startTime} - {lec.endTime}</td>
                        <td style={{ padding: '12px 14px', fontSize: 13, fontWeight: 600, color: dark ? '#e2e8f0' : '#111827' }}>{lec.subjectName}</td>
                        <td style={{ padding: '12px 14px' }}>
                          <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 8px', borderRadius: 6, background: lec.type === 'PR' ? (dark ? 'rgba(34,197,94,0.15)' : '#f0fdf4') : (dark ? 'rgba(249,115,22,0.15)' : '#fff7ed'), color: lec.type === 'PR' ? (dark ? '#86efac' : '#16a34a') : (dark ? '#fb923c' : '#ea580c'), textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                            {lec.type}
                          </span>
                        </td>
                        <td style={{ padding: '12px 14px', fontSize: 13, color: dark ? '#cbd5e1' : '#6b7280' }}>{lec.facultyFullName || lec.facultyShortCode}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Status History */}
            {selectedReq.statusHistory?.length > 0 && (
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, color: dark ? '#fff' : '#111827' }}>Status History</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {selectedReq.statusHistory.map((sh, i) => (
                    <div key={i} style={{ padding: 12, borderRadius: 10, background: dark ? '#0f172a' : '#f9fafb', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '5px 10px', borderRadius: 8, background: getStatusColor(sh.status).bg, color: getStatusColor(sh.status).text, textTransform: 'uppercase', letterSpacing: '0.02em', display: 'inline-block' }}>
                          {getStatusColor(sh.status).label}
                        </span>
                        <span style={{ fontSize: 12, color: dark ? '#94a3b8' : '#6b7280' }}>
                          {new Date(sh.changedAt).toLocaleString('en-IN')}
                        </span>
                      </div>
                      {sh.remarks && <p style={{ fontSize: 13, color: dark ? '#cbd5e1' : '#6b7280', marginTop: 8, marginBottom: 0 }}>Remarks: {sh.remarks}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Section */}
            {(canCoordinatorApprove(selectedReq) || canHODApprove(selectedReq)) && (
              <div style={{ paddingTop: 16, borderTop: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label style={labelStyle}>Remarks (Optional)</label>
                  <textarea value={actionRemarks} onChange={(e) => setActionRemarks(e.target.value)} onFocus={focusH} onBlur={blurH} style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }} placeholder="Add any remarks for this action..." />
                </div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <button onClick={() => handleAction(selectedReq._id, user.role, canCoordinatorApprove(selectedReq) ? 'coord-approve' : 'hod-approve')} disabled={processing} style={{ flex: 1, minWidth: 140, padding: '12px 24px', borderRadius: 12, border: 'none', background: '#10b981', color: '#fff', fontWeight: 700, fontSize: 14, cursor: processing ? 'not-allowed' : 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 10px 25px rgba(16,185,129,0.3)', fontFamily: 'inherit', opacity: processing ? 0.5 : 1 }} onMouseEnter={(e) => !processing && (e.target.style.background = '#059669')} onMouseLeave={(e) => e.target.style.background = '#10b981'}><CheckCircle style={{ width: 18, height: 18 }} /> Approve</button>
                  <button onClick={() => handleAction(selectedReq._id, user.role, canCoordinatorApprove(selectedReq) ? 'coord-reject' : 'hod-reject')} disabled={processing} style={{ flex: 1, minWidth: 140, padding: '12px 24px', borderRadius: 12, border: 'none', background: '#ef4444', color: '#fff', fontWeight: 700, fontSize: 14, cursor: processing ? 'not-allowed' : 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 10px 25px rgba(239,68,68,0.3)', fontFamily: 'inherit', opacity: processing ? 0.5 : 1 }} onMouseEnter={(e) => !processing && (e.target.style.background = '#dc2626')} onMouseLeave={(e) => e.target.style.background = '#ef4444'}><XCircle style={{ width: 18, height: 18 }} /> Reject</button>
                </div>
              </div>
            )}

            {/* Download PDF */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 16, borderTop: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
              <button onClick={() => handleDownloadPDF(selectedReq._id)} style={{ padding: '12px 20px', borderRadius: 12, border: 'none', background: dark ? '#334155' : '#f3f4f6', color: dark ? '#e2e8f0' : '#374151', fontWeight: 600, fontSize: 14, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.background = dark ? '#475569' : '#e5e7eb'} onMouseLeave={(e) => e.target.style.background = dark ? '#334155' : '#f3f4f6'}><Download style={{ width: 16, height: 16 }} /> Download PDF</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
