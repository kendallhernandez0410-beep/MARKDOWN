const login = (username, password) => {
  return username === 'admin' && password === '1234';
};

const logout = () => {
  clearSession();
};

const isAuthenticated = () => {
  const session = getSession();
  return session && session.active === true;
};

const getCurrentUser = () => {
  const session = getSession();
  return session && session.user ? session.user : null;
};
