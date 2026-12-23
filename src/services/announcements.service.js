import http from '../lib/http.js';

export async function getAnnouncements(params = {}) {
  return http.get('/announcements', { params });
}

export async function getAnnouncementById(id) {
  return http.get(`/announcements/${id}`);
}
