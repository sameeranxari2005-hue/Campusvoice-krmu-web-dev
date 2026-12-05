import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { CampusLogo } from './CampusLogo';
import { Bell, LogOut, CheckCheck, Building, BarChart3, Search } from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markNotificationRead, markAllRead } = useSocket();
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return <span className="badge" style={{ background: '#fef3c7', color: '#92400e', borderColor: '#fde68a' }}>Administrator</span>;
      case 'officer':
        return <span className="badge" style={{ background: '#eff6ff', color: '#1d4ed8', borderColor: '#bfdbfe' }}>Department Officer</span>;
      default:
        return <span className="badge" style={{ background: '#f3f1ec', color: '#57534e', borderColor: '#e7e5e4' }}>Student / Staff</span>;
    }
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/' || location.pathname === '/landing';
    if (path === '/dashboard') return location.pathname === '/dashboard' || location.pathname.startsWith('/grievance');
    return location.pathname === path;
  };

  return (
    <nav style={{ background: '#ffffff', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 40, boxShadow: '0 1px 3px rgba(13, 32, 64, 0.03)' }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '68px' }}>
        {/* Brand & Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2.25rem' }}>
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <CampusLogo size={36} />
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy)', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
                  CampusVoice
                </span>
              </div>
              <span style={{ display: 'block', fontSize: '0.64rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
                Collegiate Redressal Registry
              </span>
            </div>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Link
              to="/"
              style={{
                padding: '0.45rem 0.8rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                fontWeight: 600,
                textDecoration: 'none',
                color: isActive('/') ? 'var(--navy)' : 'var(--text-secondary)',
                background: isActive('/') ? 'var(--navy-subtle)' : 'transparent',
                border: isActive('/') ? '1px solid rgba(13, 32, 64, 0.1)' : '1px solid transparent',
              }}
            >
              Home
            </Link>

            {user && (
              <Link
                to="/dashboard"
                style={{
                  padding: '0.45rem 0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  color: isActive('/dashboard') ? 'var(--navy)' : 'var(--text-secondary)',
                  background: isActive('/dashboard') ? 'var(--navy-subtle)' : 'transparent',
                  border: isActive('/dashboard') ? '1px solid rgba(13, 32, 64, 0.1)' : '1px solid transparent',
                }}
              >
                Dashboard
              </Link>
            )}

            {(user?.role === 'admin' || user?.role === 'officer') && (
              <Link
                to="/reports"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.45rem 0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  color: isActive('/reports') ? 'var(--navy)' : 'var(--text-secondary)',
                  background: isActive('/reports') ? 'var(--navy-subtle)' : 'transparent',
                  border: isActive('/reports') ? '1px solid rgba(13, 32, 64, 0.1)' : '1px solid transparent',
                }}
              >
                <BarChart3 size={15} /> Reports & Analytics
              </Link>
            )}

            {user?.role === 'admin' && (
              <Link
                to="/admin/departments"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.45rem 0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  color: isActive('/admin/departments') ? 'var(--navy)' : 'var(--text-secondary)',
                  background: isActive('/admin/departments') ? 'var(--navy-subtle)' : 'transparent',
                  border: isActive('/admin/departments') ? '1px solid rgba(13, 32, 64, 0.1)' : '1px solid transparent',
                }}
              >
                <Building size={15} /> Departments
              </Link>
            )}

            <Link
              to="/track"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.45rem 0.8rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                fontWeight: 600,
                textDecoration: 'none',
                color: isActive('/track') ? 'var(--navy)' : 'var(--text-secondary)',
                background: isActive('/track') ? 'var(--navy-subtle)' : 'transparent',
                border: isActive('/track') ? '1px solid rgba(13, 32, 64, 0.1)' : '1px solid transparent',
              }}
            >
              <Search size={14} /> Public Docket Tracker
            </Link>
          </div>
        </div>

        {/* Right User Actions */}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {getRoleBadge(user.role)}

            {/* Notifications with Bouncy Bell & Popover */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`btn btn-outline bell-wiggle ${unreadCount > 0 ? 'has-unread' : ''}`}
                style={{ position: 'relative', padding: '0.5rem', borderRadius: '50%' }}
                aria-label="Notifications"
              >
                <Bell size={17} />
                {unreadCount > 0 && (
                  <span
                    className="badge-bounce"
                    style={{
                      position: 'absolute',
                      top: '-3px',
                      right: '-3px',
                      background: 'var(--danger)',
                      color: '#ffffff',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 0 0 2px #fff',
                    }}
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="dropdown-popover">
                  <div
                    style={{
                      padding: '0.75rem 1rem',
                      borderBottom: '1px solid var(--border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: 'var(--surface-alt)',
                    }}
                  >
                    <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--navy)', fontFamily: 'var(--font-display)' }}>
                      Notification Registry
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--gold)',
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        <CheckCheck size={14} /> Mark all read
                      </button>
                    )}
                  </div>

                  <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        No notifications recorded.
                      </div>
                    ) : (
                      notifications.slice(0, 15).map((n) => (
                        <div
                          key={n._id}
                          onClick={() => {
                            if (!n.read) markNotificationRead(n._id);
                            if (n.grievance?._id || n.grievance) {
                              setShowNotifications(false);
                              navigate(`/grievance/${n.grievance._id || n.grievance}`);
                            }
                          }}
                          style={{
                            padding: '0.85rem 1rem',
                            borderBottom: '1px solid var(--border)',
                            background: n.read ? '#ffffff' : 'var(--navy-subtle)',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                            <strong style={{ fontSize: '0.82rem', color: n.read ? 'var(--text)' : 'var(--navy)' }}>
                              {n.title}
                            </strong>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-subtle)' }}>
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0 }}>
                            {n.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '0.5rem', borderLeft: '1px solid var(--border)' }}>
              <div style={{ textAlign: 'right' }}>
                <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--navy)' }}>
                  {user.name}
                </span>
                <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>{user.email}</span>
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-outline"
                style={{ padding: '0.45rem', borderRadius: 'var(--radius-xs)' }}
                title="Sign out of registry"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '0.65rem' }}>
            <Link to="/login" className="btn btn-outline">Sign In</Link>
            <Link to="/register" className="btn btn-primary">Register</Link>
          </div>
        )}
      </div>
    </nav>
  );
};
