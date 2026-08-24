import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const HRPanel = () => {
  const { token, employee } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [actioningId, setActioningId] = useState(null);

  const fetchAllRequests = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const response = await fetch('http://localhost:5000/api/v1/leaves', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Access denied or server error');
      }

      const data = await response.json();
      if (data.success) {
        setRequests(data.data);
      } else {
        setErrorMsg('Failed to load leave requests.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Error loading leave requests. Ensure you are authorized.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchAllRequests();
    }
  }, [token]);

  const handleStatusChange = async (id, newStatus) => {
    setActioningId(id);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch(`http://localhost:5000/api/v1/leaves/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccessMsg(`Request successfully ${newStatus}!`);
        // Update local state instead of refetching the whole list
        setRequests(prev => prev.map(req => {
          if (req._id === id) {
            // Update status
            return { ...req, status: newStatus };
          }
          return req;
        }));
      } else {
        setErrorMsg(data.message || 'Failed to update request status.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error updating status.');
    } finally {
      setActioningId(null);
    }
  };

  const getStatusStyle = (status) => {
    const colors = {
      pending: { bg: '#FFF9E6', text: '#D97706', border: '#FDE68A' },
      approved: { bg: '#ECFDF5', text: '#059669', border: '#A7F3D0' },
      rejected: { bg: '#FEF2F2', text: '#DC2626', border: '#FECACA' },
      cancelled: { bg: '#F3F4F6', text: '#4B5563', border: '#E5E7EB' }
    };
    return colors[status.toLowerCase()] || { bg: '#F3F4F6', text: '#4B5563', border: '#E5E7EB' };
  };

  if (employee?.role !== 'hr') {
    return (
      <div className="page-container text-center" style={{ marginTop: '100px' }}>
        <h2 className="error-text">Access Denied</h2>
        <p style={{ color: 'var(--text-muted)' }}>You must have HR role privileges to access this panel.</p>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ maxWidth: '1200px' }}>
      <div style={{ marginBottom: '24px' }}>
        <h2 className="page-title">HR Administration Panel</h2>
        <p className="page-subtitle">Review, approve, and reject company-wide leave applications</p>
      </div>

      {errorMsg && (
        <div className="alert alert-error" style={{ marginBottom: '20px' }}>
          <span className="alert-icon">⚠️</span>
          <span className="alert-message">{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="alert alert-success" style={{ marginBottom: '20px' }}>
          <span className="alert-icon">✅</span>
          <span className="alert-message">{successMsg}</span>
        </div>
      )}

      <div className="card hr-table-card">
        {loading ? (
          <div className="flex-center" style={{ height: '300px', flexDirection: 'column' }}>
            <div className="spinner"></div>
            <p style={{ marginTop: '16px', color: 'var(--text-muted)' }}>Loading all applications...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="empty-state text-center" style={{ padding: '60px' }}>
            <p style={{ color: 'var(--text-muted)' }}>No leave applications found in the system.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee Details</th>
                  <th>Leave Type</th>
                  <th>Duration</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => {
                  const statusStyle = getStatusStyle(req.status);
                  const emp = req.employeeId || { name: 'Unknown', email: '', department: '', designation: '', leaveBalance: 0 };
                  const leaveName = req.leaveTypeId ? req.leaveTypeId.name : 'Unknown';

                  return (
                    <tr key={req._id}>
                      <td>
                        <div className="emp-table-info">
                          <div className="emp-table-name">{emp.name}</div>
                          <div className="emp-table-meta">{emp.designation} ({emp.department})</div>
                          <div className="emp-table-balance">Remaining Balance: <strong>{emp.leaveBalance} days</strong></div>
                        </div>
                      </td>
                      <td>
                        <span className="leave-type-text">{leaveName}</span>
                      </td>
                      <td>
                        <div className="date-duration">
                          {new Date(req.fromDate).toLocaleDateString()} to {new Date(req.toDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <span className="days-badge-table">{req.days} days</span>
                      </td>
                      <td>
                        <div className="reason-text-cell" title={req.reason}>
                          {req.reason || '—'}
                        </div>
                      </td>
                      <td>
                        <span 
                          style={{
                            backgroundColor: statusStyle.bg,
                            color: statusStyle.text,
                            border: `1px solid ${statusStyle.border}`,
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            display: 'inline-block'
                          }}
                        >
                          {req.status.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        {req.status.toLowerCase() === 'pending' ? (
                          <div className="actions-cell flex-center">
                            <button
                              onClick={() => handleStatusChange(req._id, 'approved')}
                              disabled={actioningId !== null}
                              className="btn btn-sm btn-success"
                              style={{ marginRight: '6px' }}
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleStatusChange(req._id, 'rejected')}
                              disabled={actioningId !== null}
                              className="btn btn-sm btn-danger"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="actioned-text">Actioned</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default HRPanel;
