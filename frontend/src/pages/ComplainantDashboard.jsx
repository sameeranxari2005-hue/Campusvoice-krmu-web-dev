import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { GrievanceCard } from '../components/GrievanceCard';
import { Plus, MessageSquare, CheckCircle, Clock, X, Search, Shield, Paperclip, FileText, Send } from 'lucide-react';

export const ComplainantDashboard = () => {
  const { user } = useAuth();
  const [grievances, setGrievances] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    departmentId: '',
    category: '',
    priority: 'Medium',
    isAnonymous: false,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [gRes, dRes] = await Promise.all([
        api.getGrievances(),
        api.getDepartments(),
      ]);
      setGrievances(gRes.data || []);
      setDepartments(dRes.data || []);
      if (dRes.data?.length > 0 && !formData.departmentId) {
        setFormData((prev) => ({
          ...prev,
          departmentId: dRes.data[0]._id,
          category: dRes.data[0].categories[0] || '',
        }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeptChange = (deptId) => {
    const selectedDept = departments.find((d) => d._id === deptId);
    setFormData((prev) => ({
      ...prev,
      departmentId: deptId,
      category: selectedDept?.categories?.[0] || '',
    }));
  };

  const handleCreateGrievance = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const submissionData = new FormData();
      submissionData.append('title', formData.title);
      submissionData.append('description', formData.description);
      submissionData.append('departmentId', formData.departmentId);
      submissionData.append('category', formData.category);
      submissionData.append('priority', formData.priority);
      submissionData.append('isAnonymous', formData.isAnonymous);
      if (selectedFile) {
        submissionData.append('attachments', selectedFile);
      }

      await api.createGrievance(submissionData);
      setSubmittedSuccess(true);
      setSelectedFile(null);
      setFormData({
        title: '',
        description: '',
        departmentId: departments[0]?._id || '',
        category: departments[0]?.categories?.[0] || '',
        priority: 'Medium',
        isAnonymous: false,
      });
      await loadData();
      setTimeout(() => {
        setSubmittedSuccess(false);
        setShowModal(false);
      }, 1800);
    } catch (err) {
      setFormError(err.message || 'Failed to submit grievance');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredGrievances = grievances.filter((g) => {
    if (filterStatus !== 'ALL' && g.status.toUpperCase() !== filterStatus) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const titleMatch = g.title?.toLowerCase().includes(q);
      const descMatch = g.description?.toLowerCase().includes(q);
      const catMatch = g.category?.toLowerCase().includes(q);
      const codeMatch = g.trackingCode?.toLowerCase().includes(q);
      if (!titleMatch && !descMatch && !catMatch && !codeMatch) return false;
    }
    return true;
  });

  const currentDept = departments.find((d) => d._id === formData.departmentId) || departments[0];

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem 5rem' }}>
      {/* Collegiate Top Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1.25rem', marginBottom: '2.25rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border)' }}>
        <div>
          <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.25rem' }}>
            Official Campus Redressal Portal
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)', letterSpacing: '-0.025em' }}>
            My Grievance Dockets
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Logged in as <strong>{user?.name}</strong>. Submit formal petitions, track departmental audit chains, and chat with assigned officers.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="btn btn-primary"
          style={{ padding: '0.7rem 1.35rem', fontSize: '0.9rem' }}
        >
          <Plus size={16} /> Lodge New Grievance
        </button>
      </div>

      {/* Ledger Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div className="stat-ledger">
          <div className="stat-ledger-stripe" style={{ background: 'var(--navy)' }} />
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Total Dockets Lodged
          </span>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)', marginTop: '0.35rem' }}>
            {grievances.length}
          </h3>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-subtle)' }}>All-time submitted tickets</span>
        </div>

        <div className="stat-ledger">
          <div className="stat-ledger-stripe" style={{ background: 'var(--gold)' }} />
          <span style={{ fontSize: '0.74rem', color: 'var(--gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Active & In Progress
          </span>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--gold)', fontFamily: 'var(--font-display)', marginTop: '0.35rem' }}>
            {grievances.filter((g) => ['In Progress', 'Assigned', 'Under Review'].includes(g.status)).length}
          </h3>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-subtle)' }}>Currently with department officers</span>
        </div>

        <div className="stat-ledger">
          <div className="stat-ledger-stripe" style={{ background: 'var(--success)' }} />
          <span style={{ fontSize: '0.74rem', color: 'var(--success)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Resolved & Closed
          </span>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--success)', fontFamily: 'var(--font-display)', marginTop: '0.35rem' }}>
            {grievances.filter((g) => g.status === 'Resolved').length}
          </h3>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-subtle)' }}>Satisfactorily remediated</span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="filter-toolbar">
        <div style={{ position: 'relative', flex: '1 1 260px' }}>
          <input
            type="text"
            placeholder="Search your dockets by title, category, tracking code..."
            className="form-control"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '2.2rem', fontSize: '0.85rem' }}
          />
          <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
        </div>

        <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto', flexWrap: 'wrap' }}>
          {['ALL', 'SUBMITTED', 'ASSIGNED', 'IN PROGRESS', 'UNDER REVIEW', 'RESOLVED'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`filter-pill-btn ${filterStatus === status ? 'active' : ''}`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Grievances List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>Retrieving official registry records...</div>
      ) : filteredGrievances.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
          <MessageSquare size={36} color="var(--navy)" style={{ opacity: 0.35, margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy)', fontFamily: 'var(--font-display)' }}>
            No Dockets Found
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            {searchQuery
              ? `No complaints matching search query "${searchQuery}".`
              : "No grievances recorded under this registry filter."}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.35rem' }}>
          {filteredGrievances.map((g, idx) => (
            <div key={g._id} className="card-stagger-enter" style={{ animationDelay: `${Math.min(idx * 50, 400)}ms` }}>
              <GrievanceCard grievance={g} />
            </div>
          ))}
        </div>
      )}

      {/* Submission Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', background: 'var(--surface-alt)' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)' }}>
                  Lodge Formal Campus Grievance
                </h2>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  Assigned immediately to the designated departmental officer
                </span>
              </div>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            {submittedSuccess ? (
              <div className="bouncy-success-card" style={{ position: 'relative', overflow: 'hidden' }}>
                <div className="confetti-wrapper">
                  {[
                    { color: '#3b82f6', tx: '-80px', ty: '-90px', rot: '120deg', delay: '0ms' },
                    { color: '#f59e0b', tx: '70px', ty: '-100px', rot: '-140deg', delay: '40ms' },
                    { color: '#10b981', tx: '-110px', ty: '-40px', rot: '220deg', delay: '80ms' },
                    { color: '#ec4899', tx: '95px', ty: '-50px', rot: '90deg', delay: '30ms' },
                    { color: '#8b5cf6', tx: '-40px', ty: '-120px', rot: '-75deg', delay: '100ms' },
                    { color: '#ef4444', tx: '50px', ty: '-110px', rot: '160deg', delay: '60ms' },
                    { color: '#06b6d4', tx: '-130px', ty: '10px', rot: '45deg', delay: '120ms' },
                    { color: '#f97316', tx: '120px', ty: '15px', rot: '-90deg', delay: '90ms' },
                    { color: '#84cc16', tx: '-60px', ty: '40px', rot: '180deg', delay: '140ms' },
                    { color: '#a855f7', tx: '65px', ty: '45px', rot: '-130deg', delay: '110ms' },
                  ].map((p, i) => (
                    <div
                      key={i}
                      className="confetti-particle"
                      style={{
                        background: p.color,
                        '--tx': p.tx,
                        '--ty': p.ty,
                        '--rot': p.rot,
                        animationDelay: p.delay,
                      }}
                    />
                  ))}
                </div>
                <div className="bouncy-icon-burst">🚀</div>
                <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)', marginTop: '0.75rem' }}>
                  Docket Dispatched!
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.35rem', maxWidth: '380px', marginInline: 'auto' }}>
                  Your grievance was auto-assigned & encrypted into the departmental oversight ledger.
                </p>
                <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <span className="sparkle-pill">✨ Instant Officer Alert</span>
                  <span className="sparkle-pill">⚡️ Live Socket Tracking</span>
                  <span className="sparkle-pill">🔒 SLA Activated</span>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateGrievance} style={{ padding: '1.5rem' }}>
                {formError && (
                  <div style={{ background: '#fef2f2', border: '1px solid #fee2e2', color: '#b91c1c', padding: '0.75rem', borderRadius: 'var(--radius-xs)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                    {formError}
                  </div>
                )}

              <div className="form-group">
                <label className="form-label">Docket Subject / Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Electric hazard near lab or water leakage in hostel"
                  className="form-control"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Target Department</label>
                  <select
                    className="form-control"
                    value={formData.departmentId}
                    onChange={(e) => handleDeptChange(e.target.value)}
                  >
                    {departments.map((dept) => (
                      <option key={dept._id} value={dept._id}>
                        {dept.name} ({dept.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-control"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {currentDept?.categories?.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Priority Level</label>
                <select
                  className="form-control"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                >
                  <option value="Low">Low — General inquiry (72h SLA)</option>
                  <option value="Medium">Medium — Standard resolution (48h SLA)</option>
                  <option value="High">High — Daily schedule impairment (24h SLA)</option>
                  <option value="Urgent">Urgent — Immediate hazard or safety risk (12h SLA)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Detailed Incident Account</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Detail the incident, exact building/room number, and timing..."
                  className="form-control"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Document / Photo Evidence (Optional)</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  className="form-control"
                  style={{ padding: '0.45rem' }}
                  onChange={(e) => setSelectedFile(e.target.files[0] || null)}
                />
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                  Supported formats: JPEG, PNG, WEBP, PDF (Max 5MB)
                </span>
              </div>

              <div className="form-group">
                <div
                  className={`whistleblower-card-toggle ${formData.isAnonymous ? 'active' : ''}`}
                  onClick={() => setFormData((prev) => ({ ...prev, isAnonymous: !prev.isAnonymous }))}
                >
                  <div className={`toggle-switch-pill ${formData.isAnonymous ? 'active' : ''}`}>
                    <div className="toggle-switch-dot" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 700, color: formData.isAnonymous ? 'var(--navy)' : 'var(--text)' }}>
                      <span>{formData.isAnonymous ? '🛡️ Whistleblower Shield Active' : '🔒 Whistleblower Confidentiality'}</span>
                    </div>
                    <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {formData.isAnonymous
                        ? 'Your identity is cryptographically masked from department officers and public listings.'
                        : 'Click to enable anonymous filing with full identity protection.'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ background: 'var(--navy-subtle)', border: '1px solid rgba(13, 32, 64, 0.15)', borderRadius: 'var(--radius-xs)', padding: '0.85rem', marginBottom: '1.25rem', fontSize: '0.8rem', color: 'var(--navy)' }}>
                🏛️ <strong>Auto-Routing Registry:</strong> Upon registration, this petition is assigned to the active officer in <strong>{currentDept?.name}</strong> with the lowest pending docket count.
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? 'Registering Docket...' : 'Lodge Grievance'}
                </button>
              </div>
            </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
