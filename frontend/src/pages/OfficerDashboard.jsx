import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { GrievanceCard } from '../components/GrievanceCard';
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  X,
  MessageSquareQuote,
  Search,
  ShieldAlert,
  UserCheck,
  Building,
  Shield,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const OfficerDashboard = () => {
  const { user } = useAuth();
  const [grievances, setGrievances] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGrievance, setSelectedGrievance] = useState(null);
  const [updateStatus, setUpdateStatus] = useState('In Progress');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [filterPriority, setFilterPriority] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Reassignment Modal State
  const [reassigningGrievance, setReassigningGrievance] = useState(null);
  const [targetOfficerId, setTargetOfficerId] = useState('');

  const loadGrievances = async () => {
    try {
      setLoading(true);
      const [gRes, oRes] = await Promise.all([
        api.getGrievances(),
        user.role === 'admin' ? api.getAllOfficers() : Promise.resolve({ data: [] }),
      ]);
      setGrievances(gRes.data || []);
      setOfficers(oRes.data || []);
      if (oRes.data?.length > 0 && !targetOfficerId) {
        setTargetOfficerId(oRes.data[0]._id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGrievances();
  }, []);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!selectedGrievance) return;
    setSubmitting(true);
    try {
      await api.updateGrievanceStatus(selectedGrievance._id, {
        status: updateStatus,
        remarks,
      });
      setSelectedGrievance(null);
      setRemarks('');
      await loadGrievances();
    } catch (err) {
      alert(err.message || 'Failed to update status');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReassign = async (e) => {
    e.preventDefault();
    if (!reassigningGrievance || !targetOfficerId) return;
    try {
      await api.reassignGrievance(reassigningGrievance._id, { officerId: targetOfficerId });
      setReassigningGrievance(null);
      await loadGrievances();
    } catch (err) {
      alert('Failed to reassign: ' + err.message);
    }
  };

  const filtered = grievances.filter((g) => {
    if (filterPriority !== 'ALL' && g.priority.toUpperCase() !== filterPriority) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const titleMatch = g.title?.toLowerCase().includes(q);
      const descMatch = g.description?.toLowerCase().includes(q);
      const catMatch = g.category?.toLowerCase().includes(q);
      const compMatch = g.complainant?.name?.toLowerCase().includes(q);
      const codeMatch = g.trackingCode?.toLowerCase().includes(q);
      if (!titleMatch && !descMatch && !catMatch && !compMatch && !codeMatch) {
        return false;
      }
    }
    return true;
  });

  const pendingCount = grievances.filter((g) => !['Resolved', 'Rejected'].includes(g.status)).length;
  const urgentCount = grievances.filter((g) => g.priority === 'Urgent' && !['Resolved', 'Rejected'].includes(g.status)).length;
  const resolvedCount = grievances.filter((g) => g.status === 'Resolved').length;

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem 5rem' }}>
      {/* Collegiate Top Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1.25rem', marginBottom: '2.25rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border)' }}>
        <div>
          <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.25rem' }}>
            Officer Action Desk & Triage Registry
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)', letterSpacing: '-0.025em' }}>
            Departmental Action Queue
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            {user?.name} · <strong>{user?.department?.name || 'Administrative Central Oversight'}</strong>
          </p>
        </div>

        <button
          onClick={loadGrievances}
          className="btn btn-outline"
          style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.84rem' }}
        >
          <RefreshCw size={14} /> Refresh Roster
        </button>
      </div>

      {/* Ledger Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div className="stat-ledger">
          <div className="stat-ledger-stripe" style={{ background: 'var(--navy)' }} />
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Active Docket Queue
          </span>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)', marginTop: '0.35rem' }}>
            {pendingCount}
          </h3>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-subtle)' }}>Pending assigned interventions</span>
        </div>

        <div className="stat-ledger">
          <div className="stat-ledger-stripe" style={{ background: 'var(--danger)' }} />
          <span style={{ fontSize: '0.74rem', color: 'var(--danger)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Urgent Priority Dockets
          </span>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--danger)', fontFamily: 'var(--font-display)', marginTop: '0.35rem' }}>
            {urgentCount}
          </h3>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-subtle)' }}>Requiring immediate mitigation</span>
        </div>

        <div className="stat-ledger">
          <div className="stat-ledger-stripe" style={{ background: 'var(--success)' }} />
          <span style={{ fontSize: '0.74rem', color: 'var(--success)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Resolved Cases
          </span>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--success)', fontFamily: 'var(--font-display)', marginTop: '0.35rem' }}>
            {resolvedCount}
          </h3>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-subtle)' }}>Closed with verified audit record</span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="filter-toolbar">
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <input
            type="text"
            placeholder="Search tickets by subject, complainant, category, ID..."
            className="form-control"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '2.2rem', fontSize: '0.85rem' }}
          />
          <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
        </div>

        <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto', flexWrap: 'wrap' }}>
          {['ALL', 'URGENT', 'HIGH', 'MEDIUM', 'LOW'].map((p) => (
            <button
              key={p}
              onClick={() => setFilterPriority(p)}
              className={`filter-pill-btn ${filterPriority === p ? 'active' : ''}`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Grievance Queue */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>Loading assigned grievances...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem' }}>
          <CheckCircle2 size={36} color="var(--success)" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy)', fontFamily: 'var(--font-display)' }}>
            Officer Action Queue is Clear
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            {searchQuery ? `No dockets matching "${searchQuery}".` : 'No open complaints currently pending under this priority tier.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtered.map((g, idx) => (
            <div
              key={g._id}
              className="card card-hover card-stagger-enter"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
                padding: '1.35rem',
                animationDelay: `${Math.min(idx * 50, 400)}ms`,
              }}
            >
              <div style={{ flex: '1 1 380px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem', flexWrap: 'wrap' }}>
                  <span className={`badge badge-${g.status.toLowerCase().replace(/\s+/g, '-')}`}>{g.status}</span>
                  <span className={`badge priority-${g.priority.toLowerCase()}`}>{g.priority}</span>

                  {g.safetyAlert && (
                    <span className="badge" style={{ background: '#fef2f2', color: '#991b1b', borderColor: '#fca5a5' }}>
                      Safety Alert
                    </span>
                  )}

                  {g.isEscalated && (
                    <span className="badge priority-urgent">ESCALATED</span>
                  )}

                  {g.isAnonymous && (
                    <span className="badge" style={{ background: 'var(--surface-alt)', color: 'var(--text-secondary)', borderColor: 'var(--border)' }}>
                      <Shield size={11} /> Whistleblower
                    </span>
                  )}

                  <span className="docket-stamp">
                    #{g.trackingCode || g._id.slice(-6).toUpperCase()}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--navy)', fontFamily: 'var(--font-display)' }}>
                  <Link to={`/grievance/${g._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    {g.title}
                  </Link>
                </h3>

                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
                  Complainant: <strong style={{ color: 'var(--text)' }}>{g.isAnonymous ? 'Anonymous Complainant' : g.complainant?.name || 'Anonymous'}</strong> ({g.isAnonymous ? '[Masked by Whistleblower Shield]' : g.complainant?.email || 'N/A'}) · Category: <strong style={{ color: 'var(--text)' }}>{g.category}</strong>
                </p>

                {g.latestRemarks && (
                  <p
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-secondary)',
                      marginTop: '0.45rem',
                      fontStyle: 'italic',
                      background: 'var(--surface-alt)',
                      padding: '0.4rem 0.75rem',
                      borderRadius: 'var(--radius-xs)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    Latest Remark: "{g.latestRemarks}"
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                <Link to={`/grievance/${g._id}`} className="btn btn-outline" style={{ fontSize: '0.82rem', padding: '0.5rem 0.85rem' }}>
                  View & Chat ↗
                </Link>

                <button
                  onClick={() => {
                    setSelectedGrievance(g);
                    setUpdateStatus(
                      g.status === 'Submitted' || g.status === 'Assigned' ? 'In Progress' : 'Resolved'
                    );
                    setRemarks('');
                  }}
                  className="btn btn-primary"
                  style={{ fontSize: '0.82rem', padding: '0.5rem 0.95rem' }}
                >
                  <MessageSquareQuote size={15} /> Update Status
                </button>

                {user.role === 'admin' && (
                  <button
                    onClick={() => {
                      setReassigningGrievance(g);
                      if (officers.length > 0) setTargetOfficerId(officers[0]._id);
                    }}
                    className="btn btn-outline"
                    style={{ fontSize: '0.82rem', padding: '0.5rem 0.75rem' }}
                    title="Reassign Officer"
                  >
                    <UserCheck size={14} /> Reassign
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Status Update Modal */}
      {selectedGrievance && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', background: 'var(--surface-alt)' }}>
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)' }}>
                  Record Officer Disposition
                </h2>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  Appends to permanent docket audit chain & notifies student in real-time
                </span>
              </div>
              <button onClick={() => setSelectedGrievance(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleStatusUpdate} style={{ padding: '1.5rem' }}>
              <div style={{ marginBottom: '1rem', padding: '0.85rem', background: 'var(--surface-alt)', borderRadius: 'var(--radius-xs)', border: '1px solid var(--border)' }}>
                <strong style={{ display: 'block', fontSize: '0.9rem', color: 'var(--navy)' }}>{selectedGrievance.title}</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Current Status: {selectedGrievance.status} · Priority: {selectedGrievance.priority} · Docket: #{selectedGrievance.trackingCode || selectedGrievance._id.slice(-6).toUpperCase()}
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">New Status</label>
                <select
                  className="form-control"
                  value={updateStatus}
                  onChange={(e) => setUpdateStatus(e.target.value)}
                >
                  <option value="In Progress">In Progress — Work has commenced</option>
                  <option value="Under Review">Under Review — Site inspection / evidence review</option>
                  <option value="Resolved">Resolved — Remediation completed</option>
                  <option value="Rejected">Rejected — Ineligible / Duplicate petition</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Official Remarks / Action Taken</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Detail the steps taken, parts replaced, or explanation provided..."
                  className="form-control"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                />
              </div>

              <div style={{ background: 'var(--navy-subtle)', border: '1px solid rgba(13, 32, 64, 0.15)', borderRadius: 'var(--radius-xs)', padding: '0.85rem', marginBottom: '1.25rem', fontSize: '0.8rem', color: 'var(--navy)' }}>
                🔔 <strong>Instant Notification:</strong> When saved, complainant receives a real-time Socket.IO alert and email dispatch with your remarks.
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" onClick={() => setSelectedGrievance(null)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? 'Updating Registry...' : 'Save & Dispatch Alert'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reassignment Modal */}
      {reassigningGrievance && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '480px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', background: 'var(--surface-alt)' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)' }}>
                Reassign Docket Officer
              </h2>
              <button onClick={() => setReassigningGrievance(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleReassign} style={{ padding: '1.5rem' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Select an active officer to assume responsibility for <strong>"{reassigningGrievance.title}"</strong>:
              </p>
              <div className="form-group">
                <label className="form-label">Target Officer</label>
                <select
                  className="form-control"
                  value={targetOfficerId}
                  onChange={(e) => setTargetOfficerId(e.target.value)}
                >
                  {officers.map((o) => (
                    <option key={o._id} value={o._id}>
                      {o.name} ({o.department?.name || 'General'})
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" onClick={() => setReassigningGrievance(null)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirm Reassignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
