import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, token } = useContext(AuthContext);
  const navigate = useNavigate();

  // If already logged in, redirect to my-leaves
  useEffect(() => {
    if (token) {
      navigate('/my-leaves');
    }
  }, [token, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    const result = await login(email, password);

    setSubmitting(false);
    if (result.success) {
      navigate('/my-leaves');
    } else {
      setErrorMsg(result.message || 'Invalid credentials. Please try again.');
    }
  };

  return (
    <div className="login-container flex-center">
      <div className="card login-card">
        <div className="login-header text-center">
          <h1 className="login-title">TechSolutions Portal</h1>
          <p className="login-subtitle">Sign in to manage your leave requests</p>
        </div>

        {errorMsg && (
          <div className="alert alert-error">
            <span className="alert-icon">⚠️</span>
            <span className="alert-message">{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Work Email</label>
            <div className="input-wrapper">
              <input
                id="email"
                type="email"
                placeholder="john@techsolutions.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-block" 
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="login-footer text-center">
          <p className="hint-text">Test Credentials:</p>
          <p className="hint-text">Employee: <code>john@techsolutions.com</code> / <code>john123</code></p>
          <p className="hint-text">HR Lead: <code>sarah@techsolutions.com</code> / <code>sarah123</code></p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
