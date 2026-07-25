import React, { useState } from 'react';
import { Link } from 'react-router-dom';

interface Department {
  id: string;
  title: string;
  desc: string;
  category: 'all' | 'critical' | 'specialty' | 'diagnostics';
  doctorsCount: string;
  badge: string;
  isEmergency?: boolean;
  icon: JSX.Element;
}

export const Departments: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'critical' | 'specialty' | 'diagnostics'>('all');

  const departments: Department[] = [
    {
      id: 'cardiology',
      title: 'Cardiology',
      desc: 'Heart & vascular treatment with advanced ECG, Echo & Cath-lab facilities.',
      category: 'specialty',
      doctorsCount: '8 Consultants',
      badge: 'High Precision',
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572" />
          <path d="M12 6v4" />
          <path d="M10 8h4" />
        </svg>
      )
    },
    {
      id: 'neurology',
      title: 'Neurology',
      desc: 'Comprehensive brain & nerve care, stroke management & neurosurgery.',
      category: 'specialty',
      doctorsCount: '6 Consultants',
      badge: 'Advanced Care',
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8" />
        </svg>
      )
    },
    {
      id: 'orthopedics',
      title: 'Orthopedics',
      desc: 'Bone, joint & spine surgery, joint replacement & trauma rehab.',
      category: 'specialty',
      doctorsCount: '7 Specialists',
      badge: 'Bone & Spine',
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 3v6a4 4 0 0 0 8 0V3M9 21v-4M15 21v-4" />
        </svg>
      )
    },
    {
      id: 'pediatrics',
      title: 'Pediatrics',
      desc: 'Dedicated child & newborn health, neonatal ICU and vaccination center.',
      category: 'specialty',
      doctorsCount: '9 Specialists',
      badge: 'Child & Newborn',
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 21s-7-4.35-9.5-8.5C.7 8.6 2.8 5 6.2 5c2 0 3.3 1 3.8 2 .5-1 1.8-2 3.8-2 3.4 0 5.5 3.6 3.7 7.5C19 16.65 12 21 12 21Z" />
        </svg>
      )
    },
    {
      id: 'diagnostics',
      title: 'Diagnostics & Pathology',
      desc: 'High-precision automated lab testing, MRI, CT Scan & 4D Ultrasound.',
      category: 'diagnostics',
      doctorsCount: '24/7 Lab Active',
      badge: 'Instant Digital Report',
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <path d="M9 9h.01M15 9h.01M8 15c1 1.4 2.5 2 4 2s3-.6 4-2" />
        </svg>
      )
    },
    {
      id: 'dental',
      title: 'Dental Care',
      desc: 'Painless oral surgery, cosmetic dentistry, root canal & orthodontics.',
      category: 'specialty',
      doctorsCount: '5 Dentists',
      badge: 'Oral Care',
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2C7 2 5 6 5 10c0 5 4 8 4 12h6c0-4 4-7 4-12 0-4-2-8-7-8Z" />
        </svg>
      )
    },
    {
      id: 'gynecology',
      title: 'Gynecology',
      desc: 'Comprehensive maternity, Obstetrics, women health & laparoscopic surgery.',
      category: 'specialty',
      doctorsCount: '8 Gynecologists',
      badge: 'Maternity Care',
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c1-4 4-6 8-6s7 2 8 6" />
        </svg>
      )
    },
    {
      id: 'emergency',
      title: 'Emergency & Trauma',
      desc: '24/7 Critical care unit, rapid ambulance dispatch & trauma stabilization.',
      category: 'critical',
      doctorsCount: '24/7 On Duty',
      badge: 'Emergency 999',
      isEmergency: true,
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      )
    }
  ];

  const filteredDepts = activeTab === 'all'
    ? departments
    : departments.filter(d => d.category === activeTab);

  return (
    <section id="departments" className="departments-section">
      <div className="wrap">
        
        {/* SECTION HEADER */}
        <div className="section-head reveal">
          <div className="eyebrow" style={{ justifyContent: 'center' }}>
            <span className="pulsing-dot"></span> Our Departments
          </div>
          <h2 className="dept-main-heading">
            Specialized <span>Medical Care</span>
          </h2>
          <p className="dept-subtext">
            Dedicated clinical departments staffed with experienced consultants, cutting-edge medical technology, and 24/7 emergency care.
          </p>

          {/* TAB FILTER BUTTONS */}
          <div className="dept-tabs-bar">
            <button
              className={`dept-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              All Departments ({departments.length})
            </button>
            <button
              className={`dept-tab-btn ${activeTab === 'specialty' ? 'active' : ''}`}
              onClick={() => setActiveTab('specialty')}
            >
              Specialty Care
            </button>
            <button
              className={`dept-tab-btn ${activeTab === 'critical' ? 'active' : ''}`}
              onClick={() => setActiveTab('critical')}
            >
              Critical Care & Emergency
            </button>
            <button
              className={`dept-tab-btn ${activeTab === 'diagnostics' ? 'active' : ''}`}
              onClick={() => setActiveTab('diagnostics')}
            >
              Diagnostics & Lab
            </button>
          </div>
        </div>

        {/* DEPARTMENT CARDS GRID */}
        <div className="dept-cards-grid">
          {filteredDepts.map((dept) => (
            <div
              key={dept.id}
              className={`dept-card-new reveal ${dept.isEmergency ? 'emergency-card' : ''}`}
            >
              <div className="dept-card-header">
                <div className={`dept-icon-box ${dept.isEmergency ? 'emergency-icon' : ''}`}>
                  {dept.icon}
                </div>
                <span className="dept-badge">{dept.badge}</span>
              </div>

              <div className="dept-card-body">
                <h4>{dept.title}</h4>
                <p>{dept.desc}</p>
              </div>

              <div className="dept-card-footer">
                <div className="dept-doc-count">
                  <span className="status-indicator"></span>
                  {dept.doctorsCount}
                </div>
                <Link to="/appointment" className="dept-action-btn" title="Book Appointment">
                  <span>Book Visit</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* BOTTOM CTA BANNER */}
        <div className="dept-cta-ribbon reveal">
          <div>
            <h3>Need Urgent Medical Advice or Emergency Care?</h3>
            <p>Our expert doctors and 24/7 trauma units are ready to serve you anytime.</p>
          </div>
          <div className="dept-cta-actions">
            <Link to="/appointment" className="btn btn-primary">
              Book Appointment
            </Link>
            <a href="tel:+880999123456" className="btn btn-ghost" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
              📞 Emergency Hotline 999
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};
