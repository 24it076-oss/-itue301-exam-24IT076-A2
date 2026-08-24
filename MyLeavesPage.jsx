import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import LeaveRequestCard from '../components/LeaveRequestCard';

const MyLeavesPage = () => {
  const { employee, token } = useContext(AuthContext);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        setLoading(true);
        setError(false);
        const response = await fetch('http://localhost:5000/api/v1/leaves/my', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch');
        }

        const data = await response.json();
        if (data.success) {
          setLeaves(data.data);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error('Error fetching leaves:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchLeaves();
    }
  }, [token]);

  // Client-side filtering logic
  const filteredLeaves = leaves.filter(leave => {
    if (filter === 'All') return true;
    return leave.status.toLowerCase() === filter.toLowerCase();
  });

  return (
    <div className="page-container">
      <div className="my-leaves-header flex-between align-center" style={{ marginBottom: '24px' }}>
        <div>
          <h2 className="welcome-title">Welcome, <span className="highlight-text">{employee?.name}</span></h2>
          <p className="welcome-subtitle">{employee?.designation} • {employee?.department}</p>
        </div>
        <div className="balance-info-card">
          <div className="balance-mini-label">Available Balance</div>
          <div className="balance-mini-value">{employee?.leaveBalance} Days</div>
        </div>
      </div>

      <div className="card list-card">
        <div className="list-header flex-between align-center" style={{ marginBottom: '20px' }}>
          <h3 className="section-title">Leave Applications History</h3>
          
          <div className="filter-group flex-center">
            <label htmlFor="status-filter" style={{ marginRight: '8px', color: 'var(--text-muted)' }}>Filter by Status:</label>
            <select
              id="status-filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="filter-select"
            >
              <option value="All">All</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {loading && (
          <div className="flex-center" style={{ height: '200px', flexDirection: 'column' }}>
            <div className="spinner"></div>
            <p style={{ marginTop: '12px', color: 'var(--text-muted)' }}>Fetching leave records...</p>
          </div>
        )}

        {error && (
          <div className="alert alert-error" style={{ margin: '20px 0' }}>
            <span className="alert-icon">⚠️</span>
            <span className="alert-message">Failed to load your leave history. Please verify connection to server.</span>
          </div>
        )}

        {!loading && !error && (
          <div className="leave-list-container">
            {filteredLeaves.length === 0 ? (
              <div className="empty-state text-center" style={{ padding: '40px' }}>
                <p style={{ color: 'var(--text-muted)' }}>No leave records found matching status "{filter}".</p>
              </div>
            ) : (
              <div className="leaves-grid">
                {filteredLeaves.map((leave) => (
                  <LeaveRequestCard 
                    key={leave._id}
                    fromDate={leave.fromDate}
                    toDate={leave.toDate}
                    days={leave.days}
                    leaveType={leave.leaveTypeId}
                    reason={leave.reason}
                    status={leave.status}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyLeavesPage;
