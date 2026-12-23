import http from '../lib/http.js';

export const getEvaluation = (applicationId) => http.get(`/evaluations/application/${applicationId}`);
export const saveEvaluation = (applicationId, payload) => http.post(`/evaluations/application/${applicationId}`, payload);
