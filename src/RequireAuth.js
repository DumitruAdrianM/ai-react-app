// src/RequireAuth.js
import React from 'react';
import { isAuthenticated, clearToken } from './auth';

// No react-router-dom, so we fake redirect by window.location
export default function RequireAuth({ children }) {
  if (!isAuthenticated()) {
    clearToken();
    window.location.replace('/login');
    return null;
  }
  return children;
}
