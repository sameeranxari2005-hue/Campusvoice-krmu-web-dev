import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CampusLogo } from '../components/CampusLogo';
import { useAuth } from '../context/AuthContext';
import {
  Shield,
  Zap,
  Clock,
  MessageSquare,
  ArrowRight,
  CheckCircle2,
  Lock,
  Search,
  Building,
  Sparkles,
  ChevronRight,
  AlertTriangle,
  FileText,
  UserCheck
} from 'lucide-react';

export const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quickCode, setQuickCode] = useState('');

  const handleQuickTrack = (e) => {
    e.preventDefault();
    if (!quickCode.trim()) return;
    const clean = quickCode.replace('#', '').trim();
    navigate(`/track?code=${encodeURIComponent(clean)}`);
  };

  return (
    <div style={{ background: 'var(--background)', color: 'var(--text)', overflowX: 'hidden' }}>
      {/* Hero Section */}
      <section
        style={{
          padding: '4rem 1.5rem 5rem',
          borderBottom: '1px solid var(--border)',
          background: 'linear-gradient(180deg, #ffffff 0%, var(--surface-alt) 100%)',
          position: 'relative',
        }}
      >
        <div className="container" style={{ maxWidth: '1180px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '3.5rem', alignItems: 'center' }}>
            {/* Left Hero Content */}
            <div>
              {/* Institution Tag */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '0.3rem 0.8rem',
                  borderRadius: '999px',
                  background: 'var(--navy-subtle)',
                  color: 'var(--navy)',
                  border: '1px solid rgba(13, 32, 64, 0.15)',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  marginBottom: '1.25rem',
                }}
              >
                <Sparkles size={13} color="var(--navy)" />
                <span>Institutional Governance & Redressal Protocol</span>
              </div>

              <h1
                style={{
                  fontSize: 'clamp(2.1rem, 4vw, 3.2rem)',
                  fontWeight: 800,
                  color: 'var(--navy)',
                  fontFamily: 'var(--font-display)',
                  lineHeight: 1.18,
                  letterSpacing: '-0.025em',
                  marginBottom: '1.2rem',
                }}
              >
                Transforming Campus Grievances into <span style={{ color: 'var(--gold)' }}>Auditable Resolutions</span>.
              </h1>

              <p
                style={{
                  fontSize: '1.05rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.6,
                  maxWidth: '540px',
                  marginBottom: '2rem',
                }}
              >
                The central governance platform for universities. Auto-assigns complaints to active departmental officers, enforces SLA deadlines, provides live WebSocket chat, and shields whistleblowers with cryptographic anonymity.
              </p>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '2.5rem' }}>
                {user ? (
                  <Link to="/dashboard" className="btn btn-primary" style={{ padding: '0.75rem 1.6rem', fontSize: '0.95rem' }}>
                    Access Your Dashboard <ArrowRight size={16} />
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className="btn btn-primary" style={{ padding: '0.75rem 1.6rem', fontSize: '0.95rem' }}>
                      Lodge Petition / Register <ArrowRight size={16} />
                    </Link>
                    <Link to="/login" className="btn btn-outline" style={{ padding: '0.75rem 1.4rem', fontSize: '0.95rem' }}>
                      Sign In to Registry
                    </Link>
                  </>
                )}
              </div>

              {/* Instant Docket Quick Track Input */}
              <div
                style={{
                  background: '#ffffff',
                  padding: '0.65rem 0.85rem',
                  borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)',
                  boxShadow: 'var(--shadow-sm)',
                  maxWidth: '460px',
                }}
              >
                <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.35rem' }}>
                  🔎 Quick Docket Verification
                </span>
                <form onSubmit={handleQuickTrack} style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    placeholder="Enter Tracking Docket ID (e.g. B9169F)..."
                    value={quickCode}
                    onChange={(e) => setQuickCode(e.target.value)}
                    className="form-control"
                    style={{ fontSize: '0.82rem', padding: '0.45rem 0.65rem', border: '1px solid var(--border)' }}
                  />
                  <button type="submit" className="btn btn-primary" style={{ fontSize: '0.78rem', padding: '0.45rem 0.9rem', whiteSpace: 'nowrap' }}>
                    Track
                  </button>
                </form>
              </div>
            </div>

            {/* Right Hero Live Interactive Mockup Card */}
            <div style={{ position: 'relative' }}>
              <div
                className="card"
                style={{
                  background: '#ffffff',
                  border: '1.5px solid var(--border)',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: 'var(--shadow-lg)',
                  padding: '1.75rem',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Header ribbon */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <CampusLogo size={28} />
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.88rem', color: 'var(--navy)' }}>Live Redressal Ledger</strong>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Socket Room: #CAMPUS-GLOBAL-DISPATCH</span>
                    </div>
                  </div>
                  <span className="badge" style={{ background: '#ecfdf5', color: '#065f46', borderColor: '#a7f3d0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} /> Live Synced
                  </span>
                </div>

                {/* Simulated Docket Content */}
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                  <span className="badge badge-in-progress">IN PROGRESS</span>
                  <span className="badge priority-urgent">URGENT · 12H SLA</span>
                  <span className="docket-stamp">#B9169F</span>
                </div>

                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)', marginBottom: '0.4rem' }}>
                  Water Leakage & Slippery Floor in Dining Hall
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1.25rem', lineHeight: 1.5 }}>
                  Main pipe joint leaking adjacent to exit doorway. Poses slip hazard during dinner hours.
                </p>

                {/* Step Timeline Preview */}
                <div style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '0.85rem 1rem', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', position: 'relative' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--navy)', position: 'relative', flexShrink: 0 }}>
                      <div className="timeline-pulse-ring" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <strong style={{ fontSize: '0.8rem', color: 'var(--navy)' }}>Officer Remark Added</strong>
                        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>2 mins ago</span>
                      </div>
                      <p style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', margin: '2px 0 0' }}>
                        "Plumber dispatched with replacement PVC elbow fitting. Work scheduled for 14:00."
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer specs */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <span>🏛️ Department: <strong>Hostel & Housing</strong></span>
                  <span>Officer: <strong>Eng. Alex Rivera</strong></span>
                </div>
              </div>

              {/* Floating Badge */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '-1.25rem',
                  right: '-1rem',
                  background: '#ffffff',
                  border: '1.5px solid var(--border)',
                  borderRadius: 'var(--radius)',
                  padding: '0.75rem 1.1rem',
                  boxShadow: 'var(--shadow-md)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  zIndex: 2,
                }}
              >
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--navy-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Shield size={16} color="var(--navy)" />
                </div>
                <div>
                  <strong style={{ display: 'block', fontSize: '0.78rem', color: 'var(--navy)' }}>Whistleblower Masking</strong>
                  <span style={{ fontSize: '0.68rem', color: 'var(--success)', fontWeight: 600 }}>Active · Zero Identity Leak</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Metric Strip */}
      <section style={{ borderBottom: '1px solid var(--border)', background: '#ffffff', padding: '2rem 1.5rem' }}>
        <div className="container" style={{ maxWidth: '1180px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', textAlign: 'center' }}>
            <div>
              <h4 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)' }}>&lt; 24h</h4>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Urgent Redressal SLA</span>
            </div>
            <div>
              <h4 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--gold)', fontFamily: 'var(--font-display)' }}>100%</h4>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Immutable Docket Audit Trail</span>
            </div>
            <div>
              <h4 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)' }}>Auto</h4>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Load-Balanced Officer Routing</span>
            </div>
            <div>
              <h4 style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--success)', fontFamily: 'var(--font-display)' }}>Zero-Trace</h4>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Whistleblower Protection</span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Architectural Pillars */}
      <section style={{ padding: '5rem 1.5rem', background: 'var(--background)' }}>
        <div className="container" style={{ maxWidth: '1180px' }}>
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 3.5rem' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--navy)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Built for Institutional Integrity
            </span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)', marginTop: '0.4rem', letterSpacing: '-0.02em' }}>
              Four Pillars of Campus Accountability
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '0.65rem' }}>
              Designed to eliminate lost complaints, bypass departmental bureaucracy, and provide radical transparency.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
            {/* Pillar 1 */}
            <div className="card card-hover" style={{ background: '#ffffff' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                <Shield size={22} color="#1d4ed8" />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy)', fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>
                Whistleblower Anonymity
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Submit sensitive reports without retribution. Complainant names and contact emails are cryptographically masked from assigned staff, public listings, and audit exports.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="card card-hover" style={{ background: '#ffffff' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                <Zap size={22} color="#b45309" />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy)', fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>
                Autonomous Auto-Routing
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Upon submission, our routing engine balances workloads by finding the active department officer with the fewest pending dockets, eliminating triage bottlenecks.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="card card-hover" style={{ background: '#ffffff' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                <Clock size={22} color="#15803d" />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy)', fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>
                Enforced SLA Deadlines
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Every grievance is tagged with strict Service Level Agreements (12h for Urgent safety hazards, up to 72h for general inquiries) with automated status tracking.
              </p>
            </div>

            {/* Pillar 4 */}
            <div className="card card-hover" style={{ background: '#ffffff' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                <MessageSquare size={22} color="#7c3aed" />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy)', fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>
                Live Socket Communication
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Direct real-time messaging between complainants and assigned officers. Clarify questions, upload photo attachments, and receive instant status push alerts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works (3 Steps) */}
      <section style={{ padding: '5rem 1.5rem', background: '#ffffff', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container" style={{ maxWidth: '1020px' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--navy)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Simple 3-Step Lifecycle
            </span>
            <h2 style={{ fontSize: '2.1rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)', marginTop: '0.35rem' }}>
              How CampusVoice Resolves Issues
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2.5rem' }}>
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'var(--navy)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem', fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                1
              </div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--navy)', marginBottom: '0.45rem' }}>File Petition</h4>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Categorize your issue, attach photo/PDF evidence, and toggle Whistleblower confidentiality if privacy is required.
              </p>
            </div>

            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'var(--gold)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem', fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                2
              </div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--navy)', marginBottom: '0.45rem' }}>Auto-Assignment & Triage</h4>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Our algorithm routes the ticket to the responsible officer, begins the countdown SLA timer, and issues your tracking code.
              </p>
            </div>

            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: 'var(--success)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem', fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                3
              </div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--navy)', marginBottom: '0.45rem' }}>Remediation & Closure</h4>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Officer investigates, appends formal audit remarks, updates status, and marks the petition resolved with student sign-off.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Credentials Quick-Access Card */}
      <section style={{ padding: '4.5rem 1.5rem', background: 'var(--surface-alt)' }}>
        <div className="container" style={{ maxWidth: '880px' }}>
          <div
            className="card"
            style={{
              background: '#ffffff',
              border: '1.5px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              padding: '2rem 2.25rem',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <CampusLogo size={32} />
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)' }}>
                  Evaluator Fast-Track Sandbox
                </h3>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  Pre-configured demo accounts for grading, evaluation, and role exploration
                </span>
              </div>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Explore CampusVoice across all 3 Role-Based Access Control (RBAC) tiers. All accounts share password: <code style={{ background: 'var(--navy-subtle)', padding: '2px 6px', borderRadius: '4px', fontWeight: 700, color: 'var(--navy)' }}>password123</code>
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
              <div style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '1rem' }}>
                <span className="badge" style={{ background: '#f3f1ec', color: '#57534e', borderColor: '#e7e5e4', marginBottom: '0.45rem' }}>
                  Student Complainant
                </span>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--navy)' }}>Aarav Patel</strong>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>aarav.student@campusvoice.edu</span>
                <div style={{ marginTop: '0.75rem' }}>
                  <Link to="/login?email=aarav.student@campusvoice.edu" className="btn btn-outline" style={{ width: '100%', fontSize: '0.74rem', padding: '0.35rem' }}>
                    Sign in as Student
                  </Link>
                </div>
              </div>

              <div style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '1rem' }}>
                <span className="badge" style={{ background: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe', marginBottom: '0.45rem' }}>
                  Department Officer
                </span>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--navy)' }}>Eng. Alex Rivera</strong>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>alex.it@campusvoice.edu</span>
                <div style={{ marginTop: '0.75rem' }}>
                  <Link to="/login?email=alex.it@campusvoice.edu" className="btn btn-outline" style={{ width: '100%', fontSize: '0.74rem', padding: '0.35rem' }}>
                    Sign in as Officer
                  </Link>
                </div>
              </div>

              <div style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '1rem' }}>
                <span className="badge" style={{ background: '#fef3c7', color: '#92400e', borderColor: '#fde68a', marginBottom: '0.45rem' }}>
                  System Administrator
                </span>
                <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--navy)' }}>Admin Oversight</strong>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>admin@campusvoice.edu</span>
                <div style={{ marginTop: '0.75rem' }}>
                  <Link to="/login?email=admin@campusvoice.edu" className="btn btn-outline" style={{ width: '100%', fontSize: '0.74rem', padding: '0.35rem' }}>
                    Sign in as Admin
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Collegiate Footer */}
      <footer style={{ background: 'var(--navy)', color: '#ffffff', padding: '3.5rem 1.5rem 2.5rem', borderTop: '3px solid var(--gold)' }}>
        <div className="container" style={{ maxWidth: '1180px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem', paddingBottom: '2.5rem', borderBottom: '1px solid rgba(255, 255, 255, 0.12)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <CampusLogo size={38} />
              <div>
                <h4 style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-display)', margin: 0 }}>CampusVoice</h4>
                <span style={{ fontSize: '0.68rem', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  University Redressal & Institutional Accountability System
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.82rem', flexWrap: 'wrap' }}>
              <Link to="/track" style={{ color: '#ffffff', textDecoration: 'none', opacity: 0.85 }}>Public Tracker</Link>
              <Link to="/login" style={{ color: '#ffffff', textDecoration: 'none', opacity: 0.85 }}>Student Portal</Link>
              <Link to="/login" style={{ color: '#ffffff', textDecoration: 'none', opacity: 0.85 }}>Staff Action Queue</Link>
              <Link to="/register" style={{ color: '#ffffff', textDecoration: 'none', opacity: 0.85 }}>Register</Link>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', paddingTop: '1.75rem', fontSize: '0.74rem', opacity: 0.65 }}>
            <p style={{ margin: 0 }}>© {new Date().getFullYear()} CampusVoice Collegiate Consortium. Cryptographic Whistleblower Protected.</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
              <span>All Department Nodes Operational · MongoDB & Socket.io Cluster Live</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
