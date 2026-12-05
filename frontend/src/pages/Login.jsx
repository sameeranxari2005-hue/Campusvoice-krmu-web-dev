import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CampusLogo } from '../components/CampusLogo';
import { Lock, Mail, ArrowRight } from 'lucide-react';

export const Login = () => {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const qEmail = searchParams.get('email');
    if (qEmail) {
      setEmail(qEmail);
      setPassword('password123');
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickLogin = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div style={{ maxWidth: '460px', margin: '4rem auto', padding: '0 1.25rem' }}>
      <div className="card" style={{ padding: '2.5rem', boxShadow: 'var(--shadow-md)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <CampusLogo size={52} />
          </div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
            Sign in to CampusVoice
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
            Official Collegiate Grievance & Redressal Registry
          </p>
        </div>

        {error && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fee2e2',
              color: '#b91c1c',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-xs)',
              fontSize: '0.85rem',
              marginBottom: '1.25rem',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Campus Email Address</label>
            <input
              type="email"
              required
              className="form-control"
              placeholder="name@campusvoice.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              required
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem', fontSize: '0.92rem' }}
          >
            {submitting ? 'Authenticating...' : 'Sign In to Portal'} <ArrowRight size={16} />
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Don't have an institutional account?{' '}
          <Link to="/register" style={{ color: 'var(--navy)', fontWeight: 700, textDecoration: 'none' }}>
            Register here
          </Link>
        </div>

        {/* Demo Fast Login Selector */}
        <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px dashed var(--border)' }}>
          <span
            style={{
              display: 'block',
              fontSize: '0.72rem',
              fontWeight: 700,
              color: 'var(--gold)',
              textTransform: 'uppercase',
              marginBottom: '0.85rem',
              textAlign: 'center',
              letterSpacing: '0.06em',
            }}
          >
            One-Click Fast Demo Roles
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => handleQuickLogin('aarav.student@campusvoice.edu', 'password123')}
              className="btn btn-outline"
              style={{ fontSize: '0.78rem', padding: '0.45rem' }}
            >
              🎓 Student
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('marcus.staff@campusvoice.edu', 'password123')}
              className="btn btn-outline"
              style={{ fontSize: '0.78rem', padding: '0.45rem' }}
            >
              👨‍🏫 Staff
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('alex.it@campusvoice.edu', 'password123')}
              className="btn btn-outline"
              style={{ fontSize: '0.78rem', padding: '0.45rem' }}
            >
              🛠️ IT Officer
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('admin@campusvoice.edu', 'password123')}
              className="btn btn-outline"
              style={{ fontSize: '0.78rem', padding: '0.45rem' }}
            >
              🛡️ Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
