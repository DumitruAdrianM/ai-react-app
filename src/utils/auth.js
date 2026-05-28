export function getToken() {
  try {
    return localStorage.getItem('jwt');
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    localStorage.setItem('jwt', token);
  } catch {
    // ignore
  }
}

export function clearToken() {
  try {
    localStorage.removeItem('jwt');
  } catch {
    // ignore
  }
}

function base64UrlDecode(input) {
  try {
    let str = input.replace(/-/g, '+').replace(/_/g, '/');
    const pad = str.length % 4;
    if (pad) str += '='.repeat(4 - pad);
    // Decode base64 then URI component to properly handle unicode
    const decoded = atob(str)
      .split('')
      .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('');
    return decodeURIComponent(decoded);
  } catch {
    return '';
  }
}

export function parseJwt(token) {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const payloadSegment = parts[1];
    const json = base64UrlDecode(payloadSegment);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const payload = parseJwt(token);
  if (!payload || typeof payload.exp !== 'number') return true;
  const nowSeconds = Math.floor(Date.now() / 1000);
  return payload.exp <= nowSeconds;
}

export function hasValidToken() {
  const t = getToken();
  if (!t) return false;
  if (isTokenExpired(t)) {
    clearToken();
    return false;
  }
  return true;
}
