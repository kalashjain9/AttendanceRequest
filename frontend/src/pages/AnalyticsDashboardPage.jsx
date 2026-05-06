import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { getDashboardAnalyticsAPI } from '../services/api';
import { LoadingSpinner } from '../components/UIComponents';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, Calendar, Users, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AnalyticsDashboardPage() {
  const { dark } = useTheme();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30'); // 30, 90, 365 days

  useEffect(() => { loadAnalytics(); }, [timeRange]);

  const loadAnalytics = async () => {
    try {
      const res = await getDashboardAnalyticsAPI({ days: parseInt(timeRange) });
      setAnalytics(res.data);
    } catch (error) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444'];
  const chartBg = dark ? '#0f172a' : '#fff';
  const chartTextColor = dark ? '#cbd5e1' : '#6b7280';
  const gridColor = dark ? '#334155' : '#e5e7eb';

  const KPICard = ({ icon: Icon, label, value, color }) => (
    <div style={{ borderRadius: 16, padding: 20, background: dark ? '#1e293b' : '#fff', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, boxShadow: dark ? '0 4px 6px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: dark ? '#94a3b8' : '#6b7280', margin: '0 0 8px 0' }}>{label}</p>
          <p style={{ fontSize: 32, fontWeight: 800, color: dark ? '#fff' : '#111827', margin: 0 }}>{value}</p>
        </div>
        <div style={{ padding: 12, borderRadius: 12, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon style={{ width: 24, height: 24, color: '#fff' }} />
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 28, animation: 'fadeIn 0.4s ease-out' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 800, margin: 0, color: dark ? '#fff' : '#111827' }}>Analytics Dashboard</h1>
          <p style={{ fontSize: 14, color: dark ? '#94a3b8' : '#6b7280', marginTop: 6 }}>Track request trends, approval rates, and key metrics</p>
        </div>
        <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)} className="ui-input" style={{ padding: '10px 16px', borderRadius: 12, border: `1px solid ${dark ? '#475569' : '#d1d5db'}`, background: dark ? '#0f172a' : '#f9fafb', color: dark ? '#fff' : '#111827', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
          <option value="30">Last 30 Days</option>
          <option value="90">Last 90 Days</option>
          <option value="365">Last Year</option>
        </select>
      </div>

      {/* KPI Grid */}
      {analytics?.kpis && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          <KPICard icon={FileText} label="Total Requests" value={analytics.kpis.totalRequests || 0} color="rgba(99,102,241,0.15)" />
          <KPICard icon={TrendingUp} label="Pending" value={analytics.kpis.pending || 0} color="rgba(244,63,94,0.15)" />
          <KPICard icon={Users} label="Approved" value={analytics.kpis.approved || 0} color="rgba(16,185,129,0.15)" />
          <KPICard icon={Calendar} label="Approval Rate" value={`${analytics.kpis.approvalRate?.toFixed(1) || 0}%`} color="rgba(59,130,246,0.15)" />
        </div>
      )}

      {/* Charts Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: 20 }}>
        {/* Requests Over Time */}
        <div style={{ borderRadius: 16, padding: 20, background: dark ? '#1e293b' : '#fff', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, boxShadow: dark ? '0 4px 6px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginTop: 0, marginBottom: 16, color: dark ? '#fff' : '#111827' }}>Requests Over Time</h3>
          {analytics?.requestsOverTime && analytics.requestsOverTime.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analytics.requestsOverTime}>
                <defs>
                  <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="date" stroke={chartTextColor} style={{ fontSize: 12 }} />
                <YAxis stroke={chartTextColor} style={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ background: dark ? '#0f172a' : '#fff', border: `1px solid ${gridColor}`, borderRadius: 10, color: dark ? '#fff' : '#111827' }} />
                <Area type="monotone" dataKey="count" stroke="#6366f1" fillOpacity={1} fill="url(#colorArea)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ fontSize: 14, color: dark ? '#94a3b8' : '#6b7280', textAlign: 'center', padding: '40px 0', margin: 0 }}>No data available</p>
          )}
        </div>

        {/* Status Distribution */}
        <div style={{ borderRadius: 16, padding: 20, background: dark ? '#1e293b' : '#fff', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, boxShadow: dark ? '0 4px 6px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginTop: 0, marginBottom: 16, color: dark ? '#fff' : '#111827' }}>Status Distribution</h3>
          {analytics?.statusDistribution && analytics.statusDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={analytics.statusDistribution} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={80} fill="#8884d8" dataKey="count">
                  {analytics.statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: dark ? '#0f172a' : '#fff', border: `1px solid ${gridColor}`, borderRadius: 10, color: dark ? '#fff' : '#111827' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ fontSize: 14, color: dark ? '#94a3b8' : '#6b7280', textAlign: 'center', padding: '40px 0', margin: 0 }}>No data available</p>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: 20 }}>
        {/* Approval Timeline */}
        <div style={{ borderRadius: 16, padding: 20, background: dark ? '#1e293b' : '#fff', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, boxShadow: dark ? '0 4px 6px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginTop: 0, marginBottom: 16, color: dark ? '#fff' : '#111827' }}>Approval Timeline</h3>
          {analytics?.approvalTimeline && analytics.approvalTimeline.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.approvalTimeline}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="date" stroke={chartTextColor} style={{ fontSize: 12 }} />
                <YAxis stroke={chartTextColor} style={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ background: dark ? '#0f172a' : '#fff', border: `1px solid ${gridColor}`, borderRadius: 10, color: dark ? '#fff' : '#111827' }} />
                <Legend />
                <Line type="monotone" dataKey="approved" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
                <Line type="monotone" dataKey="pending" stroke="#f59e0b" strokeWidth={2} dot={{ fill: '#f59e0b' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ fontSize: 14, color: dark ? '#94a3b8' : '#6b7280', textAlign: 'center', padding: '40px 0', margin: 0 }}>No data available</p>
          )}
        </div>

        {/* Event Type Distribution */}
        <div style={{ borderRadius: 16, padding: 20, background: dark ? '#1e293b' : '#fff', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, boxShadow: dark ? '0 4px 6px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginTop: 0, marginBottom: 16, color: dark ? '#fff' : '#111827' }}>Top Event Types</h3>
          {analytics?.topEventTypes && analytics.topEventTypes.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.topEventTypes}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="eventType" stroke={chartTextColor} style={{ fontSize: 12 }} />
                <YAxis stroke={chartTextColor} style={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ background: dark ? '#0f172a' : '#fff', border: `1px solid ${gridColor}`, borderRadius: 10, color: dark ? '#fff' : '#111827' }} />
                <Bar dataKey="count" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ fontSize: 14, color: dark ? '#94a3b8' : '#6b7280', textAlign: 'center', padding: '40px 0', margin: 0 }}>No data available</p>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      {analytics?.summary && (
        <div style={{ borderRadius: 16, padding: 20, background: dark ? '#1e293b' : '#fff', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, boxShadow: dark ? '0 4px 6px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginTop: 0, marginBottom: 16, color: dark ? '#fff' : '#111827' }}>Summary</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            {Object.entries(analytics.summary).map(([key, value]) => (
              <div key={key} style={{ padding: 14, borderRadius: 12, background: dark ? '#0f172a' : '#f9fafb', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: dark ? '#94a3b8' : '#6b7280', margin: '0 0 6px 0', textTransform: 'capitalize' }}>{key.replace(/([A-Z])/g, ' $1')}</p>
                <p style={{ fontSize: 20, fontWeight: 700, color: dark ? '#fff' : '#111827', margin: 0 }}>{value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
