import React from 'react';
import hospitalImg from '../../../image/hospital.jpeg';

export const About: React.FC = () => {
  return (
    <section id="about">
      <div className="wrap">
        <div className="about-grid">
          <div className="about-img reveal">
            <div style={{ borderRadius: '14px', overflow: 'hidden', marginBottom: '20px' }}>
              <img src={hospitalImg} alt="Abraham Healthcare Hospital Building" style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block', borderRadius: '12px' }} />
            </div>
            <div style={{ background: 'var(--paper)', padding: '24px', borderRadius: '16px', border: '1px solid var(--line)' }}>
              <h3 style={{ fontSize: '22px', color: 'var(--navy-900)', marginBottom: '12px' }}>Why Choose Medical Store?</h3>
              <p style={{ fontSize: '14px', lineHeight: 1.6 }}>
                Equipped with state-of-the-art medical technology, compassionate healthcare personnel, and streamlined online digital services for seamless patient experience.
              </p>
              <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ background: 'var(--paper-dim)', padding: '12px 14px', borderRadius: '10px' }}>
                  <b style={{ fontSize: '18px', color: 'var(--navy-900)', display: 'block' }}>15+</b>
                  <span style={{ fontSize: '12px', color: 'var(--ink-soft)' }}>Years Experience</span>
                </div>
                <div style={{ background: 'var(--paper-dim)', padding: '12px 14px', borderRadius: '10px' }}>
                  <b style={{ fontSize: '18px', color: 'var(--navy-900)', display: 'block' }}>100%</b>
                  <span style={{ fontSize: '12px', color: 'var(--ink-soft)' }}>Patient Satisfaction</span>
                </div>
              </div>
            </div>
          </div>
          <div className="reveal">
            <div className="eyebrow" style={{ color: 'var(--gold-deep)' }}>About Our Hospital</div>
            <h2>Compassionate &amp; High-Tech Medical Excellence</h2>
            <p style={{ marginTop: '14px' }}>
              Medical Store delivers top-tier clinical expertise across multiple specialties, ensuring prompt diagnosis, personalized treatments, and hassle-free hospital care.
            </p>
            <div className="about-points">
              <div className="point">
                <div className="point-icon" style={{ background: 'rgba(242, 203, 5, 0.15)', color: 'var(--gold)', border: '1px solid rgba(242, 203, 5, 0.3)' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                </div>
                <div>
                  <b>24/7 Emergency Support</b>
                  <span>Immediate trauma response and round-the-clock critical care services.</span>
                </div>
              </div>
              <div className="point">
                <div className="point-icon" style={{ background: 'rgba(242, 203, 5, 0.15)', color: 'var(--gold)', border: '1px solid rgba(242, 203, 5, 0.3)' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                </div>
                <div>
                  <b>Certified Specialist Doctors</b>
                  <span>Board-certified consultants with extensive experience in international healthcare.</span>
                </div>
              </div>
              <div className="point">
                <div className="point-icon" style={{ background: 'rgba(242, 203, 5, 0.15)', color: 'var(--gold)', border: '1px solid rgba(242, 203, 5, 0.3)' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/></svg>
                </div>
                <div>
                  <b>Digital Patient Portal</b>
                  <span>Quick online appointment booking and instant report downloads.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
