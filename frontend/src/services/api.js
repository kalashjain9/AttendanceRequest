import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
});

// Request interceptor to add token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    if (error.response?.status === 403 && error.response?.data?.mustChangePassword) {
      window.location.href = '/change-password';
    }
    return Promise.reject(error);
  }
);

// Auth
export const loginAPI = (data) => API.post('/auth/login', data);
export const registerAPI = (formData) => API.post('/auth/register', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const changePasswordAPI = (data) => API.post('/auth/change-password', data);
export const getMeAPI = () => API.get('/auth/me');

// Users
export const getUsersAPI = (params) => API.get('/users', { params });
export const createUserAPI = (data) => API.post('/users', data);
export const updateUserAPI = (id, data) => API.put(`/users/${id}`, data);
export const approveUserAPI = (id) => API.patch(`/users/${id}/approve`);
export const rejectUserAPI = (id, data) => API.patch(`/users/${id}/reject`, data);
export const deleteUserAPI = (id) => API.delete(`/users/${id}`);
export const resetPasswordAPI = (id, data) => API.post(`/users/${id}/reset-password`, data);
export const bulkUploadAPI = (formData) => API.post('/users/bulk-upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const getFacultyAPI = () => API.get('/users/faculty');

// Timetable
export const getTimetableAPI = (params) => API.get('/timetable', { params });
export const getLecturesForDatesAPI = (data) => API.post('/timetable/lectures', data);
export const addTimetableEntryAPI = (data) => API.post('/timetable', data);
export const addBulkTimetableAPI = (data) => API.post('/timetable/bulk', data);
export const updateTimetableEntryAPI = (id, data) => API.put(`/timetable/${id}`, data);
export const deleteTimetableEntryAPI = (id) => API.delete(`/timetable/${id}`);
export const replaceTimetableAPI = (data) => API.post('/timetable/replace', data);
export const uploadTimetableCSVAPI = (formData) => API.post('/timetable/upload-csv', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});

// Attendance Requests
export const getRequestsAPI = (params) => API.get('/requests', { params });
export const getRequestAPI = (id) => API.get(`/requests/${id}`);
export const createRequestAPI = (formData) => API.post('/requests', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const coordinatorActionAPI = (id, data) => API.put(`/requests/${id}/coordinator-action`, data);
export const hodActionAPI = (id, data) => API.put(`/requests/${id}/hod-action`, data);
export const downloadPDFAPI = (id) => API.get(`/requests/${id}/pdf`, { responseType: 'blob' });

// Analytics
export const getDashboardAnalyticsAPI = (params) => API.get('/analytics/dashboard', { params });

// Event Types
export const getEventTypesAPI = () => API.get('/event-types');
export const createEventTypeAPI = (data) => API.post('/event-types', data);
export const updateEventTypeAPI = (id, data) => API.put(`/event-types/${id}`, data);
export const deleteEventTypeAPI = (id) => API.delete(`/event-types/${id}`);

export default API;
