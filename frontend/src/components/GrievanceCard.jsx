import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, User, Building, ArrowUpRight, Paperclip, Star, Check, Copy, Shield } from 'lucide-react';

export const GrievanceCard = ({ grievance }) => {
  const [copied, setCopied] = useState(false);
  const trackingCode = grievance.trackingCode || (grievance._id ? grievance._id.slice(-6).toUpperCase() : '');

  const handleCopy = (e) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(trackingCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = (status) => {
    const slug = (status || '').toLowerCase().replace(/\s+/g, '-');
    return <span className={`badge badge-${slug}`}>{status}</span>;
  };

  const getPriorityBadge = (priority) => {
    const slug = (priority || 'medium').toLowerCase();
    return <span className={`badge priority-${slug}`}>{priority}</span>;
  };

  return (
    <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '0.85rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem', flexWrap: 'wrap' }}>
            {getStatusBadge(grievance.status)}
            {getPriorityBadge(grievance.priority)}
            {grievance.safetyAlert && (
              <span className="badge" style={{ background: '#fef2f2', color: '#991b1b', borderColor: '#fca5a5' }}>
                Safety Alert
              </span>
            )}
            {grievance.isEscalated && (
              <span className="badge priority-urgent">ESCALATED</span>
            )}
            {grievance.isAnonymous && (
              <span className="badge" style={{ background: 'var(--surface-alt)', color: 'var(--text-secondary)', borderColor: 'var(--border)' }}>
                <Shield size={11} /> Whistleblower
              </span>
            )}
            {grievance.rating && (
              <span className="badge" style={{ background: 'var(--gold-light)', color: 'var(--gold)', borderColor: 'var(--gold-border)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Star size={11} fill="currentColor" /> {grievance.rating}/5
              </span>
            )}
            <button
              onClick={handleCopy}
              className={`docket-stamp ${copied ? 'copied' : ''}`}
              title="Click to copy official docket tracking code"
            >
              {copied ? <Check size={11} color="var(--success)" /> : <Copy size={11} />}
              #{trackingCode}
            </button>
          </div>

          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--navy)', fontFamily: 'var(--font-display)', lineHeight: 1.35 }}>
            <Link to={`/grievance/${grievance._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              {grievance.title}
            </Link>
          </h3>
        </div>

        <Link
          to={`/grievance/${grievance._id}`}
          className="btn btn-outline"
          style={{ padding: '0.35rem 0.65rem', fontSize: '0.78rem', borderRadius: 'var(--radius-xs)' }}
        >
          Inspect <ArrowUpRight size={13} />
        </Link>
      </div>

      <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.25rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', flex: 1, lineHeight: 1.5 }}>
        {grievance.description}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <Building size={14} color="var(--navy)" />
          <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{grievance.department?.name || 'Department'}</span>
          <span style={{ color: 'var(--text-subtle)' }}>({grievance.category})</span>
        </div>

        {grievance.attachments && grievance.attachments.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--navy)', fontWeight: 600 }}>
            <Paperclip size={13} />
            <span>{grievance.attachments.length} document{grievance.attachments.length > 1 ? 's' : ''}</span>
          </div>
        )}

        {grievance.assignedOfficer && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <User size={13} />
            <span>Officer: {grievance.assignedOfficer.name}</span>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginLeft: 'auto' }}>
          <Clock size={13} />
          <span>{new Date(grievance.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};
