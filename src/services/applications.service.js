import http from '../lib/http.js';

export const getMyApplication = () => http.get('/applications/me');
export const listApplications = (params = {}) => http.get('/applications', { params });
export const getApplication = (id) => http.get(`/applications/${id}`);
export const createApplication = (formData) =>
  http.post('/applications', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const reviewApplication = (id, payload) => http.post(`/applications/${id}/review`, payload);
export const uploadApplicationFiles = (id, formData) =>
  http.post(`/applications/${id}/files`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const getDashboardStats = () => http.get('/applications/stats/dashboard');
