import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ApplyLeavePage = () => {
  const { token, employee, updateLeaveBalance } = useContext(AuthContext);
  const navigate = useNavigate();

  const [leaveTypes, setLeaveTypes] = useState([]);
  const [formData, setFormData] = useState({
    leaveTypeId: '',
    fromDate: '',
    toDate: '',
    reason: ''
  });
  
  const [computedDays, setComputedDays] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch leave types on mount
  useEffect(() => {
    const fetchLeaveTypes = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/v1/leave-types');
        const data = await response.json();
        if (response.ok && data.success) {
          setLeaveTypes(data.data);
          if (data.data.length > 0) {
            setFormData(prev => ({ ...prev, leaveTypeId: data.data[0]._id }));
          }
        } else {
          setErrorMsg('Failed to load leave types.');
        }
      } catch (err) {
        console.error(err);
        setErrorMsg('Network error fetching leave types.');
      } finally {
        setLoading(false);
      }
    };

    fetchLeaveTypes();
  }, []);

  // Compute number of days when dates change
  useEffect(() => {
    if (formData.fromDate && formData.toDate) {
      const from = new Date(formData.fromDate);
      const to = new Date(formData.toDate);
      
      // Set hours to midnight to compare date boundaries
      from.setHours(0, 0, 0, 0);
      to.setHours(0, 0, 0, 0);

      const diffTime = to.getTime() - from.getTime();
      if (diffTime >= 0) {
        // Difference in days inclusive of both dates
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
        setComputedDays(diffDays);
        setErrorMsg('');
      } else {
        setComputedDays(0);
        setErrorMsg('To Date must be on or after From Date.');
      }
    } else {
      setComputedDays(0);
    }
  }, [formData.fromDate, formData.toDate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (computedDays <= 0) {
      setErrorMsg('Invalid dates. Please choose valid From and To dates.');
      return;
    }

    if (employee && computedDays > employee.leaveBalance) {
      setErrorMsg(`Insufficient leave balance. You requested ${computedDays} day(s), but only have ${employee.leaveBalance} day(s) remaining.`);
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('http://localhost:5000/api/v1/leaves', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          leaveTypeId: formData.leaveTypeId,
          fromDate: formData.fromDate,
          toDate: formData.toDate,
          days: computedDays,
          reason: formData.reason
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccessMsg('Leave request submitted successfully!');
        // Update global state leave balance
        updateLeaveBalance(data.remainingBalance);
        
        // Clear form
        setFormData({
          leaveTypeId: leaveTypes[0]?._id || '',
          fromDate: '',
          toDate: '',
          reason: ''
        });
        setComputedDays(0);
        
        // Redirect after a short delay
        setTimeout(() => {
          navigate('/my-leaves');
        }, 1500);
      } else {
        setErrorMsg(data.message || 'Failed to submit leave request.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error submitting request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-center" style={{ height: 'calc(100vh - 80px)' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="card form-card">
        <div className="form-header flex-between align-center">
          <div>
            <h2 className="page-title">Apply for Leave</h2>
            <p className="page-subtitle">Submit a request for management approval</p>
          </div>
          {employee && (
            <div className="balance-badge">
              <span className="balance-value">{employee.leaveBalance}</span>
              <span className="balance-label">Days Left</span>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="alert alert-error">
            <span className="alert-icon">⚠️</span>
            <span className="alert-message">{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="alert alert-success">
            <span className="alert-icon">✅</span>
            <span className="alert-message">{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="leave-form">
          <div className="form-group">
            <label htmlFor="leaveTypeId">Leave Type</label>
            <select
              id="leaveTypeId"
              name="leaveTypeId"
              value={formData.leaveTypeId}
              onChange={handleChange}
              required
            >
              {leaveTypes.map((type) => (
                <option key={type._id} value={type._id}>
                  {type.name} (Max: {type.maxDaysPerYear} days/year)
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group col">
              <label htmlFor="fromDate">From Date</label>
              <input
                id="fromDate"
                type="date"
                name="fromDate"
                value={formData.fromDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group col">
              <label htmlFor="toDate">To Date</label>
              <input
                id="toDate"
                type="date"
                name="toDate"
                value={formData.toDate}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {computedDays > 0 && (
            <div className="days-info flex-between align-center">
              <span>Calculated Leave Duration:</span>
              <span className="days-highlight">{computedDays} {computedDays === 1 ? 'Day' : 'Days'}</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="reason">Reason for Leave</label>
            <textarea
              id="reason"
              name="reason"
              rows="4"
              maxLength="500"
              placeholder="Provide a brief explanation..."
              value={formData.reason}
              onChange={handleChange}
              required
            ></textarea>
            <div className="char-count text-right">
              {formData.reason.length}/500 characters
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting || computedDays <= 0}
          >
            {submitting ? 'Submitting request...' : 'Submit Leave Request'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ApplyLeavePage;
