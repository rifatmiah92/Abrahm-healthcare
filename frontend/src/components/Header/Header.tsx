import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import logoImg from '../../../image/logo1.png';

export const Header: React.FC = () => {
  const location = useLocation();
  const pathname = location.pathname;
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      {/* TOP EMERGENCY ANNOUNCEMENT BAR */}
      <div className="top-nav-bar">
        <div className="wrap" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <span>📞 Emergency 24/7 Hotline: <b style={{ color: 'var(--gold)' }}>999</b></span>
            <span className="hide-mobile">📍 Gulshan-2, Dhaka 1212</span>
            <span className="hide-mobile">⏰ OPD Consultation: Daily 8:00 AM - 10:00 PM</span>
          </div>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <a href="tel:+880999123456" style={{ color: 'var(--gold)', fontWeight: 600 }}>Helpdesk: +880 999 123 456</a>
            <span style={{ opacity: 0.4 }}>|</span>
            <Link to="/reports" style={{ color: '#fff', textDecoration: 'underline' }}>Patient Lab Reports</Link>
          </div>
        </div>
      </div>

      {/* GLASSMorphic HEADER */}
      <header className="site-header">
        <div className="wrap">
          <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', position: 'relative' }}>
            
            {/* BRAND LOGO */}
            <Link to="/" className="logo-link" onClick={closeMobile}>
              <img className="logo-img" src={logoImg} alt="Abraham Healthcare Logo" />
            </Link>

            {/* DESKTOP NAV LINKS */}
            <div className="nav-links">
              <Link to="/" className={pathname === '/' ? 'active' : ''}>
                Home
              </Link>
              <Link to="/about" className={pathname === '/about' ? 'active' : ''}>
                About
              </Link>
              <Link to="/services" className={pathname === '/services' ? 'active' : ''}>
                Services
              </Link>
              <Link to="/departments" className={pathname === '/departments' ? 'active' : ''}>
                Departments
              </Link>
              <Link to="/doctors" className={pathname === '/doctors' ? 'active' : ''}>
                Doctors
              </Link>
              <Link to="/reports" className={pathname === '/reports' ? 'active' : ''}>
                Reports
              </Link>
              <Link to="/contact" className={pathname === '/contact' ? 'active' : ''}>
                Contact
              </Link>
              {isAuthenticated && (
                <Link to="/my-portal" className={pathname === '/my-portal' ? 'active' : ''} style={{ color: 'var(--gold)', fontWeight: 700 }}>
                  My Portal
                </Link>
              )}
            </div>

            {/* HEADER RIGHT ACTIONS */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
              <Link to="/appointment" className="btn btn-primary btn-sm nav-cta-btn" style={{ whiteSpace: 'nowrap' }}>
                Book Appointment
              </Link>

              {/* AUTH USER PROFILE BADGE / LOGIN BUTTON */}
              {isAuthenticated ? (
                <div className="user-profile-badge">
                  <span className="user-avatar-circle">
                    {user?.name.charAt(0).toUpperCase()}
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#ffffff', lineHeight: '1.2' }}>
                      {user?.name.split(' ')[0]}
                    </span>
                    <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)', fontWeight: 600, textTransform: 'uppercase' }}>
                      PATIENT
                    </span>
                  </div>
                  <button
                    onClick={logout}
                    title="Sign Out"
                    className="logout-icon-btn"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <Link to="/login" className="btn btn-ghost btn-sm header-login-btn">
                  Sign In
                </Link>
              )}

              {/* MOBILE HAMBURGER BUTTON */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="mobile-menu-btn"
                aria-label="Toggle Navigation"
              >
                {mobileOpen ? '✕' : '☰'}
              </button>
            </div>
          </nav>

          {/* MOBILE NAVIGATION DRAWER */}
          {mobileOpen && (
            <div className="mobile-drawer-panel">
              <Link to="/" onClick={closeMobile}>Home</Link>
              <Link to="/about" onClick={closeMobile}>About Us</Link>
              <Link to="/services" onClick={closeMobile}>Services</Link>
              <Link to="/departments" onClick={closeMobile}>Departments</Link>
              <Link to="/doctors" onClick={closeMobile}>Doctors</Link>
              <Link to="/reports" onClick={closeMobile}>Reports Portal</Link>
              <Link to="/contact" onClick={closeMobile}>Contact Desk</Link>
              {isAuthenticated && (
                <Link to="/my-portal" onClick={closeMobile} style={{ color: 'var(--gold)', fontWeight: 700 }}>
                  My Patient Portal
                </Link>
              )}
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '12px', marginTop: '8px' }}>
                {isAuthenticated ? (
                  <button
                    onClick={() => { logout(); closeMobile(); }}
                    style={{ background: 'none', border: 'none', color: '#ff6b6b', fontWeight: 700, fontSize: '14px', cursor: 'pointer', padding: '6px 0' }}
                  >
                    🚪 Logout ({user?.name})
                  </button>
                ) : (
                  <Link to="/login" onClick={closeMobile} style={{ color: 'var(--gold)', fontWeight: 700 }}>
                    🔑 Sign In / Register
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
};

