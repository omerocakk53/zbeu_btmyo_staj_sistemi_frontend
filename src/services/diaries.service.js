import http from '../lib/http.js';

export const getMyDiary = () => http.get('/diaries/my');
export const updateDiaryLog = (id, payload) => http.patch(`/diaries/${id}`, payload);
export const submitDiary = (applicationId) => http.post(`/diaries/application/${applicationId}/submit`);
export const getPendingDiaries = () => http.get('/diaries/pending');
export const getDiaryByApplication = (applicationId) => http.get(`/diaries/application/${applicationId}`);
