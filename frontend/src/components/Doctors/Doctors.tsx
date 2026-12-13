import React from 'react';
import { Link } from 'react-router-dom';

import drFarhan from '../../../image/Dr. Farhan Ahmed.jpeg';
import drNusrat from '../../../image/Dr. Nusrat Jahan.jpeg';
import drKamal from '../../../image/Dr. Kamal Hasan.jpeg';

export const Doctors: React.FC = () => {
  return (
    <section id="doctors" style={{ background: 'var(--paper-dim)' }}>
      <div className="wrap">
        <div className="section-head reveal">
          <div className="eyebrow" style={{ justifyContent: 'center' }}>
            Meet Our Consultants
          </div>
          <h2>Top Medical Specialists</h2>
          <p>Browse doctor profiles, availability schedules, and book direct consultations.</p>
        </div>
        <div className="grid-3">
          <div className="doctor-card reveal">
            <div className="doctor-img">
              <img src={drFarhan} alt="Dr. Farhan Ahmed" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }} />
            </div>
            <div className="doctor-body">
              <h4>Dr. Farhan Ahmed</h4>
              <span className="spec">Cardiology · 12 Yrs Exp.</span>
              <div className="rating">★★★★★ 4.9 (120+ reviews)</div>
              <Link to="/appointment" className="btn btn-dark btn-sm">Book Appointment</Link>
            </div>
          </div>
          <div className="doctor-card reveal">
            <div className="doctor-img">
              <img src={drNusrat} alt="Dr. Nusrat Jahan" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }} />
            </div>
            <div className="doctor-body">
              <h4>Dr. Nusrat Jahan</h4>
              <span className="spec">Pediatrics · 8 Yrs Exp.</span>
              <div className="rating">★★★★★ 4.8 (95+ reviews)</div>
              <Link to="/appointment" className="btn btn-dark btn-sm">Book Appointment</Link>
            </div>
          </div>
          <div className="doctor-card reveal">
            <div className="doctor-img">
              <img src={drKamal} alt="Dr. Kamal Hasan" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }} />
            </div>
            <div className="doctor-body">
              <h4>Dr. Kamal Hasan</h4>
              <span className="spec">Orthopedics · 15 Yrs Exp.</span>
              <div className="rating">★★★★★ 4.9 (140+ reviews)</div>
              <Link to="/appointment" className="btn btn-dark btn-sm">Book Appointment</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
