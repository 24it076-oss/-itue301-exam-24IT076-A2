import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navigation = () => {
  const { employee, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!token) return null;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <NavLink to="/my-leaves" className="navbar-brand">
          TechSolutions <span className="logo-badge">Leave Portal</span>
        </NavLink>
        <ul className="nav-links">
          <li>
            <NavLink 
              to="/my-leaves" 
              className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            >
              My Leaves
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/apply" 
              className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            >
              Apply Leave
            </NavLink>
          </li>
          {employee?.role === 'hr' && (
            <li>
              <NavLink 
                to="/hr" 
                className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
              >
                HR Panel
              </NavLink>
            </li>
          )}
        </ul>
        <div className="nav-user flex-center">
          <div className="user-profile flex-center">
            <div className="user-avatar">{employee?.name ? employee.name[0] : 'U'}</div>
            <div className="user-info">
              <div className="user-name">{employee?.name}</div>
              <div className="user-role">{employee?.role === 'hr' ? 'HR Manager' : 'Employee'}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
