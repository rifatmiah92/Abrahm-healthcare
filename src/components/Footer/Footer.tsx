import React from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../../../image/logo1.png';

export const Footer: React.FC = () => {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <div style={{ marginBottom: '14px' }}>
              <Link to="/">
                <img className="logo-img" src={logoImg} alt="Medical Store Logo" />
              </Link>
            </div>
            <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.55)', maxWidth: '260px' }}>
              Medical Store — Smart Hospital Management System providing modern healthcare for you and your family.
            </p>
          </div>
          <div>
            <h4>Quick Links</h4>
            <Link to="/">Home</Link>
            <Link to="/about">About Us</Link>
            <Link to="/services">Services</Link>
          </div>
          <div>
            <h4>Support</h4>
            <Link to="/doctors">Doctors</Link>
            <Link to="/reports">Patient Portal</Link>
            <Link to="/contact">Contact Support</Link>
            <Link to="/appointment">Book Appointment</Link>
          </div>
          <div>
            <h4>Hospital Address</h4>
            <a href="tel:+880999123456">Emergency 24/7: 999</a>
            <a href="mailto:info@medicalstore.com">info@medicalstore.com</a>
            <span>Dhaka, Bangladesh</span>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© 2026 Medical Store — Smart Hospital System. All rights reserved.</span>
          <span>Built with React & TypeScript</span>
        </div>
      </div>
    </footer>
  );
};
