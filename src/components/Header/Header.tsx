import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import logoImg from '../../../image/logo1.png';

export const Header: React.FC = () => {
  const location = useLocation();
  const pathname = location.pathname;

  return (
    <header>
      <div className="wrap">
        <nav>
          <Link to="/" className="logo-link">
            <img className="logo-img" src={logoImg} alt="Medical Store Logo" />
          </Link>
          <div className="nav-links">
            <Link
              to="/"
              className={pathname === '/' ? 'active' : ''}
            >
              Home
            </Link>
            <Link
              to="/about"
              className={pathname === '/about' ? 'active' : ''}
            >
              About
            </Link>
            <Link
              to="/services"
              className={pathname === '/services' ? 'active' : ''}
            >
              Services
            </Link>
            <Link
              to="/doctors"
              className={pathname === '/doctors' ? 'active' : ''}
            >
              Doctors
            </Link>
            <Link
              to="/reports"
              className={pathname === '/reports' ? 'active' : ''}
            >
              Reports
            </Link>
            <Link
              to="/contact"
              className={pathname === '/contact' ? 'active' : ''}
            >
              Contact
            </Link>
          </div>
          <div>
            <Link to="/appointment" className="btn btn-primary btn-sm">
              Book Appointment
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
};
