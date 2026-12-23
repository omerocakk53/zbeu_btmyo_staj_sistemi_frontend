import http from '../lib/http.js';

export const getNotifications = () => http.get('/notifications');
export const getUnreadCount = () => http.get('/notifications/unread-count');
export const markAllRead = () => http.patch('/notifications/read-all');
export const markRead = (id) => http.patch(`/notifications/${id}/read`);
