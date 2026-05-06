import { useTheme } from '../context/ThemeContext';

const colorMap = {
  indigo: { bg: '#6366f1', light: '#eef2ff', text: '#4338ca' },
  cyan: { bg: '#06b6d4', light: '#ecfeff', text: '#0e7490' },
  emerald: { bg: '#10b981', light: '#ecfdf5', text: '#047857' },
  green: { bg: '#10b981', light: '#ecfdf5', text: '#047857' },
  red: { bg: '#ef4444', light: '#fef2f2', text: '#b91c1c' },
  amber: { bg: '#f59e0b', light: '#fffbeb', text: '#b45309' },
  purple: { bg: '#8b5cf6', light: '#f5f3ff', text: '#6d28d9' },
  violet: { bg: '#8b5cf6', light: '#f5f3ff', text: '#6d28d9' },
  rose: { bg: '#f43f5e', light: '#fff1f2', text: '#be123c' },
  teal: { bg: '#14b8a6', light: '#f0fdfa', text: '#0f766e' },
};

export function KPICard({ title, value, subtitle, icon: Icon, color = 'indigo', trend }) {
  const { dark } = useTheme();
  const c = colorMap[color] || colorMap.indigo;

  return (
    <div style={{
      borderRadius: 16, padding: '20px', transition: 'all 0.3s',
      background: dark ? '#1e293b' : '#ffffff',
      border: dark ? '1px solid #334155' : '1px solid #f1f5f9',
      boxShadow: dark ? 'none' : '0 1px 3px rgba(0,0,0,0.05)',
    }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.1)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = dark ? 'none' : '0 1px 3px rgba(0,0,0,0.05)'; }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 13, fontWeight: 500, color: dark ? '#94a3b8' : '#6b7280', marginBottom: 4 }}>{title}</p>
          <h3 style={{ fontSize: 28, fontWeight: 800, color: dark ? '#fff' : '#111827', lineHeight: 1.2, wordBreak: 'break-word' }}>{value}</h3>
          {subtitle && <p style={{ fontSize: 12, color: dark ? '#64748b' : '#9ca3af', marginTop: 4 }}>{subtitle}</p>}
          {trend !== undefined && trend !== null && (
            <p style={{ fontSize: 12, fontWeight: 600, marginTop: 4, color: trend > 0 ? '#10b981' : '#ef4444' }}>
              {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% from last month
            </p>
          )}
        </div>
        {Icon && (
          <div style={{
            width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `linear-gradient(135deg, ${c.bg}, ${c.bg}dd)`,
            boxShadow: `0 8px 20px ${c.bg}33`, flexShrink: 0, marginLeft: 12,
          }}>
            <Icon style={{ width: 24, height: 24, color: 'white' }} />
          </div>
        )}
      </div>
    </div>
  );
}

export function StatusBadge({ status }) {
  const configs = {
    PENDING: { bg: '#fef3c7', darkBg: 'rgba(245,158,11,0.15)', color: '#b45309', darkColor: '#fbbf24', dot: '#f59e0b', label: 'Pending' },
    COORDINATOR_APPROVED: { bg: '#dbeafe', darkBg: 'rgba(59,130,246,0.15)', color: '#1d4ed8', darkColor: '#60a5fa', dot: '#3b82f6', label: 'Coordinator Approved' },
    HOD_APPROVED: { bg: '#d1fae5', darkBg: 'rgba(16,185,129,0.15)', color: '#047857', darkColor: '#34d399', dot: '#10b981', label: 'Approved' },
    REJECTED: { bg: '#fee2e2', darkBg: 'rgba(239,68,68,0.15)', color: '#b91c1c', darkColor: '#f87171', dot: '#ef4444', label: 'Rejected' },
  };
  const { dark } = useTheme();
  const c = configs[status] || configs.PENDING;

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: '4px 10px', borderRadius: 99,
      fontSize: 12, fontWeight: 600,
      background: dark ? c.darkBg : c.bg, color: dark ? c.darkColor : c.color,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.dot, marginRight: 6 }} />
      {c.label}
    </span>
  );
}

export function LoadingSpinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 0' }}>
      <div style={{
        width: 40, height: 40, borderRadius: '50%',
        border: '4px solid #c7d2fe', borderTopColor: '#6366f1',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description }) {
  const { dark } = useTheme();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 16px' }}>
      {Icon && <Icon style={{ width: 56, height: 56, color: dark ? '#334155' : '#d1d5db', marginBottom: 16 }} />}
      <h3 style={{ fontSize: 16, fontWeight: 600, color: dark ? '#64748b' : '#6b7280', marginBottom: 4 }}>{title}</h3>
      {description && <p style={{ fontSize: 14, color: dark ? '#475569' : '#9ca3af' }}>{description}</p>}
    </div>
  );
}

export function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  const { dark } = useTheme();
  if (!isOpen) return null;

  const widths = { sm: 448, md: 512, lg: 672, xl: 896 };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={onClose}>
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} />
      <div
        style={{
          position: 'relative', width: '100%', maxWidth: widths[size] || 512,
          borderRadius: 20, maxHeight: '90vh', overflowY: 'auto',
          background: dark ? '#1e293b' : '#ffffff',
          border: dark ? '1px solid #334155' : 'none',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
          animation: 'modalIn 0.25s ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{
          position: 'sticky', top: 0, zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px', borderBottom: dark ? '1px solid #334155' : '1px solid #e5e7eb',
          background: dark ? '#1e293b' : '#ffffff', borderRadius: '20px 20px 0 0',
        }}>
          <h3 style={{ fontSize: 17, fontWeight: 700, color: dark ? '#fff' : '#111827' }}>{title}</h3>
          <button onClick={onClose} style={{
            padding: 4, borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 18, lineHeight: 1,
            background: 'transparent', color: dark ? '#94a3b8' : '#9ca3af',
            transition: 'background 0.2s',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.background = dark ? '#334155' : '#f3f4f6'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >✕</button>
        </div>
        <div style={{ padding: 20 }}>{children}</div>
      </div>
      <style>{`@keyframes modalIn { from { opacity:0; transform:scale(0.95); } to { opacity:1; transform:scale(1); } }`}</style>
    </div>
  );
}
