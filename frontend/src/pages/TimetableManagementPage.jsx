import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { getTimetableAPI, addTimetableEntryAPI, updateTimetableEntryAPI, deleteTimetableEntryAPI, uploadTimetableCSVAPI } from '../services/api';
import { Modal, LoadingSpinner, EmptyState } from '../components/UIComponents';
import { Calendar, Plus, Pencil, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function TimetableManagementPage() {
  const { dark } = useTheme();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showCSVModal, setShowCSVModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [selectedDay, setSelectedDay] = useState('');
  const [csvFile, setCsvFile] = useState(null);
  const [formData, setFormData] = useState({
    year: 'TY', division: 'A', batch: '', day: 'Monday',
    startTime: '08:00', endTime: '09:00', subjectCode: '', subjectName: '',
    type: 'TH', facultyShortCode: '', facultyFullName: '', room: '', semester: 'VI',
  });

  useEffect(() => { loadTimetable(); }, [selectedDay]);

  const loadTimetable = async () => {
    try {
      const params = { year: 'TY', division: 'A' };
      if (selectedDay) params.day = selectedDay;
      const res = await getTimetableAPI(params);
      setEntries(res.data);
    } catch (error) {
      toast.error('Failed to load timetable');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEntry) {
        await updateTimetableEntryAPI(editingEntry._id, formData);
        toast.success('Entry updated');
      } else {
        await addTimetableEntryAPI(formData);
        toast.success('Entry added');
      }
      setShowModal(false);
      setEditingEntry(null);
      loadTimetable();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this timetable entry?')) return;
    try {
      await deleteTimetableEntryAPI(id);
      toast.success('Entry deleted');
      loadTimetable();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleCSVUpload = async () => {
    if (!csvFile) return toast.error('Select a CSV file');
    const fd = new FormData();
    fd.append('file', csvFile);
    try {
      const res = await uploadTimetableCSVAPI(fd);
      toast.success(res.data.message);
      setShowCSVModal(false);
      setCsvFile(null);
      loadTimetable();
    } catch (error) {
      toast.error('Upload failed');
    }
  };

  const openEdit = (entry) => {
    setEditingEntry(entry);
    setFormData({
      year: entry.year, division: entry.division, batch: entry.batch || '',
      day: entry.day, startTime: entry.startTime, endTime: entry.endTime,
      subjectCode: entry.subjectCode, subjectName: entry.subjectName,
      type: entry.type, facultyShortCode: entry.facultyShortCode,
      facultyFullName: entry.facultyFullName || '', room: entry.room || '',
      semester: entry.semester || 'VI',
    });
    setShowModal(true);
  };

  const grouped = DAYS.reduce((acc, day) => {
    acc[day] = entries.filter(e => e.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime));
    return acc;
  }, {});

  const inputClass = `w-full px-3 py-2.5 rounded-xl border transition-all focus:ring-2 focus:ring-indigo-500 outline-none text-sm
    ${dark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`;
  const labelClass = `block text-xs font-semibold mb-1 ${dark ? 'text-slate-400' : 'text-gray-600'}`;

  if (loading) return <LoadingSpinner />;

  return (
    <div className="page-shell animate-fade-in">
      <div className="page-hero">
        <div>
          <h1 className={`page-title ${dark ? 'text-white' : 'text-gray-900'}`}>Timetable Management</h1>
          <p className="page-subtitle">TE AI-DS Â· Semester VI Â· {entries.length} entries</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowCSVModal(true)}
            className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition
              ${dark ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
            <Upload className="w-4 h-4" /> Upload CSV
          </button>
          <button onClick={() => { setEditingEntry(null); setFormData({ year: 'TY', division: 'A', batch: '', day: 'Monday', startTime: '08:00', endTime: '09:00', subjectCode: '', subjectName: '', type: 'TH', facultyShortCode: '', facultyFullName: '', room: '', semester: 'VI' }); setShowModal(true); }}
            className="px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 gradient-primary text-white shadow-lg shadow-indigo-500/30">
            <Plus className="w-4 h-4" /> Add Entry
          </button>
        </div>
      </div>

      {/* Day Filter */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setSelectedDay('')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${!selectedDay ? 'gradient-primary text-white' : dark ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
          All Days
        </button>
        {DAYS.map(day => (
          <button key={day} onClick={() => setSelectedDay(day)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${selectedDay === day ? 'gradient-primary text-white' : dark ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {day.slice(0, 3)}
          </button>
        ))}
      </div>

      {/* Timetable Grid */}
      {(selectedDay ? [selectedDay] : DAYS).map(day => (
        grouped[day]?.length > 0 && (
          <div key={day} className={`nice-table panel rounded-2xl overflow-hidden ${dark ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-gray-200 shadow-sm'}`}>
            <div className={`px-5 py-3 border-b font-bold text-sm ${dark ? 'border-slate-700 bg-slate-900/50 text-white' : 'border-gray-200 bg-gray-50 text-gray-900'}`}>
              {day}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr className={dark ? 'bg-slate-900/30' : 'bg-gray-50/50'}>
                    {['Time', 'Subject', 'Code', 'Type', 'Faculty', 'Batch', 'Room', 'Actions'].map(h => (
                      <th key={h} className={`px-4 py-2 text-left text-xs font-semibold uppercase ${dark ? 'text-slate-400' : 'text-gray-500'}`} style={{ padding: '12px 14px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className={`divide-y ${dark ? 'divide-slate-700' : 'divide-gray-100'}`}>
                  {grouped[day].map(entry => (
                    <tr key={entry._id} className={`transition ${dark ? 'hover:bg-slate-700/50' : 'hover:bg-gray-50'}`}>
                      <td className={`px-4 py-2 font-medium ${dark ? 'text-indigo-400' : 'text-indigo-600'}`} style={{ padding: '12px 14px' }}>{entry.startTime} - {entry.endTime}</td>
                      <td className={`px-4 py-2 ${dark ? 'text-white' : 'text-gray-900'}`} style={{ padding: '12px 14px' }}>{entry.subjectName}</td>
                      <td className={`px-4 py-2 ${dark ? 'text-slate-300' : 'text-gray-600'}`} style={{ padding: '12px 14px' }}>{entry.subjectCode}</td>
                      <td className="px-4 py-2" style={{ padding: '12px 14px' }}>
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${entry.type === 'PR' ? 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                          {entry.type}
                        </span>
                      </td>
                      <td className={`px-4 py-2 ${dark ? 'text-slate-300' : 'text-gray-600'}`}>{entry.facultyFullName || entry.facultyShortCode}</td>
                      <td className={`px-4 py-2 ${dark ? 'text-slate-300' : 'text-gray-600'}`}>{entry.batch || 'All'}</td>
                      <td className={`px-4 py-2 ${dark ? 'text-slate-300' : 'text-gray-600'}`}>{entry.room}</td>
                      <td className="px-4 py-2">
                        <div className="flex gap-1">
                          <button onClick={() => openEdit(entry)} className="ui-btn ui-btn--ghost" style={{ padding: 8 }}><Pencil className="icon-muted" style={{ width: 14, height: 14 }} /></button>
                          <button onClick={() => handleDelete(entry._id)} className="ui-btn ui-btn--ghost" style={{ padding: 8 }}><Trash2 className="icon-muted" style={{ width: 14, height: 14 }} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ))}

      {entries.length === 0 && <EmptyState icon={Calendar} title="No timetable entries" description="Add entries manually or upload a CSV" />}

      {/* Add/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingEntry ? 'Edit Entry' : 'Add Entry'} size="lg">
        <form onSubmit={handleSubmit} className="field-grid">
          <div><label className={labelClass}>Day</label>
            <select className={inputClass} value={formData.day} onChange={(e) => setFormData({ ...formData, day: e.target.value })}>
              {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div><label className={labelClass}>Batch (empty = all)</label>
            <input className={inputClass} value={formData.batch} onChange={(e) => setFormData({ ...formData, batch: e.target.value })} placeholder="A1, A2..." />
          </div>
          <div><label className={labelClass}>Start Time</label>
            <input className={inputClass} type="time" value={formData.startTime} onChange={(e) => setFormData({ ...formData, startTime: e.target.value })} required />
          </div>
          <div><label className={labelClass}>End Time</label>
            <input className={inputClass} type="time" value={formData.endTime} onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} required />
          </div>
          <div><label className={labelClass}>Subject Code</label>
            <input className={inputClass} value={formData.subjectCode} onChange={(e) => setFormData({ ...formData, subjectCode: e.target.value })} required />
          </div>
          <div><label className={labelClass}>Subject Name</label>
            <input className={inputClass} value={formData.subjectName} onChange={(e) => setFormData({ ...formData, subjectName: e.target.value })} required />
          </div>
          <div><label className={labelClass}>Type</label>
            <select className={inputClass} value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
              <option value="TH">Theory (TH)</option>
              <option value="PR">Practical (PR)</option>
            </select>
          </div>
          <div><label className={labelClass}>Faculty Short Code</label>
            <input className={inputClass} value={formData.facultyShortCode} onChange={(e) => setFormData({ ...formData, facultyShortCode: e.target.value })} required />
          </div>
          <div><label className={labelClass}>Faculty Full Name</label>
            <input className={inputClass} value={formData.facultyFullName} onChange={(e) => setFormData({ ...formData, facultyFullName: e.target.value })} />
          </div>
          <div><label className={labelClass}>Room</label>
            <input className={inputClass} value={formData.room} onChange={(e) => setFormData({ ...formData, room: e.target.value })} />
          </div>
          <div className="col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className={`px-4 py-2 rounded-xl text-sm font-medium ${dark ? 'bg-slate-700 text-slate-300' : 'bg-gray-100 text-gray-700'}`}>Cancel</button>
            <button type="submit" className="px-6 py-2 rounded-xl text-sm font-medium gradient-primary text-white shadow-lg shadow-indigo-500/30">{editingEntry ? 'Update' : 'Add'}</button>
          </div>
        </form>
      </Modal>

      {/* CSV Upload Modal */}
      <Modal isOpen={showCSVModal} onClose={() => setShowCSVModal(false)} title="Upload Timetable CSV">
        <div className="space-y-4">
          <p className={`text-sm ${dark ? 'text-slate-400' : 'text-gray-500'}`}>
            CSV columns: day, startTime, endTime, subjectCode, subjectName, type, facultyShortCode, facultyFullName, room, batch
          </p>
          <div className={`border-2 border-dashed rounded-2xl p-8 text-center ${dark ? 'border-slate-600' : 'border-gray-300'}`}>
            <input type="file" accept=".csv" onChange={(e) => setCsvFile(e.target.files[0])} className="text-sm" />
            {csvFile && <p className={`text-sm mt-2 font-medium ${dark ? 'text-indigo-400' : 'text-indigo-600'}`}>{csvFile.name}</p>}
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowCSVModal(false)} className={`px-4 py-2 rounded-xl text-sm ${dark ? 'bg-slate-700 text-slate-300' : 'bg-gray-100 text-gray-700'}`}>Cancel</button>
            <button onClick={handleCSVUpload} className="px-6 py-2 rounded-xl text-sm gradient-primary text-white shadow-lg shadow-indigo-500/30">Upload</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
