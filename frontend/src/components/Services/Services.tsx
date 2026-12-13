import React from 'react';

import onlineApptImg from '../../../image/Online Doctor Appointment.jpeg';
import diagReportsImg from '../../../image/Digital Diagnostic Reports.jpeg';
import pharmacyImg from '../../../image/In-House Pharmacy & Medicine.jpeg';

export const Services: React.FC = () => {
  return (
    <section id="services">
      <div className="wrap">
        <div className="section-head reveal">
          <div className="eyebrow" style={{ justifyContent: 'center' }}>
            Healthcare Services
          </div>
          <h2>Services Built for Your Convenience</h2>
          <p>Modern healthcare solutions designed for quick access, transparency, and top quality.</p>
        </div>
        <div className="grid-3">
          <div className="card service-card reveal">
            <div className="service-img">
              <img src={onlineApptImg} alt="Online Doctor Appointment" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div className="service-body">
              <h4>Online Doctor Appointment</h4>
              <p>Choose your preferred specialist, select open time slots, and confirm appointments online in seconds.</p>
            </div>
          </div>
          <div className="card service-card reveal">
            <div className="service-img">
              <img src={diagReportsImg} alt="Digital Diagnostic Reports" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div className="service-body">
              <h4>Digital Diagnostic Reports</h4>
              <p>Track test status in real-time and download high-resolution PDF lab reports as soon as they are ready.</p>
            </div>
          </div>
          <div className="card service-card reveal">
            <div className="service-img">
              <img src={pharmacyImg} alt="In-House Pharmacy & Medicine" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div className="service-body">
              <h4>In-House Pharmacy & Medicine</h4>
              <p>Get authentic medicines, healthcare supplies, and prescription fulfillment with home delivery options.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
