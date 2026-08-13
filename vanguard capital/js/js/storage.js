import { initialClients } from './data.js';

const CLIENTS_KEY = 'vanguard_clients';
const SESSION_KEY = 'bank_session';

export const getClients = () => {
  const data = localStorage.getItem(CLIENTS_KEY);
  if (!data) {
    saveClients(initialClients);
    return initialClients;
  }
  return JSON.parse(data);
};

export const saveClients = (clients) => {
  localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
};

export const getSession = () => {
  return JSON.parse(localStorage.getItem(SESSION_KEY));
};

export const setSession = (sessionData) => {
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
};

export const clearSession = () => {
  localStorage.removeItem(SESSION_KEY);
};