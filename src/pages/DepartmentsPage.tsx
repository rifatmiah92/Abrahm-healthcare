import React from 'react';
import { Departments } from '../components/Departments';
import { Link } from 'react-router-dom';

export const DepartmentsPage: React.FC = () => {
  return (
    <main>
      <div style={{ background: 'var(--navy-900)', color: '#fff', padding: '60px 0 40px', textAlign: 'center' }}>
        <div className="wrap">
          <h1 style={{ fontSize: '38px', color: '#fff' }}>Medical Departments</h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', marginTop: '10px' }}>
            Comprehensive clinical specialties with world-class consultants and modern facilities.
          </p>
        </div>
      </div>
      <Departments />
      <section style={{ padding: '60px 0' }}>
        <div className="wrap" style={{ textAlign: 'center' }}>
          <h2>Need Consultation in a Specific Department?</h2>
          <p style={{ marginTop: '12px', marginBottom: '24px' }}>
            Select your department when booking an appointment online.
          </p>
          <Link to="/appointment" className="btn btn-primary">
            Schedule Appointment
          </Link>
        </div>
      </section>
    </main>
  );
};
