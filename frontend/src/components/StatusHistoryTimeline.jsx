import React from 'react';
import { CheckCircle2, Clock, AlertCircle, UserCheck } from 'lucide-react';

export const StatusHistoryTimeline = ({ history = [] }) => {
  if (!history || history.length === 0) {
    return <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>No status updates recorded yet.</p>;
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Resolved':
        return <CheckCircle2 size={16} color="#16a34a" />;
      case 'In Progress':
        return <Clock size={16} color="#d97706" />;
      case 'Rejected':
        return <AlertCircle size={16} color="#dc2626" />;
      default:
        return <UserCheck size={16} color="#2563eb" />;
    }
  };

  return (
    <div style={{ position: 'relative', paddingLeft: '1.5rem', marginTop: '1rem' }}>
      {/* Vertical Track */}
      <div
        style={{
          position: 'absolute',
          left: '7px',
          top: '6px',
          bottom: '6px',
          width: '2px',
          background: '#e2e8f0',
        }}
      />

      {history.map((step, idx) => {
        const isLatest = idx === history.length - 1;
        return (
          <div key={idx} style={{ position: 'relative', marginBottom: '1.5rem' }}>
            {/* Node Icon */}
            <div
              style={{
                position: 'absolute',
                left: '-1.5rem',
                top: '2px',
                width: '16px',
                height: '16px',
                background: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isLatest && <div className="timeline-pulse-ring" />}
              {getStatusIcon(step.status)}
            </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className={`badge badge-${(step.status || '').toLowerCase().replace(/\s+/g, '-')}`}>
                {step.status}
              </span>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                {new Date(step.timestamp).toLocaleString()}
              </span>
            </div>

            {step.updatedBy && (
              <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '3px' }}>
                Updated by <strong>{step.updatedBy.name}</strong> ({step.updatedBy.role})
              </p>
            )}

            {step.remarks && (
              <div
                style={{
                  marginTop: '0.4rem',
                  padding: '0.5rem 0.75rem',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  fontSize: '0.85rem',
                  color: '#334155',
                }}
              >
                "{step.remarks}"
              </div>
            )}
          </div>
        </div>
      );
      })}
    </div>
  );
};
