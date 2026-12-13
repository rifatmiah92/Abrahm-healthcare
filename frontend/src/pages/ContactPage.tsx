import React, { useEffect, useState } from 'react';
import { apiService, HospitalProfile } from '../services/api';

export const ContactPage: React.FC = () => {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [hospitalProfile, setHospitalProfile] = useState<HospitalProfile>({
    name: 'Abraham Healthcare & Diagnostic Center',
    tagline: 'Precision Care, Compassionate Healing',
    phone: '+880 1700-000000',
    emergencyPhone: '16000',
    address: 'House 24, Road 7, Dhanmondi, Dhaka-1209',
    email: 'admin@abrahamhealthcare.com'
  });

  useEffect(() => {
    apiService.getSettings().then((profile) => {
      if (profile) setHospitalProfile(profile);
    });
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: 'General Inquiry',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiService.submitContact({
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        subject: formData.subject,
        message: formData.message
      });
      setFormSubmitted(true);
      setFormData({
        name: '',
        phone: '',
        email: '',
        subject: 'General Inquiry',
        message: ''
      });
      setTimeout(() => {
        setFormSubmitted(false);
      }, 6000);
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = [
    {
      q: 'How do I book an emergency ambulance service?',
      a: 'Call our 24/7 direct helpline at 999 or +880 999 123 456. Our GPS-dispatched ambulances with onboard paramedics arrive within minutes.'
    },
    {
      q: 'How can I download my diagnostic test reports?',
      a: 'Visit our Reports page, enter your Patient ID and Mobile Number, and view or download your official PDF lab report instantly.'
    },
    {
      q: 'What are the OPD specialist doctor consultation hours?',
      a: 'OPD specialist clinics run daily from 8:00 AM to 10:00 PM. Emergency and Trauma Care operate 24 hours a day, 7 days a week.'
    },
    {
      q: 'Can I reschedule or cancel my doctor appointment?',
      a: 'Yes, you can reschedule or cancel at least 2 hours before your appointment time by calling our helpdesk or using your online booking portal.'
    }
  ];

  return (
    <main className="contact-page-main">
      
      {/* CONTACT HERO BANNER */}
      <section className="contact-hero" style={{ background: 'linear-gradient(145deg, var(--navy-950), var(--navy-900))', padding: '80px 0 60px', color: '#ffffff' }}>
        <div className="wrap">
          <div className="reveal show" style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto' }}>
            <div className="eyebrow" style={{ color: 'var(--gold)', justifyContent: 'center' }}>
              Contact &amp; 24/7 Patient Helpdesk
            </div>
            <h1 style={{ color: '#ffffff', fontSize: 'clamp(34px, 4.5vw, 50px)', marginTop: '10px' }}>
              We are here for your health, <span style={{ color: 'var(--gold)' }}>24 Hours a Day.</span>
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '16.5px', marginTop: '16px', lineHeight: '1.6' }}>
              Whether you need an emergency ambulance, specialist doctor consultation, diagnostic test inquiry, or hospital location directions — our medical desk is ready to assist.
            </p>

            {/* QUICK CONTACT CHIPS */}
            <div className="quick-contact-chips" style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '32px' }}>
              <a href="tel:+880999123456" className="q-chip" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(242, 203, 5, 0.3)', padding: '10px 20px', borderRadius: '30px', color: '#fff', fontSize: '14px', textDecoration: 'none' }}>
                Emergency: <strong style={{ color: 'var(--gold)' }}>999 · Direct Line</strong>
              </a>
              <a href="https://wa.me/8801711000111" target="_blank" rel="noopener noreferrer" className="q-chip" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', padding: '10px 20px', borderRadius: '30px', color: '#fff', fontSize: '14px', textDecoration: 'none' }}>
                WhatsApp: <strong style={{ color: '#ffffff' }}>+880 1711 000 111</strong>
              </a>
              <a href="mailto:info@medicalstore.com" className="q-chip" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', padding: '10px 20px', borderRadius: '30px', color: '#fff', fontSize: '14px', textDecoration: 'none' }}>
                Email: <strong style={{ color: '#ffffff' }}>info@medicalstore.com</strong>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTACT PANEL & FORM */}
      <section style={{ padding: '80px 0', background: 'var(--paper-dim)' }}>
        <div className="wrap">
          
          <div className="contact-card-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 1.25fr', gap: '40px', alignItems: 'stretch' }}>
            
            {/* LEFT: HOSPITAL ADDRESS, HOURS & BRANCH DETAILS */}
            <div className="contact-info-panel reveal show" style={{ background: 'var(--navy-900)', color: '#ffffff', borderRadius: '24px', padding: '40px 36px', boxShadow: 'var(--shadow)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span className="eyebrow" style={{ color: 'var(--gold)' }}>Hospital Location</span>
                <h3 style={{ fontSize: '26px', color: '#ffffff', marginTop: '8px' }}>Abraham Healthcare Main Campus</h3>
                <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '14.5px', marginTop: '10px', lineHeight: '1.6' }}>
                  State-of-the-art medical hospital with 24/7 trauma emergency, Cath-lab, MRI, CT scanning &amp; ICU wings.
                </p>

                <div style={{ margin: '32px 0', display: 'grid', gap: '22px' }}>
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(242, 203, 5, 0.15)', border: '1px solid rgba(242, 203, 5, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--gold)' }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    </div>
                    <div>
                      <b style={{ display: 'block', fontSize: '15px', color: '#ffffff' }}>Address</b>
                      <span style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.7)' }}>{hospitalProfile.address}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(242, 203, 5, 0.15)', border: '1px solid rgba(242, 203, 5, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--gold)' }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                    </div>
                    <div>
                      <b style={{ display: 'block', fontSize: '15px', color: '#ffffff' }}>Operational Hours</b>
                      <span style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.7)' }}>OPD: 8:00 AM – 10:00 PM (Daily)<br />Emergency &amp; Trauma: 24 Hours / 7 Days</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(242, 203, 5, 0.15)', border: '1px solid rgba(242, 203, 5, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--gold)' }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </div>
                    <div>
                      <b style={{ display: 'block', fontSize: '15px', color: '#ffffff' }}>Phone Helplines &amp; Email</b>
                      <span style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.7)' }}>
                        Emergency: {hospitalProfile.emergencyPhone}<br />
                        Appointments: {hospitalProfile.phone}<br />
                        Email: {hospitalProfile.email}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* BRANCH LOCATIONS STRIP */}
              <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '18px' }}>
                <b style={{ fontSize: '13px', color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '6px' }}>Other Branches in Dhaka</b>
                <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.7)', display: 'block' }}>• Dhanmondi Wing (Road 27, Dhanmondi)</span>
                <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.7)', display: 'block', marginTop: '2px' }}>• Uttara Sector-7 Consultation Wing</span>
              </div>

            </div>

            {/* RIGHT: INTERACTIVE CONTACT FORM */}
            <div className="contact-form-panel reveal show" style={{ background: '#ffffff', borderRadius: '24px', padding: '40px 36px', boxShadow: 'var(--shadow)', border: '1px solid var(--line)' }}>
              
              <div style={{ marginBottom: '28px' }}>
                <span className="eyebrow" style={{ color: 'var(--gold-deep)' }}>Contact Desk</span>
                <h3 style={{ fontSize: '24px', color: 'var(--navy-900)', marginTop: '4px' }}>Send Us a Message</h3>
                <p style={{ fontSize: '14px', color: 'var(--ink-soft)', marginTop: '4px' }}>Have a question about doctors, lab tests, or hospital services? Write to us and our helpdesk will respond shortly.</p>
              </div>

              {formSubmitted ? (
                <div style={{ background: 'rgba(40, 167, 69, 0.08)', border: '1.5px solid #28a745', borderRadius: '16px', padding: '30px', textAlign: 'center' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#28a745', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h4 style={{ color: 'var(--navy-900)', fontSize: '20px', margin: 0 }}>Message Sent Successfully!</h4>
                  <p style={{ fontSize: '14px', color: 'var(--ink-soft)', marginTop: '8px' }}>
                    Thank you for reaching out. Our patient support team has received your message and will contact you shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Full Name *</label>
                      <input
                        type="text"
                        placeholder="e.g. Tanvir Hossain"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Phone Number *</label>
                      <input
                        type="tel"
                        placeholder="017XX-XXXXXX"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        required
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Email Address</label>
                      <input
                        type="email"
                        placeholder="name@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Subject / Topic *</label>
                      <select
                        required
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)', cursor: 'pointer' }}
                      >
                        <option value="General Inquiry">General Inquiry</option>
                        <option value="Doctor Appointment">Doctor Appointment Query</option>
                        <option value="Lab & Diagnostics">Diagnostic &amp; Lab Reports</option>
                        <option value="Emergency & Ambulance">Emergency &amp; Ambulance</option>
                        <option value="Billing & Insurance">Billing &amp; Packages</option>
                        <option value="Feedback">Patient Feedback</option>
                      </select>
                    </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Your Message *</label>
                      <textarea
                        rows={4}
                        required
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Write your message or inquiry in detail..."
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)', resize: 'vertical' }}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '24px', padding: '15px', fontSize: '15.5px', fontWeight: 700 }}
                  >
                    {submitting ? 'Sending Message...' : 'Send Message'}
                  </button>
                </form>
              )}

            </div>

          </div>

        </div>
      </section>

      {/* GOOGLE MAP / LOCATION VISUAL SECTION */}
      <section style={{ padding: '70px 0', background: 'var(--paper)' }}>
        <div className="wrap">
          <div className="section-head reveal show">
            <div className="eyebrow" style={{ justifyContent: 'center' }}>
              Hospital Directions
            </div>
            <h2>Find Us on the Map</h2>
            <p>Conveniently located in Gulshan-2, Dhaka with dedicated ambulance parking &amp; valet service.</p>
          </div>

          <div className="map-frame reveal show" style={{ borderRadius: '24px', overflow: 'hidden', border: '1px solid var(--line)', boxShadow: 'var(--shadow)', height: '360px', background: 'var(--navy-900)', position: 'relative' }}>
            <iframe
              title="Abraham Healthcare Hospital Location Map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3650.582334812301!2d90.4125!3d23.7925!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c70c18d45dfd%3A0x28637e7d6928e469!2sGulshan%202%2C%20Dhaka!5e0!3m2!1sen!2sbd!4v1700000000000!5m2!1sen!2sbd"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS (FAQ) */}
      <section style={{ padding: '80px 0 90px', background: 'var(--paper-dim)' }}>
        <div className="wrap" style={{ maxWidth: '840px' }}>
          <div className="section-head reveal show">
            <div className="eyebrow" style={{ justifyContent: 'center' }}>
              Patient Helpdesk
            </div>
            <h2>Frequently Asked Questions</h2>
          </div>

          <div className="faq-accordion reveal show" style={{ display: 'grid', gap: '16px' }}>
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                style={{
                  background: '#ffffff',
                  borderRadius: '16px',
                  border: '1px solid var(--line)',
                  padding: '20px 24px',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
                }}
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ fontSize: '16.5px', color: 'var(--navy-900)', margin: 0 }}>{faq.q}</h4>
                  <span style={{ fontSize: '18px', fontWeight: 800, color: 'var(--gold-deep)' }}>
                    {activeFaq === idx ? '−' : '+'}
                  </span>
                </div>
                {activeFaq === idx && (
                  <p style={{ marginTop: '12px', fontSize: '14.5px', color: 'var(--ink-soft)', lineHeight: '1.6', borderTop: '1px dashed var(--line)', paddingTop: '12px' }}>
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

    </main>
  );
};
