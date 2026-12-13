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
                <img className="logo-img" src={logoImg} alt="Abraham Healthcare Logo" />
              </Link>
            </div>
            <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.55)', maxWidth: '260px' }}>
              Abraham Healthcare — Smart Hospital Management System providing modern healthcare for you and your family.
            </p>
          </div>
          <div>
            <h4>Quick Links</h4>
            <Link to="/">Home</Link>
            <Link to="/about">About Us</Link>
            <Link to="/services">Services</Link>
            <Link to="/departments">Departments</Link>
            <Link to="/doctors">Doctors</Link>
          </div>
          <div>
            <h4>Patient Services</h4>
            <Link to="/reports">Reports Portal</Link>
            <Link to="/appointment">Book Appointment</Link>
            <Link to="/login">Patient Sign In</Link>
            <Link to="/my-portal">My Health Portal</Link>
          </div>
          <div>
            <h4>Hospital Address</h4>
            <a href="tel:+880999123456">Emergency 24/7: 999</a>
            <a href="mailto:info@abrahamhealthcare.com">info@abrahamhealthcare.com</a>
            <span>Gulshan-2, Dhaka 1212, Bangladesh</span>
          </div>
        </div>
        <div className="foot-bottom">
          <span>© 2026 Abraham Healthcare — Smart Hospital System. All rights reserved.</span>
          <span>Built with React & TypeScript</span>
        </div>
      </div>
    </footer>
  );
};
