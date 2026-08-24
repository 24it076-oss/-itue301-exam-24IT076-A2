import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [employee, setEmployee] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load auth info from localStorage on startup
    const savedToken = localStorage.getItem('token');
    const savedEmployee = localStorage.getItem('employee');
    
    if (savedToken && savedEmployee) {
      try {
        const parsedEmployee = JSON.parse(savedEmployee);
        setToken(savedToken);
        setEmployee(parsedEmployee);
        setRole(parsedEmployee.role);
      } catch (e) {
        console.error('Failed to parse saved employee info', e);
        localStorage.removeItem('token');
        localStorage.removeItem('employee');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await fetch('http://localhost:5000/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Login failed');
      }

      setToken(data.token);
      setEmployee(data.employee);
      setRole(data.employee.role);

      localStorage.setItem('token', data.token);
      localStorage.setItem('employee', JSON.stringify(data.employee));

      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: error.message };
    }
  };

  const logout = () => {
    setToken(null);
    setEmployee(null);
    setRole(null);
    localStorage.removeItem('token');
    localStorage.removeItem('employee');
  };

  const updateLeaveBalance = (newBalance) => {
    if (employee) {
      const updated = { ...employee, leaveBalance: newBalance };
      setEmployee(updated);
      localStorage.setItem('employee', JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider value={{ employee, token, role, loading, login, logout, updateLeaveBalance }}>
      {children}
    </AuthContext.Provider>
  );
};
