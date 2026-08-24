import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState({
    employee: null,
    token: null,
    role: null
  });

  const login = (email, password) => {
    // Simulated authentication logic
    if (email.includes('hr')) {
      setAuthState({ employee: 'HR Manager', token: 'mock-jwt-hr-token', role: 'hr' });
    } else {
      setAuthState({ employee: 'John Doe', token: 'mock-jwt-emp-token', role: 'employee' });
    }
  };

  const logout = () => {
    setAuthState({ employee: null, token: null, role: null });
  };

  return (
    <AuthContext.Provider value={{ ...authState, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
