import http from '../lib/http.js';

export const getMyRequests = () => http.get('/requests/me');
export const createRequest = (formData) =>
  http.post('/requests', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const listRequests = (params = {}) => http.get('/requests', { params });
export const reviewRequest = (id, payload) => http.post(`/requests/${id}/review`, payload);

export const getMyUnemploymentFund = () => http.get('/unemployment-fund/me');
export const submitUnemploymentFund = (formData) =>
  http.post('/unemployment-fund', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
