import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { Search, ArrowRight, AlertCircle } from 'lucide-react';

export const PublicTracker = () => {
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState('');
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const queryCode = searchParams.get('code');
    if (queryCode) {
      setCode(queryCode);
      const cleanCode = queryCode.replace('#', '').trim();
      setError('');
      setLoading(true);
      setTicket(null);
      api.getPublicTicket(cleanCode)
        .then((res) => setTicket(res.data))
        .catch((err) => setError(err.message || 'Ticket not found. Please verify the code.'))
        .finally(() => setLoading(false));
    }
  }, [searchParams]);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!code.trim()) return;

    setError('');
    setLoading(true);
    setTicket(null);

    try {
      const cleanCode = code.replace('#', '').trim();
      const res = await api.getPublicTicket(cleanCode);
      setTicket(res.data);
    } catch (err) {
      setError(err.message || 'Ticket not found. Please verify the code.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const slug = (status || '').toLowerCase().replace(/\s+/g, '-');
    return <span className={`badge badge-${slug}`}>{status}</span>;
  };

  return (
    <div className="container" style={{ maxWidth: '800px', padding: '3.5rem 1.5rem 6rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontSize: '1.25rem', fontWeight: 700 }}>
          CV
        </div>
        <h1 style={{ fontSize: '1.85rem', fontWeight: 700, color: '#0f172a' }}>
          Public Grievance Status Tracker
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.9rem', maxWidth: '520px', margin: '0.4rem auto 0' }}>
          Enter your 6-character Ticket ID below to track real-time departmental routing, officer remarks, and resolution progress.
        </p>
      </div>

      {/* Search Bar */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.65rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <input
              type="text"
              required
              placeholder="Enter 6-character Ticket ID (e.g. E6373A)"
              className="form-control"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              style={{ fontSize: '1rem', padding: '0.75rem 1rem', textTransform: 'uppercase' }}
            />
          </div>
          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="btn btn-primary"
            style={{ padding: '0 1.5rem', fontSize: '0.95rem' }}
          >
            {loading ? 'Searching...' : 'Track Ticket'} <ArrowRight size={16} />
          </button>
        </form>

        {error && (
          <div style={{ marginTop: '1rem', padding: '0.75rem', background: '#fef2f2', border: '1px solid #fee2e2', color: '#b91c1c', borderRadius: '8px', fontSize: '0.85rem' }}>
            {error}
          </div>
        )}
      </div>

      {/* Ticket Result Display */}
      {ticket && (
        <div className="card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid #e2e8f0' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                {getStatusBadge(ticket.status)}
                <span className={`badge priority-${ticket.priority?.toLowerCase()}`}>
                  {ticket.priority} Priority
                </span>
                {ticket.safetyAlert && (
                  <span className="badge" style={{ background: '#fee2e2', color: '#991b1b' }}>
                    Safety Alert
                  </span>
                )}
                {ticket.isEscalated && (
                  <span className="badge priority-urgent">ESCALATED</span>
                )}
              </div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#0f172a' }}>
                {ticket.title}
              </h2>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8' }}>Tracking Code</span>
              <strong style={{ fontSize: '1.15rem', color: 'var(--primary)' }}>
                #{ticket.trackingCode}
              </strong>
            </div>
          </div>

          <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.9rem', color: '#334155', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            {ticket.description}
          </div>

          {/* Metadata Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem', padding: '1rem', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
            <div>
              <span style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8' }}>Department</span>
              <strong style={{ fontSize: '0.85rem', color: '#0f172a' }}>{ticket.department} ({ticket.category})</strong>
            </div>

            <div>
              <span style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8' }}>Assigned Officer</span>
              <strong style={{ fontSize: '0.85rem', color: '#0f172a' }}>{ticket.assignedOfficer}</strong>
            </div>

            <div>
              <span style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8' }}>Complainant</span>
              <strong style={{ fontSize: '0.85rem', color: '#0f172a' }}>{ticket.complainant}</strong>
            </div>

            <div>
              <span style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8' }}>Submitted On</span>
              <strong style={{ fontSize: '0.85rem', color: '#0f172a' }}>{new Date(ticket.createdAt).toLocaleDateString()}</strong>
            </div>
          </div>

          {/* Timeline */}
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.75rem', color: '#0f172a' }}>
              Official Audit Timeline & Remarks
            </h3>
            <div style={{ position: 'relative', paddingLeft: '1.5rem' }}>
              <div style={{ position: 'absolute', left: '7px', top: '6px', bottom: '6px', width: '2px', background: '#e2e8f0' }} />
              {ticket.statusHistory?.map((step, idx) => (
                <div key={idx} style={{ position: 'relative', marginBottom: '1.25rem' }}>
                  <div style={{ position: 'absolute', left: '-1.5rem', top: '3px', width: '16px', height: '16px', borderRadius: '50%', background: 'var(--primary)', border: '3px solid #fff' }} />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className={`badge badge-${(step.status || '').toLowerCase().replace(/\s+/g, '-')}`}>
                        {step.status}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        {new Date(step.timestamp).toLocaleString()}
                      </span>
                    </div>
                    {step.remarks && (
                      <p style={{ marginTop: '0.35rem', fontSize: '0.85rem', color: '#475569', background: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                        "{step.remarks}"
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
