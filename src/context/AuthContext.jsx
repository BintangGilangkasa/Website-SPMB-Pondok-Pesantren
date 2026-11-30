import { createContext, useState } from 'react';

export const AuthContext = createContext(null);

function readSavedUser() {
  try {
    const savedUser = window.localStorage.getItem('user') || window.localStorage.getItem('user_data');
    return savedUser ? JSON.parse(savedUser) : null;
  } catch (error) {
    console.error('Gagal membaca data sesi user:', error);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSavedUser);

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));

    if (token) localStorage.setItem('token', token);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('user_data');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
