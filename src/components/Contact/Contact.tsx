import React from 'react';

export const Contact: React.FC = () => {
  return (
    <section id="contact">
      <div className="wrap">
        <div className="section-head reveal">
          <div className="eyebrow" style={{ justifyContent: 'center' }}>
            Get In Touch
          </div>
          <h2>Book an Appointment or Query</h2>
          <p>Fill out the form below or reach us directly via emergency phone line.</p>
        </div>
        <div className="contact-panel reveal">
          <div className="contact-info">
            <h3>Contact Information</h3>
            <p>We are available 24/7 for medical emergencies and patient inquiries.</p>
            
            <div className="contact-row" style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '18px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(242, 203, 5, 0.15)', border: '1px solid rgba(242, 203, 5, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold)', flexShrink: 0 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              </div>
              <div>Emergency: +880 999 123 456</div>
            </div>

            <div className="contact-row" style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '18px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(242, 203, 5, 0.15)', border: '1px solid rgba(242, 203, 5, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold)', flexShrink: 0 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <rect x="2" y="4" width="20" height="16" rx="2"/>
                  <path d="m22 7-10 7L2 7"/>
                </svg>
              </div>
              <div>info@medicalstore.com</div>
            </div>

            <div className="contact-row" style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(242, 203, 5, 0.15)', border: '1px solid rgba(242, 203, 5, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold)', flexShrink: 0 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <div>Gulshan-2, Dhaka, Bangladesh</div>
            </div>

          </div>

          <div className="contact-form">
            <form onSubmit={(e) => e.preventDefault()}>
              <div className="form-grid">
                <div className="field">
                  <label>Full Name</label>
                  <input type="text" placeholder="Enter your name" required />
                </div>
                <div className="field">
                  <label>Phone Number</label>
                  <input type="tel" placeholder="Enter phone number" required />
                </div>
                <div className="field">
                  <label>Select Department</label>
                  <select required defaultValue="Cardiology">
                    <option>Cardiology</option>
                    <option>Neurology</option>
                    <option>Orthopedics</option>
                    <option>Pediatrics</option>
                    <option>Diagnostics</option>
                  </select>
                </div>
                <div className="field">
                  <label>Preferred Date</label>
                  <input type="date" required />
                </div>
                <div className="field full">
                  <label>Message / Symptoms</label>
                  <textarea rows={3} placeholder="Describe briefly..." required />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Submit Appointment Request
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
