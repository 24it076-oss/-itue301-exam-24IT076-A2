import React from 'react';

const LeaveRequestCard = ({ fromDate, toDate, days, leaveType, reason, status }) => {
  const badgeColors = {
    pending: '#FFC107',
    approved: '#28A745',
    rejected: '#DC3545',
    cancelled: '#6C757D'
  };

  const statusDisplay = status ? status.toLowerCase() : 'pending';
  const badgeColor = badgeColors[statusDisplay] || '#6C757D';

  const formattedFromDate = fromDate ? new Date(fromDate).toLocaleDateString() : '';
  const formattedToDate = toDate ? new Date(toDate).toLocaleDateString() : '';
  const typeName = typeof leaveType === 'object' && leaveType !== null ? leaveType.name : leaveType;

  return (
    <div className="card leave-card">
      <div className="card-header flex-between">
        <h3 className="card-title">Leave Type: <span className="highlight-text">{typeName}</span></h3>
        <span 
          className="badge" 
          style={{ 
            backgroundColor: badgeColor,
            color: '#fff',
            padding: '6px 14px',
            borderRadius: '20px',
            fontSize: '0.85rem',
            fontWeight: 'bold',
            boxShadow: `0 2px 8px -2px ${badgeColor}`
          }}
        >
          {statusDisplay.toUpperCase()}
        </span>
      </div>
      <div className="card-body">
        <p className="card-meta">
          <strong>Duration:</strong> {formattedFromDate} to {formattedToDate} 
          <span className="days-badge">{days} {days === 1 ? 'day' : 'days'}</span>
        </p>
        <p className="card-reason">
          <strong>Reason:</strong> {reason || 'No reason provided.'}
        </p>
      </div>
    </div>
  );
};

export default LeaveRequestCard;
