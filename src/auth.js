// src/auth.js
// Utilities for JWT auth

export function getToken() {
  return localStorage.getItem('jwt_token');
}

export function setToken(token) {
  localStorage.setItem('jwt_token', token);
}

export function clearToken() {
  localStorage.removeItem('jwt_token');
}

// Helper to safely decode Base64Url
function base64UrlDecode(str) {
  try {
    let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    return atob(b64);
  } catch (e) {
    return null;
  }
}

export function isTokenExpired(token) {
  if (!token) return true;
  try {
    const payloadSeg = token.split('.')[1];
    const payloadJson = base64UrlDecode(payloadSeg);
    if (!payloadJson) return true;
    const payload = JSON.parse(payloadJson);
    if (!payload.exp) return true;
    return Math.floor(Date.now() / 1000) >= payload.exp;
  } catch {
    return true;
  }
}

export function isAuthenticated() {
  const token = getToken();
  return Boolean(token && !isTokenExpired(token));
}
