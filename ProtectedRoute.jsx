import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children, requireHr = false }) => {
  const { token, role, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="flex-center" style={{ height: '100vh', flexDirection: 'column' }}>
        <div className="spinner"></div>
        <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Loading authentication...</p>
      </div>
    );
  }

  if (!token) {
    // User is not logged in, redirect to login page
    return <Navigate to="/" replace />;
  }

  if (requireHr && role !== 'hr') {
    // User is logged in but doesn't have the HR role, redirect to my-leaves
    return <Navigate to="/my-leaves" replace />;
  }

  return children;
};

export default ProtectedRoute;
