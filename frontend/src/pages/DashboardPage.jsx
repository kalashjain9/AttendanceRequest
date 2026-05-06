import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getRequestsAPI, getDashboardAnalyticsAPI } from '../services/api';
import { KPICard, StatusBadge, LoadingSpinner } from '../components/UIComponents';
import { FileText, Clock, CheckCircle, XCircle, TrendingUp, Users, BarChart3, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const { user } = useAuth();
  const { dark } = useTheme();
  const navigate = useNavigate();
  const [recentRequests, setRecentRequests] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [reqRes] = await Promise.all([
        getRequestsAPI({ limit: 5 }),
      ]);
      setRecentRequests(reqRes.data.requests);

      if (['ADMIN', 'HOD', 'FACULTY_COORDINATOR'].includes(user.role)) {
        const analyticsRes = await getDashboardAnalyticsAPI({});
        setAnalytics(analyticsRes.data);
      }
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const kpi = analytics?.kpis;

  return (
    <div className="page-shell" style={{ animation: 'fadeIn 0.4s ease-out' }}>
      {/* Welcome */}
      <div className="page-hero" style={{
        borderRadius: 16, padding: '24px',
        background: dark
          ? 'linear-gradient(135deg, rgba(37,99,235,0.28), rgba(8,47,73,0.4))'
          : 'linear-gradient(135deg, #dbeafe, #ecfeff)',
        border: dark ? '1px solid #334155' : '1px solid #bfdbfe',
      }}>
        <div>
          <h1 className="page-title" style={{ color: dark ? '#fff' : '#111827' }}>
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="page-subtitle">
            {user?.role === 'STUDENT' ? 'Manage your attendance requests from here.' :
              user?.role === 'FACULTY_COORDINATOR' ? 'Review and approve student attendance requests.' :
                user?.role === 'HOD' ? 'Overview of all department attendance requests.' :
                  'Full system control and analytics.'}
          </p>
        </div>
        <div style={{
          borderRadius: 12,
          padding: '8px 12px',
          background: dark ? 'rgba(15,23,42,0.55)' : 'rgba(255,255,255,0.65)',
          border: dark ? '1px solid rgba(51,65,85,0.8)' : '1px solid rgba(191,219,254,0.9)',
          fontSize: 12,
          fontWeight: 700,
          color: dark ? '#93c5fd' : '#1d4ed8',
        }}>
          {user?.role?.replace('_', ' ')}
        </div>
      </div>

      {/* KPI Cards */}
      {kpi && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          <KPICard title="Total Requests" value={kpi.totalRequests} icon={FileText} color="indigo" />
          <KPICard title="Pending" value={kpi.pending} icon={Clock} color="amber" />
          <KPICard title="Approved" value={kpi.approved} subtitle={`${kpi.approvalRate?.toFixed(1) || 0}% rate`} icon={CheckCircle} color="green" />
          <KPICard title="Avg. Approval Time" value={`${kpi.avgApprovalTime?.toFixed(0) || 0}m`} icon={TrendingUp} color="cyan" />
        </div>
      )}

      {/* Student Quick Actions */}
      {user?.role === 'STUDENT' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          <button onClick={() => navigate('/new-request')} className="ui-btn ui-btn--ghost" style={{ borderRadius: 16, padding: 24, textAlign: 'left', cursor: 'pointer', transition: 'all 0.3s', background: dark ? '#1e293b' : '#fff', border: dark ? '1px solid #334155' : '1px solid #e5e7eb' }}>
            <FileText style={{ width: 40, height: 40, color: '#6366f1', marginBottom: 12 }} />
            <h3 style={{ fontSize: 18, fontWeight: 700, color: dark ? '#fff' : '#111827', margin: 0 }}>New Request</h3>
            <p style={{ fontSize: 14, color: dark ? '#94a3b8' : '#6b7280', marginTop: 4 }}>Submit a new attendance request</p>
          </button>
          <button onClick={() => navigate('/requests')} className="ui-btn ui-btn--ghost" style={{ borderRadius: 16, padding: 24, textAlign: 'left', cursor: 'pointer', transition: 'all 0.3s', background: dark ? '#1e293b' : '#fff', border: dark ? '1px solid #334155' : '1px solid #e5e7eb' }}>
            <BarChart3 style={{ width: 40, height: 40, color: '#06b6d4', marginBottom: 12 }} />
            <h3 style={{ fontSize: 18, fontWeight: 700, color: dark ? '#fff' : '#111827', margin: 0 }}>My Requests</h3>
            <p style={{ fontSize: 14, color: dark ? '#94a3b8' : '#6b7280', marginTop: 4 }}>View all your submitted requests</p>
          </button>
        </div>
      )}

      {/* Recent Requests */}
      <div className="panel" style={{
        borderRadius: 16, overflow: 'hidden',
        background: dark ? 'rgba(15,23,42,0.55)' : 'rgba(255,255,255,0.94)',
        border: dark ? '1px solid #334155' : '1px solid #dbe3ef',
        boxShadow: dark ? 'none' : '0 12px 30px rgba(15,23,42,0.06)',
      }}>
        <div className="panel-header" style={{ padding: '14px 18px' }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: dark ? '#fff' : '#111827', margin: 0 }}>Recent Requests</h2>
        </div>
        <div className="responsive-table">
          {recentRequests.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center' }}>
              <AlertCircle style={{ width: 48, height: 48, color: dark ? '#334155' : '#d1d5db', margin: '0 auto 12px' }} />
              <p style={{ color: dark ? '#94a3b8' : '#6b7280' }}>No requests yet</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: dark ? 'rgba(15,23,42,0.5)' : '#f9fafb' }}>
                  {['Request #', ...(user?.role !== 'STUDENT' ? ['Student'] : []), 'Event', 'Status', 'Date'].map(h => (
                    <th key={h} style={{ padding: '10px 24px', textAlign: 'left', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: dark ? '#64748b' : '#6b7280' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentRequests.map((req, i) => (
                  <tr key={req._id} onClick={() => navigate('/requests')}
                    style={{ cursor: 'pointer', borderTop: i > 0 ? (dark ? '1px solid #1e293b' : '1px solid #f3f4f6') : 'none', transition: 'background 0.2s' }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = dark ? 'rgba(51,65,85,0.3)' : '#f9fafb'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                  >
                    <td style={{ padding: '14px 24px', fontSize: 14, fontWeight: 600, color: dark ? '#818cf8' : '#4f46e5' }}>{req.requestNo}</td>
                    {user?.role !== 'STUDENT' && <td style={{ padding: '14px 24px', fontSize: 14, color: dark ? '#cbd5e1' : '#374151' }}>{req.student?.name}</td>}
                    <td style={{ padding: '14px 24px', fontSize: 14, color: dark ? '#cbd5e1' : '#374151' }}>{req.eventName}</td>
                    <td style={{ padding: '14px 24px' }}><StatusBadge status={req.status} /></td>
                    <td style={{ padding: '14px 24px', fontSize: 14, color: dark ? '#64748b' : '#6b7280' }}>
                      {new Date(req.createdAt).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </div>
  );
}
