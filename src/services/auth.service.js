import http, { setTokens, clearTokens } from '../lib/http.js';

export async function getLoginChallenge() {
  return http.get('/auth/login-challenge');
}

export async function login({ identifier, password, website = '', challengeToken, formStartedAt }) {
  // Arka plan bot dogrulamasi: challenge token + honeypot + sure kontrolu backend'de dogrulanir.
  let challenge = { challengeToken, formStartedAt };
  if (!challenge.challengeToken || !challenge.formStartedAt) {
    challenge = await getLoginChallenge();
  }

  const payload = {
    identifier,
    password,
    challengeToken: challenge.challengeToken,
    formStartedAt: challenge.formStartedAt,
    website,
  };

  try {
    const data = await http.post('/auth/login', payload);
    setTokens(data);
    return data;
  } catch (err) {
    // Challenge suresi dolduysa bir kez yenileyip tekrar dene.
    if (err.code === 'INVALID_CHALLENGE') {
      const fresh = await getLoginChallenge();
      const data = await http.post('/auth/login', { ...payload, challengeToken: fresh.challengeToken, formStartedAt: fresh.formStartedAt });
      setTokens(data);
      return data;
    }
    throw err;
  }
}

export async function getMe() {
  return http.get('/auth/me');
}

export function logout() {
  clearTokens();
}
