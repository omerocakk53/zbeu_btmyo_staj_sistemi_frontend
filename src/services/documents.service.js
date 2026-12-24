import http from '../lib/http.js';

// Admin sablonlari
export const listTemplates = (params = {}) => http.get('/document-templates', { params });
export const listDocumentSteps = () => http.get('/document-templates/steps');
export const uploadTemplate = (formData) =>
  http.post('/document-templates', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const updateTemplate = (id, payload) => http.patch(`/document-templates/${id}`, payload);
export const deleteTemplate = (id) => http.delete(`/document-templates/${id}`);
export const downloadTemplateFile = (id) =>
  http.get(`/document-templates/${id}/file`, { responseType: 'blob' });

// Basvuru belge akisi
export const getDocumentFlow = (applicationId) => http.get(`/application-documents/${applicationId}`);
export const saveSgkEntry = (applicationId, payload) =>
  http.put(`/application-documents/${applicationId}/sgk-entry`, payload);
export const uploadSignedDocument = (applicationId, code, formData) =>
  http.post(`/application-documents/${applicationId}/${code}/upload-signed`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const approveDocument = (applicationId, code, note = '') =>
  http.post(`/application-documents/${applicationId}/${code}/approve`, { note });
export const requestDocumentRevision = (applicationId, code, note = '') =>
  http.post(`/application-documents/${applicationId}/${code}/revision`, { note });
export const submitFinalDecision = (applicationId, decision, note = '') =>
  http.post(`/application-documents/${applicationId}/final-decision`, { decision, note });
export const sendEmployerEvaluation = (applicationId) =>
  http.post(`/application-documents/${applicationId}/send-employer-evaluation`);
export const getDocumentFillData = (applicationId, code) =>
  http.get(`/application-documents/${applicationId}/${code}/fill-data`);
export const saveDocumentFillData = (applicationId, code, payload) =>
  http.put(`/application-documents/${applicationId}/${code}/fill-data`, payload);
export const confirmDocumentForm = (applicationId, code) =>
  http.post(`/application-documents/${applicationId}/${code}/confirm-form`);
export const downloadFilledPdf = (applicationId, code) =>
  http.get(`/application-documents/${applicationId}/${code}/filled-pdf`, { responseType: 'blob' });
export const getSignedDocumentFile = (applicationId, code) =>
  http.get(`/application-documents/${applicationId}/${code}/file`, { responseType: 'blob' });
export const listDocumentQueue = (params = {}) => http.get('/application-documents/queue', { params });

// Isyeri degerlendirme (tokenli, girissiz)
export const getEmployerEvaluation = (token) => http.get(`/public/employer-evaluation/${token}`);
export const getEmployerFillData = (token) => http.get(`/public/employer-evaluation/${token}/fill-data`);
export const saveEmployerFillData = (token, payload) =>
  http.put(`/public/employer-evaluation/${token}/fill-data`, payload);
export const confirmEmployerForm = (token) =>
  http.post(`/public/employer-evaluation/${token}/confirm-form`);
export const getEmployerTemplateFile = (token) =>
  http.get(`/public/employer-evaluation/${token}/template`, { responseType: 'blob' });
export const uploadEmployerEvaluation = (token, formData) =>
  http.post(`/public/employer-evaluation/${token}/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
