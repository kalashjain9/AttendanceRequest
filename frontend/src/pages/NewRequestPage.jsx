import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getEventTypesAPI, getLecturesForDatesAPI, createRequestAPI } from '../services/api';
import { LoadingSpinner } from '../components/UIComponents';
import { Calendar, Upload, CheckSquare, Square } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function NewRequestPage() {
  const { user } = useAuth();
  const { dark } = useTheme();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [eventTypes, setEventTypes] = useState([]);
  const [lectures, setLectures] = useState([]);
  const [selectedLectures, setSelectedLectures] = useState([]);
  const [loadingLectures, setLoadingLectures] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [proofFile, setProofFile] = useState(null);
  const [formData, setFormData] = useState({ eventType: '', eventName: '', organizedBy: '', venue: '', eventDates: [], studentRemarks: '' });
  const [dateInput, setDateInput] = useState('');

  useEffect(() => { getEventTypesAPI().then(r => setEventTypes(r.data)).catch(() => {}); }, []);

  const addDate = () => {
    if (!dateInput) return;
    if (formData.eventDates.includes(dateInput)) { toast.error('Date already added'); return; }
    setFormData({ ...formData, eventDates: [...formData.eventDates, dateInput] });
    setDateInput('');
  };
  const removeDate = (date) => setFormData({ ...formData, eventDates: formData.eventDates.filter(d => d !== date) });

  const fetchLectures = async () => {
    if (formData.eventDates.length === 0) { toast.error('Please add at least one date'); return; }
    setLoadingLectures(true);
    try {
      const res = await getLecturesForDatesAPI({ dates: formData.eventDates, year: user.year || 'TY', division: user.division || '1', batch: user.batch });
      setLectures(res.data);
      setSelectedLectures(res.data.map((_, i) => i));
      setStep(2);
    } catch { toast.error('Failed to fetch lectures'); } finally { setLoadingLectures(false); }
  };

  const toggleLecture = (i) => setSelectedLectures(p => p.includes(i) ? p.filter(x => x !== i) : [...p, i]);

  const handleSubmit = async () => {
    if (selectedLectures.length === 0) { toast.error('Select at least one lecture'); return; }
    setSubmitting(true);
    const fd = new FormData();
    fd.append('eventType', formData.eventType); fd.append('eventName', formData.eventName);
    fd.append('organizedBy', formData.organizedBy); fd.append('venue', formData.venue);
    fd.append('studentRemarks', formData.studentRemarks);
    fd.append('eventDates', JSON.stringify(formData.eventDates));
    fd.append('missedLectures', JSON.stringify(selectedLectures.map(i => lectures[i])));
    if (proofFile) fd.append('proof', proofFile);
    try { await createRequestAPI(fd); toast.success('Request submitted!'); navigate('/requests'); }
    catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const card = { borderRadius: 16, padding: 24, background: dark ? 'rgba(15,23,42,0.55)' : 'rgba(255,255,255,0.95)', border: dark ? '1px solid #334155' : '1px solid #dbe3ef', boxShadow: dark ? 'none' : '0 12px 30px rgba(15,23,42,0.06)' };
  const inputStyle = { width: '100%', padding: '12px 16px', borderRadius: 12, fontSize: 14, outline: 'none', border: dark ? '1px solid #475569' : '1px solid #d1d5db', background: dark ? '#0f172a' : '#f9fafb', color: dark ? '#fff' : '#111827', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s', fontFamily: 'inherit' };
  const labelStyle = { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: dark ? '#cbd5e1' : '#374151' };
  const focusH = (e) => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.15)'; };
  const blurH = (e) => { e.target.style.borderColor = dark ? '#475569' : '#d1d5db'; e.target.style.boxShadow = 'none'; };
  const btnPrimary = { padding: '12px 24px', borderRadius: 14, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', fontWeight: 700, fontSize: 14, boxShadow: '0 8px 25px rgba(99,102,241,0.3)', transition: 'all 0.2s', fontFamily: 'inherit' };
  const btnSecondary = { padding: '12px 24px', borderRadius: 14, border: 'none', cursor: 'pointer', background: dark ? '#334155' : '#f3f4f6', color: dark ? '#cbd5e1' : '#374151', fontWeight: 600, fontSize: 14, transition: 'all 0.2s', fontFamily: 'inherit' };

  return (
    <div className="page-shell" style={{ maxWidth: 980, margin: '0 auto' }}>
      <div className="page-hero">
        <div>
          <h1 className="page-title" style={{ color: dark ? '#fff' : '#111827' }}>New Attendance Request</h1>
          <p className="page-subtitle">
          Step {step} of 3 — {step === 1 ? 'Event Details' : step === 2 ? 'Select Missed Lectures' : 'Review & Submit'}
          </p>
        </div>
      </div>

      {/* Progress */}
      <div style={{ display: 'flex', gap: 8 }}>
        {[1,2,3].map(s => (
          <div key={s} style={{ flex: 1, height: 6, borderRadius: 99, transition: 'all 0.3s', background: s <= step ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : (dark ? '#334155' : '#e5e7eb') }} />
        ))}
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <div style={{ ...card, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <label style={labelStyle}>Activity Type</label>
            <select className="ui-input" value={formData.eventType} onChange={(e) => setFormData({...formData, eventType: e.target.value})} onFocus={focusH} onBlur={blurH}>
              <option value="">Select event type</option>
              {eventTypes.map(t => <option key={t._id} value={t.name}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Event / Activity Name</label>
            <input className="ui-input" value={formData.eventName} onChange={(e) => setFormData({...formData, eventName: e.target.value})} placeholder="e.g. TechFest 2026" onFocus={focusH} onBlur={blurH} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div>
              <label style={labelStyle}>Organized By</label>
              <input className="ui-input" value={formData.organizedBy} onChange={(e) => setFormData({...formData, organizedBy: e.target.value})} placeholder="e.g. CSI DJSCE" onFocus={focusH} onBlur={blurH} />
            </div>
            <div>
              <label style={labelStyle}>Venue</label>
              <input className="ui-input" value={formData.venue} onChange={(e) => setFormData({...formData, venue: e.target.value})} placeholder="e.g. IIT Bombay" onFocus={focusH} onBlur={blurH} />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Date(s) of Activity</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input type="date" className="ui-input" style={{ flex: 1, minWidth: 180 }} value={dateInput} onChange={(e) => setDateInput(e.target.value)} onFocus={focusH} onBlur={blurH} />
              <button type="button" onClick={addDate} className="ui-btn ui-btn--primary" style={{ padding: '12px 20px', whiteSpace: 'nowrap' }}>Add Date</button>
            </div>
            {formData.eventDates.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                {formData.eventDates.map(date => (
                  <span key={date} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 10, fontSize: 13, background: dark ? 'rgba(99,102,241,0.15)' : '#eef2ff', color: dark ? '#818cf8' : '#4338ca' }}>
                    <Calendar style={{ width: 14, height: 14 }} />
                    {new Date(date + 'T00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    <button onClick={() => removeDate(date)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', fontSize: 16, lineHeight: 1, padding: 0, marginLeft: 2 }}>×</button>
                  </span>
                ))}
              </div>
            )}
          </div>
          <div>
            <label style={labelStyle}>Remarks (Optional)</label>
            <textarea className="ui-input" style={{ resize: 'vertical', minHeight: 80 }} value={formData.studentRemarks} onChange={(e) => setFormData({...formData, studentRemarks: e.target.value})} placeholder="Any additional info..." onFocus={focusH} onBlur={blurH} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button onClick={fetchLectures} disabled={loadingLectures || !formData.eventType || !formData.eventName || formData.eventDates.length === 0} className="ui-btn ui-btn--primary" style={{ opacity: (loadingLectures || !formData.eventType || !formData.eventName || formData.eventDates.length === 0) ? 0.5 : 1 }}>{loadingLectures ? 'Fetching Lectures...' : 'Next: Select Lectures →'}</button>
          </div>
        </div>
      )}

      {/* Step 2 */}
      {step === 2 && (
        <div style={{ ...card, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: dark ? '#fff' : '#111827', margin: 0 }}>
              Missed Lectures ({selectedLectures.length}/{lectures.length})
            </h3>
            <button onClick={() => setSelectedLectures(selectedLectures.length === lectures.length ? [] : lectures.map((_,i)=>i))} className="ui-btn ui-btn--ghost" style={{ padding: 8 }}>{selectedLectures.length === lectures.length ? 'Deselect All' : 'Select All'}</button>
          </div>
          {lectures.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 0', color: dark ? '#64748b' : '#6b7280' }}>
              No lectures found for the selected dates.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {lectures.map((lec, idx) => {
                const sel = selectedLectures.includes(idx);
                return (
                  <div key={idx} onClick={() => toggleLecture(idx)} style={{
                    display: 'flex', alignItems: 'center', gap: 14, padding: 14, borderRadius: 12, cursor: 'pointer',
                    transition: 'all 0.2s',
                    border: sel ? (dark ? '1px solid #6366f1' : '1px solid #a5b4fc') : (dark ? '1px solid #334155' : '1px solid #e5e7eb'),
                    background: sel ? (dark ? 'rgba(99,102,241,0.1)' : '#eef2ff') : (dark ? 'rgba(51,65,85,0.3)' : '#f9fafb'),
                  }}>
                    {sel ? <CheckSquare style={{ width: 20, height: 20, color: '#6366f1', flexShrink: 0 }} /> : <Square style={{ width: 20, height: 20, color: dark ? '#64748b' : '#9ca3af', flexShrink: 0 }} />}
                    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8, fontSize: 13 }}>
                      {[
                        { label: 'Date', val: `${new Date(lec.date).toLocaleDateString('en-IN', { day:'2-digit', month:'short' })} (${lec.day})` },
                        { label: 'Time', val: `${lec.startTime} - ${lec.endTime}` },
                        { label: 'Subject', val: `${lec.subjectName} [${lec.type}]` },
                        { label: 'Faculty', val: lec.facultyFullName || lec.facultyShortCode },
                      ].map(f => (
                        <div key={f.label}>
                          <div style={{ fontSize: 11, color: dark ? '#64748b' : '#9ca3af', marginBottom: 2 }}>{f.label}</div>
                          <div style={{ fontWeight: 600, color: dark ? '#e2e8f0' : '#111827' }}>{f.val}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8 }}>
            <button onClick={() => setStep(1)} className="ui-btn ui-btn--ghost">← Back</button>
            <button onClick={() => setStep(3)} disabled={selectedLectures.length === 0} className="ui-btn ui-btn--primary" style={{ opacity: selectedLectures.length === 0 ? 0.5 : 1 }}>Next: Review →</button>
          </div>
        </div>
      )}

      {/* Step 3 */}
      {step === 3 && (
        <div style={{ ...card, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ borderRadius: 12, padding: 16, background: dark ? 'rgba(51,65,85,0.4)' : '#f9fafb' }}>
            <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 15, color: dark ? '#fff' : '#111827' }}>Request Summary</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, fontSize: 14 }}>
              {[
                ['Event Type', formData.eventType], ['Event', formData.eventName],
                ['Organized By', formData.organizedBy], ['Venue', formData.venue],
                ['Dates', `${formData.eventDates.length} day(s)`], ['Lectures', `${selectedLectures.length} lecture(s)`],
              ].map(([k, v]) => (
                <div key={k}>
                  <span style={{ color: dark ? '#64748b' : '#6b7280' }}>{k}: </span>
                  <span style={{ fontWeight: 600, color: dark ? '#fff' : '#111827' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <label style={labelStyle}>Upload Proof Document</label>
            <div
              onClick={() => document.getElementById('proof-input').click()}
              style={{
                border: `2px dashed ${dark ? '#475569' : '#d1d5db'}`, borderRadius: 16, padding: '32px 16px',
                textAlign: 'center', cursor: 'pointer', transition: 'border-color 0.2s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#6366f1'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = dark ? '#475569' : '#d1d5db'; }}
            >
              <Upload style={{ width: 32, height: 32, color: dark ? '#64748b' : '#9ca3af', margin: '0 auto 8px' }} />
              <p style={{ fontSize: 14, color: dark ? '#64748b' : '#6b7280' }}>Click to upload (PDF, JPEG, PNG — max 10MB)</p>
              <input id="proof-input" type="file" accept=".pdf,.jpg,.jpeg,.png" style={{ display: 'none' }} onChange={(e) => setProofFile(e.target.files[0])} />
              {proofFile && <p style={{ fontSize: 14, fontWeight: 600, color: '#6366f1', marginTop: 8 }}>{proofFile.name}</p>}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8 }}>
            <button onClick={() => setStep(2)} className="ui-btn ui-btn--ghost">← Back</button>
            <button onClick={handleSubmit} disabled={submitting} className="ui-btn ui-btn--primary" style={{ opacity: submitting ? 0.5 : 1, padding: '14px 32px' }}>{submitting ? 'Submitting...' : 'Submit Request ✓'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
