import React from 'react';
import { Link } from 'react-router-dom';
import hospitalImg from '../../../image/hospital.jpeg';

export const Hero: React.FC = () => {
  return (
    <section className="hero" id="home">
      <div className="wrap">
        <div className="hero-grid">
          <div className="reveal show">
            <div className="eyebrow">Abraham Healthcare & Smart Hospital</div>
            <h1>
              Advanced Care for <span>Your Family’s Health.</span>
            </h1>
            <p className="lead">
              Book appointments, access test reports, consult expert doctors, and get 24/7 emergency care from one unified platform.
            </p>
            <div className="hero-actions">
              <Link to="/appointment" className="btn btn-primary">
                Book Appointment
              </Link>
              <Link to="/services" className="btn btn-ghost" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}>
                Our Services
              </Link>
            </div>
            <div className="hero-stats">
              <div>
                <b>45+</b>
                <span>Specialist Doctors</span>
              </div>
              <div>
                <b>25k+</b>
                <span>Happy Patients</span>
              </div>
              <div>
                <b>24/7</b>
                <span>Emergency Care</span>
              </div>
            </div>
          </div>
          <div className="hero-img-card reveal show">
            <div style={{ position: 'relative', borderRadius: '16px', overflow: 'hidden' }}>
              <img
                src={hospitalImg}
                alt="Abraham Healthcare Hospital"
                style={{
                  width: '100%',
                  height: '380px',
                  objectFit: 'cover',
                  display: 'block',
                  borderRadius: '16px'
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '16px',
                  left: '16px',
                  right: '16px',
                  background: 'rgba(13, 15, 20, 0.85)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '14px',
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  color: '#fff'
                }}
              >
                <div>
                  <b style={{ fontSize: '15px', color: 'var(--gold)', display: 'block' }}>24/7 Smart Hospital</b>
                  <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.7)' }}>Advanced Medical & Diagnostic Center</span>
                </div>
                <div style={{ background: 'var(--gold)', color: 'var(--navy-950)', fontSize: '12px', fontWeight: 700, padding: '6px 12px', borderRadius: '8px' }}>
                  ✓ Verified
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
