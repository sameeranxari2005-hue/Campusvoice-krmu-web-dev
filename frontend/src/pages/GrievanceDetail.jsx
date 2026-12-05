import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { StatusHistoryTimeline } from '../components/StatusHistoryTimeline';
import { GrievanceChat } from '../components/GrievanceChat';
import {
  ArrowLeft,
  Clock,
  Building,
  User,
  Paperclip,
  Send,
  Star,
  ShieldAlert,
  Printer,
  FileText,
} from 'lucide-react';

export const GrievanceDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const [grievance, setGrievance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Status update state (for Officer / Admin)
  const [newStatus, setNewStatus] = useState('In Progress');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Feedback & 5-Star Rating state (for Complainant)
  const [userRating, setUserRating] = useState(5);
  const [userFeedback, setUserFeedback] = useState('');
  const [ratingSubmitting, setRatingSubmitting] = useState(false);

  // Escalation state
  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [escalateReason, setEscalateReason] = useState('');
  const [escalating, setEscalating] = useState(false);

  const loadGrievance = async () => {
    try {
      setLoading(true);
      const res = await api.getGrievanceById(id);
      setGrievance(res.data);
      if (res.data?.rating) {
        setUserRating(res.data.rating);
        setUserFeedback(res.data.feedback || '');
      }
    } catch (err) {
      setError(err.message || 'Failed to load grievance details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGrievance();

    if (socket) {
      socket.emit('join:grievance', id);

      const handleUpdate = (data) => {
        if (data.grievanceId === id) {
          loadGrievance();
        }
      };

      socket.on('grievance:updated', handleUpdate);

      return () => {
        socket.emit('leave:grievance', id);
        socket.off('grievance:updated', handleUpdate);
      };
    }
  }, [id, socket]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!remarks.trim()) {
      alert('Please provide remarks explaining the status change');
      return;
    }
    setSubmitting(true);
    try {
      await api.updateGrievanceStatus(id, {
        status: newStatus,
        remarks,
      });
      setRemarks('');
      await loadGrievance();
    } catch (err) {
      alert(err.message || 'Failed to update status');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setRatingSubmitting(true);
    try {
      await api.submitFeedback(id, {
        rating: userRating,
        feedback: userFeedback,
      });
      alert('Thank you! Your rating and feedback have been submitted.');
      await loadGrievance();
    } catch (err) {
      alert(err.message || 'Failed to submit feedback');
    } finally {
      setRatingSubmitting(false);
    }
  };

  const handleEscalateSubmit = async (e) => {
    e.preventDefault();
    setEscalating(true);
    try {
      await api.escalateGrievance(id, { reason: escalateReason });
      setShowEscalateModal(false);
      setEscalateReason('');
      alert('Ticket escalated to Urgent priority.');
      await loadGrievance();
    } catch (err) {
      alert(err.message || 'Failed to escalate ticket');
    } finally {
      setEscalating(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center', color: '#94a3b8' }}>
        Loading grievance audit trail...
      </div>
    );
  }

  if (error || !grievance) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <h2 style={{ color: '#dc2626' }}>Error</h2>
        <p style={{ color: '#64748b', marginTop: '0.5rem' }}>{error || 'Grievance not found'}</p>
        <Link to="/" className="btn btn-outline" style={{ marginTop: '1.5rem' }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const isComplainant = user?._id === (grievance.complainant?._id || grievance.complainant);
  const isOfficerOrAdmin = user?.role === 'officer' || user?.role === 'admin';
  const isResolved = grievance.status === 'Resolved';

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 5rem', maxWidth: '1000px' }}>
      {/* Top action bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none', color: '#64748b', fontSize: '0.875rem' }}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        <button
          onClick={() => window.print()}
          className="btn btn-outline"
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
        >
          <Printer size={15} /> Print Audit Record
        </button>
      </div>

      {/* Escalation Alert Banner */}
      {grievance.isEscalated && (
        <div style={{ background: '#fef2f2', border: '1px solid #fee2e2', borderRadius: '10px', padding: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#b91c1c' }}>
          <ShieldAlert size={22} />
          <div>
            <strong style={{ display: 'block', fontSize: '0.9rem' }}>
              🚨 This ticket is actively ESCALATED to Urgent Priority
            </strong>
            <span style={{ fontSize: '0.8rem' }}>
              {grievance.escalationReason || 'Target turnaround SLA exceeded without resolution.'}
            </span>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.75rem', alignItems: 'start' }}>
        {/* Left Column */}
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <span className={`badge badge-${grievance.status.toLowerCase().replace(/\s+/g, '-')}`}>
                {grievance.status}
              </span>
              <span className={`badge priority-${grievance.priority.toLowerCase()}`}>
                {grievance.priority} Priority
              </span>
              {grievance.safetyAlert && (
                <span className="badge" style={{ background: '#fee2e2', color: '#991b1b' }}>
                  Safety Alert
                </span>
              )}
              {grievance.isAnonymous && (
                <span className="badge" style={{ background: '#f1f5f9', color: '#475569' }}>
                  🔒 Confidential Whistleblower
                </span>
              )}
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Ticket ID: #{grievance.trackingCode || grievance._id.slice(-6).toUpperCase()}
              </span>
            </div>

            <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#0f172a', marginBottom: '1rem' }}>
              {grievance.title}
            </h1>

            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.9rem', color: '#334155', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
              {grievance.description}
            </div>

            {/* Attachments */}
            {grievance.attachments && grievance.attachments.length > 0 && (
              <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
                  <Paperclip size={15} /> Attached Evidence ({grievance.attachments.length})
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' }}>
                  {grievance.attachments.map((att, idx) => {
                    const isImg = att.mimetype?.startsWith('image/');
                    return (
                      <a
                        key={idx}
                        href={att.url}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          textDecoration: 'none',
                          color: 'inherit',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          overflow: 'hidden',
                          background: '#ffffff',
                          display: 'flex',
                          flexDirection: 'column',
                        }}
                      >
                        {isImg ? (
                          <img
                            src={att.url}
                            alt={att.filename}
                            style={{ width: '100%', height: '110px', objectFit: 'cover' }}
                          />
                        ) : (
                          <div style={{ height: '110px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                            <FileText size={36} />
                          </div>
                        )}
                        <div style={{ padding: '0.5rem', fontSize: '0.75rem' }}>
                          <span style={{ display: 'block', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {att.filename}
                          </span>
                          <span style={{ color: '#94a3b8' }}>
                            {Math.round(att.size / 1024)} KB · View file ↗
                          </span>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 5-Star Rating Section (When Resolved) */}
          {isResolved && (
            <div className="card" style={{ marginBottom: '1.5rem', background: '#fefce8', borderColor: '#fef08a' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Star size={18} fill="#ca8a04" color="#ca8a04" />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#854d0e' }}>
                  Resolution Feedback & Rating
                </h3>
              </div>

              {grievance.rating ? (
                <div style={{ padding: '0.75rem', background: '#ffffff', borderRadius: '8px', border: '1px solid #fef08a' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <div style={{ display: 'flex', color: '#eab308' }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={18}
                          fill={star <= grievance.rating ? '#eab308' : 'none'}
                          color="#eab308"
                        />
                      ))}
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{grievance.rating} / 5 Stars</span>
                  </div>
                  {grievance.feedback && (
                    <p style={{ fontSize: '0.85rem', color: '#475569', fontStyle: 'italic', marginTop: '0.35rem' }}>
                      "{grievance.feedback}"
                    </p>
                  )}
                  <span style={{ display: 'block', fontSize: '0.7rem', color: '#94a3b8', marginTop: '4px' }}>
                    Submitted by {grievance.complainant?.name} on {new Date(grievance.feedbackSubmittedAt).toLocaleDateString()}
                  </span>
                </div>
              ) : isComplainant ? (
                <form onSubmit={handleFeedbackSubmit} style={{ marginTop: '0.75rem' }}>
                  <p style={{ fontSize: '0.85rem', color: '#713f12', marginBottom: '0.75rem' }}>
                    How satisfied are you with the resolution provided by Officer {grievance.assignedOfficer?.name || 'Department'}?
                  </p>

                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => setUserRating(s)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '0.2rem',
                        }}
                      >
                        <Star
                          size={24}
                          fill={s <= userRating ? '#eab308' : 'none'}
                          color="#eab308"
                        />
                      </button>
                    ))}
                  </div>

                  <div className="form-group">
                    <textarea
                      rows={2}
                      placeholder="Optional remarks on how quickly and effectively this was solved..."
                      className="form-control"
                      value={userFeedback}
                      onChange={(e) => setUserFeedback(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={ratingSubmitting}
                    className="btn btn-primary"
                    style={{ fontSize: '0.8rem', padding: '0.45rem 1rem' }}
                  >
                    {ratingSubmitting ? 'Submitting...' : 'Submit 5-Star Feedback'}
                  </button>
                </form>
              ) : (
                <p style={{ fontSize: '0.85rem', color: '#854d0e' }}>
                  Awaiting complainant rating and feedback.
                </p>
              )}
            </div>
          )}

          {/* Two-Way Chat */}
          <div style={{ marginBottom: '1.5rem' }}>
            <GrievanceChat grievanceId={grievance._id} initialMessages={grievance.messages || []} />
          </div>

          {/* Audit History Timeline */}
          <div className="card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>
              Audit History & Remarks Timeline
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '1rem' }}>
              Every status change and officer intervention is permanently timestamped below.
            </p>
            <StatusHistoryTimeline history={grievance.statusHistory} />
          </div>
        </div>

        {/* Right Column: Details & Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card">
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: '1rem', letterSpacing: '0.05em' }}>
              Grievance Details
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.85rem' }}>
              <div>
                <span style={{ display: 'block', color: '#94a3b8', fontSize: '0.75rem' }}>Department</span>
                <strong style={{ color: '#0f172a' }}>{grievance.department?.name} ({grievance.department?.code})</strong>
              </div>

              <div>
                <span style={{ display: 'block', color: '#94a3b8', fontSize: '0.75rem' }}>Category</span>
                <span style={{ color: '#0f172a' }}>{grievance.category}</span>
              </div>

              <div>
                <span style={{ display: 'block', color: '#94a3b8', fontSize: '0.75rem' }}>Complainant</span>
                <span style={{ color: '#0f172a' }}>
                  {grievance.isAnonymous ? 'Anonymous' : grievance.complainant?.name} ({grievance.complainant?.isStaff ? 'Staff' : 'Student'})
                </span>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  {grievance.isAnonymous ? '[Masked by Whistleblower Shield]' : grievance.complainant?.email}
                </div>
              </div>

              <div>
                <span style={{ display: 'block', color: '#94a3b8', fontSize: '0.75rem' }}>Assigned Officer</span>
                <span style={{ color: '#0f172a' }}>
                  {grievance.assignedOfficer ? grievance.assignedOfficer.name : 'Unassigned'}
                </span>
                {grievance.assignedOfficer?.email && (
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{grievance.assignedOfficer.email}</div>
                )}
              </div>

              {grievance.slaDeadline && (
                <div>
                  <span style={{ display: 'block', color: '#94a3b8', fontSize: '0.75rem' }}>SLA Target Deadline</span>
                  <span style={{ color: grievance.slaBreached ? '#dc2626' : '#0f172a', fontWeight: 600 }}>
                    {new Date(grievance.slaDeadline).toLocaleString()}
                  </span>
                  {grievance.slaBreached && (
                    <span style={{ display: 'block', color: '#dc2626', fontSize: '0.72rem', fontWeight: 700 }}>
                      ⚠️ SLA DEADLINE EXCEEDED
                    </span>
                  )}
                </div>
              )}

              <div>
                <span style={{ display: 'block', color: '#94a3b8', fontSize: '0.75rem' }}>Lodged On</span>
                <span style={{ color: '#0f172a' }}>{new Date(grievance.createdAt).toLocaleString()}</span>
              </div>

              {grievance.resolvedAt && (
                <div style={{ padding: '0.6rem', background: '#dcfce7', borderRadius: '6px' }}>
                  <span style={{ display: 'block', color: '#166534', fontSize: '0.75rem', fontWeight: 600 }}>Resolved Duration</span>
                  <strong style={{ color: '#15803d', fontSize: '0.95rem' }}>
                    {grievance.resolutionDurationHours} hours
                  </strong>
                </div>
              )}
            </div>

            {!isResolved && !grievance.isEscalated && (
              <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                <button
                  onClick={() => setShowEscalateModal(true)}
                  className="btn btn-outline"
                  style={{ width: '100%', borderColor: '#ef4444', color: '#dc2626', fontSize: '0.78rem' }}
                >
                  <ShieldAlert size={14} /> Escalate Ticket to Urgent
                </button>
              </div>
            )}
          </div>

          {isOfficerOrAdmin && (
            <div className="card" style={{ borderTop: '4px solid var(--primary)' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.75rem' }}>
                Officer Actions
              </h4>

              <form onSubmit={handleStatusUpdate}>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Set New Status</label>
                  <select
                    className="form-control"
                    style={{ fontSize: '0.8rem' }}
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                  >
                    <option value="In Progress">In Progress</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Remarks / Resolution Notes</label>
                  <textarea
                    required
                    rows={3}
                    className="form-control"
                    style={{ fontSize: '0.8rem' }}
                    placeholder="Describe specific actions taken..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ width: '100%', fontSize: '0.8rem' }}
                >
                  <Send size={14} /> {submitting ? 'Updating...' : 'Post Update & Notify'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {showEscalateModal && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '460px' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#dc2626', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <ShieldAlert size={18} /> Escalate Grievance to Urgent
              </h3>
            </div>
            <form onSubmit={handleEscalateSubmit} style={{ padding: '1.5rem' }}>
              <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '1rem' }}>
                Escalating will notify the Department Head and elevate priority to <strong>Urgent</strong> immediately.
              </p>
              <div className="form-group">
                <label className="form-label">Reason for Escalation</label>
                <textarea
                  required
                  rows={3}
                  className="form-control"
                  placeholder="e.g. Broken fixture is causing safety hazard or no response received after 48 hours..."
                  value={escalateReason}
                  onChange={(e) => setEscalateReason(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" onClick={() => setShowEscalateModal(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={escalating} className="btn btn-danger">
                  {escalating ? 'Escalating...' : 'Confirm Escalation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
