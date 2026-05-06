import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  LayoutDashboard, FileText, Users, Calendar, BarChart3,
  LogOut, Sun, Moon, GraduationCap, ClipboardCheck, Settings,
  ChevronLeft, ChevronRight, Menu, X, PlusCircle,
} from 'lucide-react';
import { useState, useEffect } from 'react';

const roleNavItems = {
  ADMIN: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/users', icon: Users, label: 'User Management' },
    { to: '/timetable', icon: Calendar, label: 'Timetable' },
    { to: '/requests', icon: FileText, label: 'All Requests' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ],
  STUDENT: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/new-request', icon: PlusCircle, label: 'New Request' },
    { to: '/requests', icon: ClipboardCheck, label: 'My Requests' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ],
  FACULTY_COORDINATOR: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/requests', icon: FileText, label: 'Pending Requests' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ],
  HOD: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/requests', icon: FileText, label: 'Requests' },
    { to: '/timetable', icon: Calendar, label: 'Timetable' },
    { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  useEffect(() => {
    const handleResize = () => { if (window.innerWidth >= 1024) setMobileOpen(false); };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navItems = roleNavItems[user?.role] || [];

  const handleLogout = () => { logout(); navigate('/login'); };

  const roleBadge = {
    ADMIN: { color: 'bg-red-500', label: 'Admin' },
    STUDENT: { color: 'bg-blue-500', label: 'Student' },
    FACULTY_COORDINATOR: { color: 'bg-green-500', label: 'Coordinator' },
    HOD: { color: 'bg-purple-500', label: 'HOD' },
  };
  const badge = roleBadge[user?.role] || { color: 'bg-gray-500', label: 'User' };

  const sidebarInner = (
    <>
      {/* Logo */}
      <div style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: dark ? '1px solid rgba(51,65,85,0.6)' : '1px solid #e5e7eb' }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <GraduationCap style={{ width: 24, height: 24, color: 'white' }} />
        </div>
        {!collapsed && (
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: dark ? '#fff' : '#111827', lineHeight: 1.3 }}>AI-DS Attendance</div>
            <div style={{ fontSize: 11, color: dark ? '#64748b' : '#9ca3af' }}>DJSCE, Mumbai</div>
          </div>
        )}
        <button onClick={() => setMobileOpen(false)}
          style={{ marginLeft: 'auto', padding: 6, borderRadius: 8, background: 'none', border: 'none', cursor: 'pointer', color: dark ? '#94a3b8' : '#6b7280', display: 'none' }}
          className="lg-hidden-close">
          <X style={{ width: 20, height: 20 }} />
        </button>
      </div>

      {/* User Info */}
      {!collapsed && (
        <div style={{ padding: '14px 16px', borderBottom: dark ? '1px solid rgba(51,65,85,0.6)' : '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: 14, flexShrink: 0,
              background: user?.role === 'ADMIN' ? '#ef4444' : user?.role === 'STUDENT' ? '#3b82f6' : user?.role === 'FACULTY_COORDINATOR' ? '#22c55e' : '#a855f7'
            }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13, color: dark ? '#fff' : '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name}
              </div>
              <span style={{
                display: 'inline-block', fontSize: 10, padding: '2px 8px', borderRadius: 99, color: 'white', fontWeight: 600, marginTop: 2,
                background: user?.role === 'ADMIN' ? '#ef4444' : user?.role === 'STUDENT' ? '#3b82f6' : user?.role === 'FACULTY_COORDINATOR' ? '#22c55e' : '#a855f7'
              }}>
                {badge.label}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav style={{ flex: 1, padding: 12, display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 12,
              padding: collapsed ? '10px 8px' : '10px 12px',
              borderRadius: 12, textDecoration: 'none', transition: 'all 0.2s',
              justifyContent: collapsed ? 'center' : 'flex-start',
              background: isActive ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'transparent',
              color: isActive ? 'white' : (dark ? '#94a3b8' : '#4b5563'),
              boxShadow: isActive ? '0 8px 25px -5px rgba(99,102,241,0.3)' : 'none',
              fontWeight: isActive ? 600 : 500,
            })}
            onMouseEnter={(e) => {
              if (!e.currentTarget.style.background.includes('gradient')) {
                e.currentTarget.style.background = dark ? 'rgba(30,41,59,0.8)' : '#f3f4f6';
                e.currentTarget.style.color = dark ? '#fff' : '#111827';
              }
            }}
            onMouseLeave={(e) => {
              if (!e.currentTarget.style.background.includes('gradient')) {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = dark ? '#94a3b8' : '#4b5563';
              }
            }}
          >
            <item.icon style={{ width: 20, height: 20, flexShrink: 0 }} />
            {!collapsed && <span style={{ fontSize: 14 }}>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div style={{ padding: 12, borderTop: dark ? '1px solid rgba(51,65,85,0.6)' : '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <button onClick={toggleTheme}
          style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: collapsed ? '10px 8px' : '10px 12px',
            borderRadius: 12, width: '100%', border: 'none', cursor: 'pointer', background: 'transparent',
            color: dark ? '#94a3b8' : '#4b5563', fontSize: 14, fontWeight: 500,
            justifyContent: collapsed ? 'center' : 'flex-start', transition: 'all 0.2s', fontFamily: 'inherit',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = dark ? 'rgba(30,41,59,0.8)' : '#f3f4f6'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
        >
          {dark ? <Sun style={{ width: 20, height: 20 }} /> : <Moon style={{ width: 20, height: 20 }} />}
          {!collapsed && (dark ? 'Light Mode' : 'Dark Mode')}
        </button>
        <button onClick={handleLogout}
          style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: collapsed ? '10px 8px' : '10px 12px',
            borderRadius: 12, width: '100%', border: 'none', cursor: 'pointer', background: 'transparent',
            color: '#f87171', fontSize: 14, fontWeight: 500,
            justifyContent: collapsed ? 'center' : 'flex-start', transition: 'all 0.2s', fontFamily: 'inherit',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
        >
          <LogOut style={{ width: 20, height: 20 }} />
          {!collapsed && 'Logout'}
        </button>
      </div>
    </>
  );

  const sidebarWidth = collapsed ? 72 : 256;

  return (
    <>
      {/* Mobile top bar */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 40,
        display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
        background: dark ? '#0f172a' : '#fff',
        borderBottom: dark ? '1px solid rgba(51,65,85,0.6)' : '1px solid #e5e7eb',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      }}
        className="mobile-topbar"
      >
        <button onClick={() => setMobileOpen(true)} style={{
          padding: 8, borderRadius: 10, background: 'none', border: 'none', cursor: 'pointer',
          color: dark ? '#cbd5e1' : '#4b5563',
        }}>
          <Menu style={{ width: 22, height: 22 }} />
        </button>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <GraduationCap style={{ width: 18, height: 18, color: 'white' }} />
        </div>
        <span style={{ fontWeight: 700, fontSize: 14, color: dark ? '#fff' : '#111827' }}>AI-DS Attendance</span>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 45, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          className="mobile-overlay"
        />
      )}

      {/* Sidebar */}
      <aside style={{
        width: sidebarWidth,
        minWidth: sidebarWidth,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: dark ? '#0f172a' : '#ffffff',
        borderRight: dark ? '1px solid rgba(51,65,85,0.6)' : '1px solid #e5e7eb',
        transition: 'all 0.3s ease',
        flexShrink: 0,
        position: 'relative',
        zIndex: 30,
      }}
        className="desktop-sidebar"
      >
        {sidebarInner}

        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(!collapsed)}
          style={{
            position: 'absolute', right: -12, top: 80,
            width: 24, height: 24, borderRadius: '50%',
            border: dark ? '1px solid #475569' : '1px solid #d1d5db',
            background: dark ? '#1e293b' : '#fff',
            color: dark ? '#94a3b8' : '#6b7280',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            zIndex: 10,
          }}
          className="collapse-btn"
        >
          {collapsed ? <ChevronRight style={{ width: 12, height: 12 }} /> : <ChevronLeft style={{ width: 12, height: 12 }} />}
        </button>
      </aside>

      {/* Mobile sidebar (overlay) */}
      <aside style={{
        position: 'fixed', top: 0, left: 0, zIndex: 50,
        width: 288, height: '100vh',
        display: 'flex', flexDirection: 'column',
        background: dark ? '#0f172a' : '#ffffff',
        boxShadow: '4px 0 25px rgba(0,0,0,0.15)',
        transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.3s ease',
      }}
        className="mobile-sidebar"
      >
        {sidebarInner}
      </aside>

      {/* CSS for responsive visibility */}
      <style>{`
        .mobile-topbar { display: flex !important; }
        .desktop-sidebar { display: none !important; }
        .mobile-sidebar .lg-hidden-close { display: block !important; }
        .collapse-btn { display: none !important; }
        @media (min-width: 1024px) {
          .mobile-topbar { display: none !important; }
          .mobile-sidebar { display: none !important; }
          .mobile-overlay { display: none !important; }
          .desktop-sidebar { display: flex !important; }
          .collapse-btn { display: flex !important; }
        }
      `}</style>
    </>
  );
}
