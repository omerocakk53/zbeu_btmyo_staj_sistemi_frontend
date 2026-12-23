import http, { setTokens, clearTokens } from '../lib/http.js';

export async function login(identifier, password) {
  const data = await http.post('/auth/login', { identifier, password });
  setTokens(data);
  return data;
}

export async function getMe() {
  return http.get('/auth/me');
}

export function logout() {
  clearTokens();
}
