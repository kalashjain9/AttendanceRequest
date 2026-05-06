import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { createEventTypeAPI, updateEventTypeAPI, deleteEventTypeAPI, getEventTypesAPI } from '../services/api';
import { Modal, LoadingSpinner, EmptyState } from '../components/UIComponents';
import { Plus, Database, User, Bell } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user } = useAuth();
  const { dark } = useTheme();
  const isAdmin = user?.role === 'ADMIN';
  const [loading, setLoading] = useState(true);
  const [eventTypes, setEventTypes] = useState([]);
  const [showEventModal, setShowEventModal] = useState(false);
  const [newEventType, setNewEventType] = useState({ name: '', isActive: true });
  const [editingEventType, setEditingEventType] = useState(null);

  useEffect(() => {
    loadEventTypes();
  }, []);

  const loadEventTypes = async () => {
    try {
      const res = await getEventTypesAPI();
      setEventTypes(res.data);
    } catch (error) {
      toast.error('Failed to load event types');
    } finally {
      setLoading(false);
    }
  };

  const handleAddEventType = async (e) => {
    e.preventDefault();
    if (!isAdmin) {
      toast.error('Only admin can manage event types');
      return;
    }
    try {
      if (editingEventType) {
        await updateEventTypeAPI(editingEventType._id, newEventType);
        toast.success('Event type updated');
      } else {
        await createEventTypeAPI(newEventType);
        toast.success('Event type added');
      }
      setShowEventModal(false);
      setNewEventType({ name: '', isActive: true });
      setEditingEventType(null);
      loadEventTypes();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const handleDeleteEventType = async (id) => {
    if (!isAdmin) {
      toast.error('Only admin can manage event types');
      return;
    }
    if (!confirm('Delete this event type?')) return;
    try {
      await deleteEventTypeAPI(id);
      toast.success('Event type deleted');
      loadEventTypes();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const openEdit = (et) => {
    if (!isAdmin) {
      toast.error('Only admin can manage event types');
      return;
    }
    setEditingEventType(et);
    setNewEventType({ name: et.name, isActive: et.isActive });
    setShowEventModal(true);
  };

  const inputStyle = { width: '100%', padding: '12px 16px', borderRadius: 12, fontSize: 14, outline: 'none', border: dark ? '1px solid #475569' : '1px solid #d1d5db', background: dark ? '#0f172a' : '#f9fafb', color: dark ? '#fff' : '#111827', boxSizing: 'border-box', transition: 'border-color 0.2s', fontFamily: 'inherit' };
  const labelStyle = { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: dark ? '#cbd5e1' : '#374151' };
  const focusH = (e) => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'; };
  const blurH = (e) => { e.target.style.borderColor = dark ? '#475569' : '#d1d5db'; e.target.style.boxShadow = 'none'; };

  if (loading) return <LoadingSpinner />;

  const SettingCard = ({ icon: Icon, title, description, children }) => (
    <div style={{ borderRadius: 16, padding: 20, background: dark ? '#1e293b' : '#fff', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, boxShadow: dark ? '0 4px 6px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
        <div style={{ padding: 12, borderRadius: 12, background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon style={{ width: 24, height: 24, color: '#6366f1' }} />
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0, color: dark ? '#fff' : '#111827' }}>{title}</h3>
          <p style={{ fontSize: 13, color: dark ? '#94a3b8' : '#6b7280', margin: '4px 0 0 0' }}>{description}</p>
        </div>
      </div>
      {children}
    </div>
  );

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 28, animation: 'fadeIn 0.4s ease-out' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: 32, fontWeight: 800, margin: 0, color: dark ? '#fff' : '#111827' }}>Settings & Configuration</h1>
        <p style={{ fontSize: 14, color: dark ? '#94a3b8' : '#6b7280', marginTop: 6 }}>Manage system settings, event types, and application preferences</p>
      </div>

      {/* User Information */}
      <SettingCard icon={User} title="Your Account" description={`Logged in as ${user?.role}`}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          <div style={{ padding: 14, borderRadius: 12, background: dark ? '#0f172a' : '#f9fafb', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: dark ? '#94a3b8' : '#6b7280', margin: '0 0 6px 0' }}>Name</p>
            <p style={{ fontSize: 14, fontWeight: 600, color: dark ? '#e2e8f0' : '#111827', margin: 0 }}>{user?.name}</p>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: dark ? '#0f172a' : '#f9fafb', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: dark ? '#94a3b8' : '#6b7280', margin: '0 0 6px 0' }}>Email</p>
            <p style={{ fontSize: 14, fontWeight: 600, color: dark ? '#e2e8f0' : '#111827', margin: 0 }}>{user?.email}</p>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: dark ? '#0f172a' : '#f9fafb', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: dark ? '#94a3b8' : '#6b7280', margin: '0 0 6px 0' }}>Role</p>
            <p style={{ fontSize: 14, fontWeight: 600, color: dark ? '#e2e8f0' : '#111827', margin: 0 }}>
              <span style={{ fontSize: 11, fontWeight: 700, padding: '5px 10px', borderRadius: 8, background: 'rgba(99,102,241,0.1)', color: '#6366f1', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                {user?.role?.replace(/_/g, ' ')}
              </span>
            </p>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: dark ? '#0f172a' : '#f9fafb', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: dark ? '#94a3b8' : '#6b7280', margin: '0 0 6px 0' }}>Department</p>
            <p style={{ fontSize: 14, fontWeight: 600, color: dark ? '#e2e8f0' : '#111827', margin: 0 }}>{user?.department || 'â€”'}</p>
          </div>
        </div>
      </SettingCard>

      {/* System Information */}
      <SettingCard icon={Database} title="System Information" description="Application and database configuration">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          <div style={{ padding: 14, borderRadius: 12, background: dark ? '#0f172a' : '#f9fafb', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: dark ? '#94a3b8' : '#6b7280', margin: '0 0 6px 0' }}>App Version</p>
            <p style={{ fontSize: 14, fontWeight: 600, color: dark ? '#e2e8f0' : '#111827', margin: 0 }}>v1.0.0</p>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: dark ? '#0f172a' : '#f9fafb', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: dark ? '#94a3b8' : '#6b7280', margin: '0 0 6px 0' }}>Database</p>
            <p style={{ fontSize: 14, fontWeight: 600, color: dark ? '#e2e8f0' : '#111827', margin: 0 }}>SQLite</p>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: dark ? '#0f172a' : '#f9fafb', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: dark ? '#94a3b8' : '#6b7280', margin: '0 0 6px 0' }}>Status</p>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#10b981', margin: 0 }}>â— Connected</p>
          </div>
          <div style={{ padding: 14, borderRadius: 12, background: dark ? '#0f172a' : '#f9fafb', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: dark ? '#94a3b8' : '#6b7280', margin: '0 0 6px 0' }}>Updated</p>
            <p style={{ fontSize: 14, fontWeight: 600, color: dark ? '#e2e8f0' : '#111827', margin: 0 }}>Today</p>
          </div>
        </div>
      </SettingCard>

      {/* Event Types Management */}
      <SettingCard icon={Bell} title="Event Types" description="Manage available event types for requests">
        <div>
          {isAdmin && (
            <button onClick={() => { setEditingEventType(null); setNewEventType({ name: '', isActive: true }); setShowEventModal(true); }} className="ui-btn ui-btn--primary" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: 12, fontSize: 13 }}>
              <Plus style={{ width: 16, height: 16 }} /> Add Event Type
            </button>
          )}
          {eventTypes.length === 0 ? (
            <EmptyState icon={Bell} title="No event types" description="Create an event type to get started" />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 12 }}>
              {eventTypes.map(et => (
                <div key={et._id} style={{ padding: 14, borderRadius: 12, background: dark ? '#0f172a' : '#f9fafb', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: dark ? '#e2e8f0' : '#111827', margin: 0 }}>{et.name}</p>
                    <span style={{ fontSize: 11, fontWeight: 600, padding: '4px 8px', borderRadius: 6, background: et.isActive ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: et.isActive ? '#10b981' : '#ef4444', textTransform: 'uppercase', letterSpacing: '0.02em', display: 'inline-block', marginTop: 6 }}>
                      {et.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  {isAdmin && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => openEdit(et)} className="ui-btn ui-btn--ghost" style={{ padding: '8px 10px' }}>Edit</button>
                      <button onClick={() => handleDeleteEventType(et._id)} className="ui-btn ui-btn--ghost" style={{ padding: '8px 10px', background: dark ? undefined : '#fee2e2', color: dark ? undefined : '#b91c1c' }}>Delete</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </SettingCard>

      {/* Event Type Modal */}
      <Modal isOpen={isAdmin && showEventModal} onClose={() => setShowEventModal(false)} title={editingEventType ? 'Edit Event Type' : 'Add Event Type'}>
        <form onSubmit={handleAddEventType} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={labelStyle}>Event Type Name</label>
            <input style={inputStyle} value={newEventType.name} onChange={(e) => setNewEventType({ ...newEventType, name: e.target.value })} onFocus={focusH} onBlur={blurH} placeholder="e.g., Hackathon, Conference, Workshop" required />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, background: dark ? '#0f172a' : '#f9fafb', border: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
            <input type="checkbox" checked={newEventType.isActive} onChange={(e) => setNewEventType({ ...newEventType, isActive: e.target.checked })} style={{ cursor: 'pointer', width: 18, height: 18 }} />
            <label style={{ fontSize: 14, color: dark ? '#e2e8f0' : '#111827', cursor: 'pointer', margin: 0, fontWeight: 500 }}>Mark as Active</label>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 12, borderTop: `1px solid ${dark ? '#334155' : '#e5e7eb'}` }}>
            <button type="button" onClick={() => setShowEventModal(false)} style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: dark ? '#334155' : '#f3f4f6', color: dark ? '#e2e8f0' : '#374151', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.background = dark ? '#475569' : '#e5e7eb'} onMouseLeave={(e) => e.target.style.background = dark ? '#334155' : '#f3f4f6'}>Cancel</button>
            <button type="submit" style={{ padding: '12px 24px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', fontWeight: 700, cursor: 'pointer', boxShadow: '0 10px 30px rgba(99,102,241,0.3)', transition: 'all 0.2s', fontFamily: 'inherit' }} onMouseEnter={(e) => e.target.style.boxShadow = '0 15px 40px rgba(99,102,241,0.4)'} onMouseLeave={(e) => e.target.style.boxShadow = '0 10px 30px rgba(99,102,241,0.3)'}>{editingEventType ? 'Update' : 'Create'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
