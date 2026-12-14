import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/my-portal';
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);

  // Registration state
  const [regName, setRegName] = useState('');
  const [regAge, setRegAge] = useState('');
  const [regGender, setRegGender] = useState<'Male' | 'Female' | 'Other' | ''>('');
  const [regWeight, setRegWeight] = useState('');
  const [regBloodGroup, setRegBloodGroup] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const fillDemo = () => {
    setLoginEmail('patient@abraham.com');
    setLoginPassword('patient123');
    setMode('login');
    setErrorMsg(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!loginEmail.trim() || !loginPassword) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await login(loginEmail.trim(), loginPassword);
      if (res.success) {
        navigate(from, { replace: true });
      } else {
        setErrorMsg(res.error || 'Invalid credentials.');
      }
    } catch {
      setErrorMsg('An unexpected authentication error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!regName.trim()) return setErrorMsg('Please enter your full name.');
    if (!regAge || Number(regAge) < 0 || Number(regAge) > 120) return setErrorMsg('Please enter a valid age.');
    if (!regBloodGroup) return setErrorMsg('Please select your blood group.');
    if (!regGender) return setErrorMsg('Please select your gender.');
    if (!regWeight || Number(regWeight) <= 0 || Number(regWeight) > 300) return setErrorMsg('Please enter a valid weight (kg).');
    if (!/^01\d{9}$/.test(regPhone.trim())) return setErrorMsg('Enter an 11-digit mobile number starting with 01.');
    if (!regEmail.trim() || !regEmail.includes('@')) return setErrorMsg('Please enter a valid email address.');
    if (!regAddress.trim()) return setErrorMsg('Please enter your address.');
    if (regPassword.length < 6) return setErrorMsg('Password must be at least 6 characters.');
    if (regPassword !== regConfirmPassword) return setErrorMsg('Passwords do not match.');
    if (!agreedTerms) return setErrorMsg('Please agree to the terms of use and privacy policy.');

    setSubmitting(true);
    try {
      const res = await register(regName.trim(), regEmail.trim(), regPhone.trim(), regPassword);
      if (res.success) {
        const profileData = {
          name: regName.trim(),
          age: regAge.trim(),
          gender: regGender,
          weight: regWeight.trim(),
          bloodGroup: regBloodGroup,
          phone: regPhone.trim(),
          email: regEmail.trim().toLowerCase(),
          address: regAddress.trim()
        };
        try {
          if (res.user?.id) {
            localStorage.setItem(`ah_patient_profile_${res.user.id}`, JSON.stringify(profileData));
          }
          localStorage.setItem(`ah_patient_profile_email_${regEmail.trim().toLowerCase()}`, JSON.stringify(profileData));
        } catch {
          // ignore storage error
        }
        navigate(from, { replace: true });
      } else {
        setErrorMsg(res.error || 'Registration failed.');
      }
    } catch {
      setErrorMsg('An unexpected authentication error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="lp-root">
      <style>{`
        .lp-root { background: #F1F5FA; min-height: 88vh; padding-bottom: 64px; color: #0F172A; }
        .lp-band {
          height: 180px;
          background: linear-gradient(120deg, #061124 0%, #0B1B36 58%, #142C52 100%);
          position: relative;
          overflow: hidden;
          border-bottom: 3px solid #F2CB05;
        }
        .lp-band::before, .lp-band::after {
          content: "";
          position: absolute;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 50%;
          pointer-events: none;
        }
        .lp-band::before { width: 360px; height: 360px; right: 8%; top: -230px; }
        .lp-band::after { width: 190px; height: 190px; right: 24%; top: 68px; background: rgba(242, 203, 5, 0.05); }
        .lp-wrap { max-width: 860px; margin: -108px auto 0; padding: 0 20px; position: relative; z-index: 2; }
        .lp-card {
          background: #FFFFFF;
          border: 1px solid #DCE4EE;
          border-radius: 16px;
          box-shadow: 0 18px 46px rgba(11, 27, 54, 0.12);
          overflow: hidden;
        }
        .lp-tabs {
          display: flex;
          justify-content: center;
          background: #F7F9FC;
          border-bottom: 1px solid #E2E8F0;
        }
        .lp-tabs button {
          font: inherit;
          font-size: 15px;
          font-weight: 700;
          min-width: 180px;
          padding: 15px 24px;
          border: 0;
          background: transparent;
          color: #64748B;
          cursor: pointer;
          border-bottom: 3px solid transparent;
          transition: color 0.15s, background 0.15s;
        }
        .lp-tabs button:hover { color: #0B1B36; background: #EEF3F9; }
        .lp-tabs button.on { background: #FFFFFF; color: #0B1B36; border-bottom-color: #F2CB05; }
        .lp-body { max-width: 740px; margin: 0 auto; padding: 30px 28px 34px; }
        .lp-sec {
          font-size: 11.5px;
          font-weight: 800;
          letter-spacing: 0.09em;
          text-transform: uppercase;
          color: #0B1B36;
          background: #F4F7FB;
          border-bottom: 1px solid #E2E8F0;
          border-radius: 8px;
          padding: 8px 12px;
          margin: 22px 0 14px;
        }
        .lp-g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0 20px; }
        .lp-f { margin-bottom: 15px; }
        .lp-f label, .lp-f legend { display: block; font-size: 13.5px; font-weight: 700; color: #1E293B; margin-bottom: 6px; }
        .lp-req { color: #B91C1C; }
        .lp-inp {
          width: 100%;
          font: inherit;
          font-size: 14.5px;
          padding: 10px 12px;
          border: 1px solid #CBD5E1;
          border-radius: 10px;
          background: #FAFBFD;
          color: #0F172A;
        }
        .lp-inp:focus { outline: none; border-color: #0B1B36; background: #FFFFFF; box-shadow: 0 0 0 3px rgba(11, 27, 54, 0.1); }
        .lp-rd { display: flex; gap: 10px; flex-wrap: wrap; }
        .lp-rd label {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-weight: 600;
          font-size: 13.5px;
          padding: 8px 12px;
          border: 1px solid #CBD5E1;
          border-radius: 10px;
          background: #FAFBFD;
          cursor: pointer;
          margin: 0;
        }
        .lp-rd label:has(input:checked) { border-color: #0B1B36; background: #EEF4FB; color: #0B1B36; }
        .lp-tc {
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: 12px;
          padding: 14px 16px;
          margin: 18px 0 20px;
        }
        .lp-cb { display: flex; align-items: flex-start; gap: 10px; font-size: 13.5px; color: #334155; cursor: pointer; }
        .lp-cb input { width: 17px; height: 17px; margin-top: 2px; accent-color: #0B1B36; flex-shrink: 0; }
        @media (max-width: 640px) {
          .lp-g2 { grid-template-columns: 1fr; }
          .lp-body { padding: 24px 18px 28px; }
          .lp-tabs button { min-width: 0; flex: 1; padding: 13px 12px; font-size: 14px; }
        }
      `}</style>

      <div className="lp-band" aria-hidden="true" />

      <div className="lp-wrap">
        <section className="lp-card">
          <div className="lp-tabs" role="tablist" aria-label="Patient login and registration">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={mode === 'login' ? 'on' : ''}
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={mode === 'register' ? 'on' : ''}
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
              }}
            >
              Register
            </button>
          </div>

          {/* LOG IN PANEL */}
          {mode === 'login' && (
            <div className="lp-body">
              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <h1 style={{ fontSize: '26px', color: '#0B1B36', margin: '0 0 6px' }}>Patient Portal Login</h1>
                <p style={{ margin: 0, color: '#64748B', fontSize: '14.5px' }}>
                  Enter the email address and password you registered with to access your appointments, prescriptions, and lab reports.
                </p>
              </div>

              <div style={{ maxWidth: '480px', margin: '0 auto 18px', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '12.5px', color: '#475569' }}>
                  <strong style={{ color: '#0B1B36', display: 'block' }}>Demo Patient Account</strong>
                  patient@abraham.com · patient123
                </div>
                <button type="button" className="btn btn-dark btn-sm" onClick={fillDemo}>
                  1-Click Fill
                </button>
              </div>

              {errorMsg && (
                <div style={{ maxWidth: '480px', margin: '0 auto 16px', background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#B91C1C', padding: '10px 14px', borderRadius: '10px', fontSize: '13.5px', fontWeight: 600 }}>
                  {errorMsg}
                </div>
              )}

              {forgotNotice && (
                <div style={{ maxWidth: '480px', margin: '0 auto 16px', background: '#EFF6FF', border: '1px solid #BFDBFE', color: '#1E40AF', padding: '10px 14px', borderRadius: '10px', fontSize: '13px' }}>
                  To reset your password, please contact Abraham Healthcare Helpdesk or register a new demo account.
                </div>
              )}

              <form onSubmit={handleLoginSubmit} style={{ maxWidth: '480px', margin: '0 auto' }}>
                <div className="lp-f">
                  <label htmlFor="lEm">Email address <span className="lp-req">*</span></label>
                  <input
                    id="lEm"
                    className="lp-inp"
                    type="email"
                    autoComplete="username"
                    placeholder="name@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="lp-f">
                  <label htmlFor="lPw">Password <span className="lp-req">*</span></label>
                  <input
                    id="lPw"
                    className="lp-inp"
                    type={showLoginPw ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                </div>
                <div style={{ marginBottom: '18px' }}>
                  <label className="lp-cb">
                    <input type="checkbox" checked={showLoginPw} onChange={(e) => setShowLoginPw(e.target.checked)} />
                    <span>Show password</span>
                  </label>
                </div>

                <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%', padding: '13px', fontSize: '15.5px' }}>
                  {submitting ? 'Signing in...' : 'Log in'}
                </button>
              </form>

              <div style={{ textAlign: 'center', marginTop: '18px', fontSize: '14px', color: '#64748B', display: 'grid', gap: '8px' }}>
                <button type="button" onClick={() => setForgotNotice(!forgotNotice)} style={{ background: 'none', border: 0, color: '#0B1B36', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}>
                  Forgot your password?
                </button>
                <div>
                  Not registered yet?{' '}
                  <button type="button" onClick={() => { setMode('register'); setErrorMsg(null); }} style={{ background: 'none', border: 0, color: '#0B1B36', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}>
                    Register as a new patient
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* REGISTER PANEL */}
          {mode === 'register' && (
            <div className="lp-body">
              <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                <h1 style={{ fontSize: '26px', color: '#0B1B36', margin: '0 0 6px' }}>Patient Registration</h1>
                <p style={{ margin: 0, color: '#64748B', fontSize: '14.5px' }}>
                  Register to book appointments and view your prescriptions, lab reports, and bills online. Fields marked <span className="lp-req">*</span> are required.
                </p>
              </div>

              {errorMsg && (
                <div style={{ marginBottom: '16px', background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#B91C1C', padding: '10px 14px', borderRadius: '10px', fontSize: '13.5px', fontWeight: 600 }}>
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} noValidate>
                <h2 className="lp-sec">Personal details</h2>
                <div className="lp-f">
                  <label htmlFor="rName">Full name <span className="lp-req">*</span></label>
                  <input id="rName" className="lp-inp" type="text" autoComplete="name" placeholder="e.g. Rifat Miah" value={regName} onChange={(e) => setRegName(e.target.value)} required />
                </div>

                <div className="lp-g2">
                  <div className="lp-f">
                    <label htmlFor="rAge">Age (years) <span className="lp-req">*</span></label>
                    <input id="rAge" className="lp-inp" type="number" min={0} max={120} placeholder="e.g. 28" value={regAge} onChange={(e) => setRegAge(e.target.value)} required />
                  </div>
                  <div className="lp-f">
                    <label htmlFor="rBg">Blood group <span className="lp-req">*</span></label>
                    <select id="rBg" className="lp-inp" value={regBloodGroup} onChange={(e) => setRegBloodGroup(e.target.value)} required>
                      <option value="">Select</option>
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Not known'].map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="lp-g2" style={{ alignItems: 'start' }}>
                  <fieldset className="lp-f" style={{ border: 0, padding: 0 }}>
                    <legend>Gender <span className="lp-req">*</span></legend>
                    <div className="lp-rd">
                      {(['Male', 'Female', 'Other'] as const).map((g) => (
                        <label key={g}>
                          <input type="radio" name="regGender" value={g} checked={regGender === g} onChange={() => setRegGender(g)} />
                          {g}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <div className="lp-f">
                    <label htmlFor="rWeight">Weight (kg) <span className="lp-req">*</span></label>
                    <input id="rWeight" className="lp-inp" type="number" min={1} max={300} placeholder="e.g. 68" value={regWeight} onChange={(e) => setRegWeight(e.target.value)} required />
                  </div>
                </div>

                <h2 className="lp-sec">Contact details</h2>
                <div className="lp-g2">
                  <div className="lp-f">
                    <label htmlFor="rPh">Phone number <span className="lp-req">*</span></label>
                    <input id="rPh" className="lp-inp" type="tel" placeholder="01XXXXXXXXX" value={regPhone} onChange={(e) => setRegPhone(e.target.value)} required />
                  </div>
                  <div className="lp-f">
                    <label htmlFor="rEm">Email address <span className="lp-req">*</span></label>
                    <input id="rEm" className="lp-inp" type="email" autoComplete="email" placeholder="name@example.com" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} required />
                  </div>
                </div>

                <div className="lp-f">
                  <label htmlFor="rAd">Address <span className="lp-req">*</span></label>
                  <textarea id="rAd" className="lp-inp" rows={2} placeholder="House, road, area, city" value={regAddress} onChange={(e) => setRegAddress(e.target.value)} required />
                </div>

                <h2 className="lp-sec">Account password</h2>
                <div className="lp-g2">
                  <div className="lp-f">
                    <label htmlFor="rPw">Password <span className="lp-req">*</span></label>
                    <input id="rPw" className="lp-inp" type={showRegPw ? 'text' : 'password'} autoComplete="new-password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required />
                    <small style={{ color: '#64748B', fontSize: '12px', display: 'block', marginTop: '4px' }}>At least 6 characters.</small>
                  </div>
                  <div className="lp-f">
                    <label htmlFor="rPw2">Confirm password <span className="lp-req">*</span></label>
                    <input id="rPw2" className="lp-inp" type={showRegPw ? 'text' : 'password'} autoComplete="new-password" value={regConfirmPassword} onChange={(e) => setRegConfirmPassword(e.target.value)} required />
                  </div>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <label className="lp-cb">
                    <input type="checkbox" checked={showRegPw} onChange={(e) => setShowRegPw(e.target.checked)} />
                    <span>Show passwords</span>
                  </label>
                </div>

                <div className="lp-tc">
                  <label className="lp-cb">
                    <input type="checkbox" checked={agreedTerms} onChange={(e) => setAgreedTerms(e.target.checked)} />
                    <span>
                      I have read the terms of use and privacy policy, and I agree that {`Abraham Healthcare`} may keep my details for my treatment and billing.
                    </span>
                  </label>
                </div>

                <button type="submit" className="btn btn-primary" disabled={submitting} style={{ display: 'block', width: 'min(100%, 360px)', margin: '0 auto', padding: '14px', fontSize: '16px' }}>
                  {submitting ? 'Creating account...' : 'Register'}
                </button>
              </form>

              <p style={{ textAlign: 'center', marginTop: '18px', fontSize: '14px', color: '#64748B' }}>
                Already registered?{' '}
                <button type="button" onClick={() => { setMode('login'); setErrorMsg(null); }} style={{ background: 'none', border: 0, color: '#0B1B36', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer' }}>
                  Log in
                </button>
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
