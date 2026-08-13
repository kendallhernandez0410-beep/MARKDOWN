const CLIENTS_KEY = 'vanguard_clients';
const SESSION_KEY = 'bank_session';

const getClients = () => {
  const data = localStorage.getItem(CLIENTS_KEY);
  if (!data) {
    saveClients(initialClients);
    return initialClients;
  }
  return JSON.parse(data);
};

const saveClients = (clients) => {
  localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
};

const clearClients = () => {
  saveClients([]);
};

const getSession = () => {
  return JSON.parse(localStorage.getItem(SESSION_KEY));
};

const setSession = (sessionData) => {
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
};

const clearSession = () => {
  localStorage.removeItem(SESSION_KEY);
};
