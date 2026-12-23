import http from '../lib/http.js';

export const listUsers = (params = {}) => http.get('/users', { params });
export const createUser = (payload) => http.post('/users', payload);
export const deleteUser = (id) => http.delete(`/users/${id}`);
export const listPeriods = () => http.get('/periods');
export const getActivePeriod = () => http.get('/periods/active');
export const createPeriod = (payload) => http.post('/periods', payload);
export const activatePeriod = (id) => http.patch(`/periods/${id}/activate`);
export const listCompanies = (params = {}) => http.get('/companies', { params });
export const createCompany = (payload) => http.post('/companies', payload);
export const listSgkApplications = () => http.get('/sgk/applications');
export const processSgk = (id, formData) =>
  http.post(`/sgk/applications/${id}/process`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const listAnnouncementsAdmin = () => http.get('/announcements/admin/all');
export const createAnnouncement = (payload) => http.post('/announcements', payload);
export const deleteAnnouncement = (id) => http.delete(`/announcements/${id}`);

export const downloadStudentTemplate = () =>
  http.get('/users/import-template', { responseType: 'blob' });

export const bulkImportStudents = (file) => {
  const fd = new FormData();
  fd.append('file', file);
  return http.post('/users/bulk-import', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
};

