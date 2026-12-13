import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/my-portal';

  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // If already authenticated, redirect via useEffect
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const fillDemo = (userEmail: string, userPass: string) => {
    setEmail(userEmail);
    setPassword(userPass);
    setMode('login');
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await login(email, password);
        if (res.success) {
          navigate(from, { replace: true });
        } else {
          setErrorMsg(res.error || 'Invalid credentials.');
        }
      } else {
        const res = await register(name, email, phone, password);
        if (res.success) {
          navigate(from, { replace: true });
        } else {
          setErrorMsg(res.error || 'Registration failed.');
        }
      }
    } catch (err: any) {
      setErrorMsg('An unexpected authentication error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main style={{ background: 'var(--paper-dim)', minHeight: '85vh', padding: '60px 0 90px' }}>
      <div className="wrap">
        <div style={{ maxWidth: '520px', margin: '0 auto' }}>
          
          {/* LOGO & HEADING */}
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <span className="eyebrow" style={{ color: 'var(--gold)', justifyContent: 'center' }}>
              Abraham Healthcare Portal
            </span>
            <h1 style={{ fontSize: '32px', color: 'var(--navy-900)', marginTop: '8px' }}>
              {mode === 'login' ? 'Account Sign In' : 'Create Patient Account'}
            </h1>
            <p style={{ color: 'var(--ink-soft)', fontSize: '14.5px', marginTop: '6px' }}>
              View your booked appointments, chamber serials, and diagnostic lab reports.
            </p>
          </div>

          {/* 1-CLICK DEMO AUTOFILL BAR */}
          <div style={{ background: 'rgba(242, 203, 5, 0.12)', border: '1px solid rgba(242, 203, 5, 0.3)', borderRadius: '16px', padding: '16px', marginBottom: '24px', textAlign: 'center' }}>
            <span style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: 'var(--gold-deep)', letterSpacing: '0.06em', marginBottom: '10px' }}>
              DEMO PATIENT ACCOUNT
            </span>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => fillDemo('patient@abraham.com', 'patient123')}
                style={{ background: 'var(--navy-900)', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '20px', fontSize: '12.5px', cursor: 'pointer', fontWeight: 600 }}
              >
                Patient Demo: patient@abraham.com
              </button>
            </div>
          </div>

          {/* CARD FORM CONTAINER */}
          <div style={{ background: '#ffffff', borderRadius: '24px', padding: '36px', boxShadow: 'var(--shadow)', border: '1.5px solid var(--line)' }}>
            
            {/* MODE TOGGLE TABS */}
            <div style={{ display: 'flex', borderBottom: '1px solid var(--line)', marginBottom: '28px' }}>
              <button
                type="button"
                onClick={() => { setMode('login'); setErrorMsg(null); }}
                style={{ flex: 1, padding: '12px 0', background: 'none', border: 'none', borderBottom: mode === 'login' ? '2.5px solid var(--gold)' : 'none', fontWeight: 700, fontSize: '15px', color: mode === 'login' ? 'var(--navy-900)' : 'var(--ink-soft)', cursor: 'pointer' }}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setErrorMsg(null); }}
                style={{ flex: 1, padding: '12px 0', background: 'none', border: 'none', borderBottom: mode === 'register' ? '2.5px solid var(--gold)' : 'none', fontWeight: 700, fontSize: '15px', color: mode === 'register' ? 'var(--navy-900)' : 'var(--ink-soft)', cursor: 'pointer' }}
              >
                Register
              </button>
            </div>

            {errorMsg && (
              <div style={{ background: 'rgba(220, 53, 69, 0.1)', border: '1px solid #dc3545', color: '#dc3545', padding: '12px 16px', borderRadius: '12px', fontSize: '13.5px', marginBottom: '20px' }}>
                ⚠️ {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {mode === 'register' && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '6px' }}>Full Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Tanvir Rahman"
                    required
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px' }}
                  />
                </div>
              )}

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '6px' }}>Email Address *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px' }}
                />
              </div>

              {mode === 'register' && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '6px' }}>Mobile Phone Number *</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XX-XXXXXX"
                    required
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px' }}
                  />
                </div>
              )}

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '6px' }}>Password *</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px' }}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary"
                style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '15px' }}
              >
                {submitting ? 'Authenticating...' : mode === 'login' ? 'Sign In to Portal' : 'Register Account'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
};
