import { getSession, setSession, clearSession } from './storage.js';

export const login = (username, password) => {
  if (username === 'admin' && password === '1234') {
    setSession({ user: username, active: true });
    return true;
  }
  return false;
};

export const logout = () => {
  clearSession();
};

export const isAuthenticated = () => {
  const session = getSession();
  return session && session.active === true;
};