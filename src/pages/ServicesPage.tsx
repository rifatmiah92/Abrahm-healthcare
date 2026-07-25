import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

import servicesImg1 from '../../image/services page image 1.jpeg';
import servicesImg2 from '../../image/services page image 2.jpeg';

import emergencyDeptImg from '../../image/Emergency Care.jpeg';
import pediatricDeptImg from '../../image/Pediatric Dept..jpeg';
import cardiologyDeptImg from '../../image/Cardiology.jpeg';
import neurologyDeptImg from '../../image/Neurology.jpeg';
import orthopedicsDeptImg from '../../image/Orthopedics.jpeg';
import dentalDeptImg from '../../image/Dental Care.jpeg';
import gynecologyDeptImg from '../../image/Gynecology.jpeg';
import diagnosticsDeptImg from '../../image/Diagnostics & Labs.jpeg';

import diagReportsImg from '../../image/Digital Diagnostic Reports.jpeg';
import onlineApptImg from '../../image/Online Doctor Appointment.jpeg';
import pharmacyImg from '../../image/In-House Pharmacy & Medicine.jpeg';

export const ServicesPage: React.FC = () => {
  useEffect(() => {
    const revealEls = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('show');
            observer.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => observer.observe(el));

    return () => {
      revealEls.forEach((el) => observer.unobserve(el));
    };
  }, []);

  // 8 Specialized Departments mapped with dedicated department images
  const departmentsList = [
    {
      name: 'Emergency Care',
      tag: 'Open 24/7',
      desc: 'Dedicated critical care & 24/7 trauma emergency unit.',
      img: emergencyDeptImg
    },
    {
      name: 'Pediatric Dept.',
      tag: 'Newborn to teen',
      desc: 'Child & newborn health, neonatal ICU & vaccination.',
      img: pediatricDeptImg
    },
    {
      name: 'Cardiology',
      tag: 'Heart & vascular',
      desc: 'Advanced ECG, Echo & Cath-lab heart treatment.',
      img: cardiologyDeptImg
    },
    {
      name: 'Neurology',
      tag: 'Brain & nerves',
      desc: 'Comprehensive stroke management & neurosurgery.',
      img: neurologyDeptImg
    },
    {
      name: 'Orthopedics',
      tag: 'Bone & joint',
      desc: 'Joint replacement, spine surgery & trauma rehab.',
      img: orthopedicsDeptImg
    },
    {
      name: 'Dental Care',
      tag: 'Oral health',
      desc: 'Cosmetic dentistry, root canal & oral surgery.',
      img: dentalDeptImg
    },
    {
      name: 'Gynecology',
      tag: "Women's health",
      desc: 'Maternity care, prenatal screening & women health.',
      img: gynecologyDeptImg
    },
    {
      name: 'Diagnostics & Labs',
      tag: 'High Precision',
      desc: 'Automated pathology, MRI, CT Scan & Ultrasound.',
      img: diagnosticsDeptImg
    }
  ];

  // Diagnostic Test Cards with Prices
  const testPricelist = [
    {
      id: 'xray',
      name: 'Digital X-Ray (Chest / Bone)',
      category: 'Imaging',
      price: '৳ 1,200',
      time: 'Ready in 2 Hours',
      desc: 'High-definition digital X-Ray with radiologist report.'
    },
    {
      id: 'ctscan',
      name: 'CT Scan (Brain & Abdomen)',
      category: 'Advanced Scan',
      price: '৳ 4,500',
      time: 'Ready in 4 Hours',
      desc: 'Multi-slice 3D CT scanner for high precision diagnosis.'
    },
    {
      id: 'mri',
      name: 'MRI Scan (1.5 Tesla)',
      category: 'Radiology',
      price: '৳ 7,500',
      time: 'Same Day Report',
      desc: 'Ultra-clear 1.5T MRI for brain, spine and joint imaging.'
    },
    {
      id: 'ultrasound',
      name: '4D Color Ultrasound',
      category: 'Sonography',
      price: '৳ 2,200',
      time: 'Instant Report',
      desc: '4D doppler ultrasound for pregnancy & abdominal organ.'
    },
    {
      id: 'ecg',
      name: '12-Lead ECG & Echo Scan',
      category: 'Cardiology',
      price: '৳ 1,800',
      time: 'Ready in 1 Hour',
      desc: 'Digital cardiac rhythm analysis and echocardiogram.'
    },
    {
      id: 'cbc',
      name: 'Complete Blood Count (CBC)',
      category: 'Pathology',
      price: '৳ 850',
      time: 'Ready in 3 Hours',
      desc: 'Automated 5-part differential blood panel analysis.'
    }
  ];

  return (
    <main className="services-page-main">

      {/* HERO SECTION */}
      <section className="hero" id="home" style={{ padding: '76px 0', background: 'var(--navy-900)' }}>
        <div className="wrap">
          <div className="hero-grid">
            <div className="reveal show">
              <div className="eyebrow" style={{ color: 'var(--gold-deep)' }}>Smart Hospital Platform</div>
              <h1>
                Care that fits<br />
                <span style={{ color: 'var(--gold)' }}>your schedule.</span>
              </h1>
              <p className="lead" style={{ marginTop: '20px', fontSize: '16.5px', maxWidth: '440px', color: 'rgba(255,255,255,0.6)' }}>
                Find the right department, book a doctor, and download your test reports online — everything your hospital visit needs, in one place.
              </p>
              <div className="hero-actions" style={{ display: 'flex', gap: '14px', marginTop: '32px', flexWrap: 'wrap' }}>
                <a href="#departments" className="btn btn-primary">
                  Explore Departments
                </a>
                <Link to="/doctors" className="btn btn-ghost" style={{ borderColor: 'rgba(255,255,255,0.25)', color: '#fff' }}>
                  Meet Our Doctors
                </Link>
              </div>
              <div className="hero-stats" style={{ display: 'flex', gap: '34px', marginTop: '44px' }}>
                <div>
                  <b style={{ display: 'block', fontFamily: 'Outfit, sans-serif', fontSize: '26px', color: '#fff' }}>42+</b>
                  <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.5)' }}>Specialist Doctors</span>
                </div>
                <div>
                  <b style={{ display: 'block', fontFamily: 'Outfit, sans-serif', fontSize: '26px', color: '#fff' }}>18k+</b>
                  <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.5)' }}>Patients Treated</span>
                </div>
                <div>
                  <b style={{ display: 'block', fontFamily: 'Outfit, sans-serif', fontSize: '26px', color: '#fff' }}>24/7</b>
                  <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.5)' }}>Emergency Care</span>
                </div>
              </div>
            </div>

            <div className="reveal show">
              <div className="hero-img-card" style={{ borderRadius: '24px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
                <img
                  src={servicesImg1}
                  alt="Services Page Main Banner Image"
                  style={{ width: '100%', height: '380px', objectFit: 'cover', display: 'block' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT MEDICAL STORE SECTION */}
      <section id="about" style={{ padding: '90px 0', background: 'var(--paper)' }}>
        <div className="wrap">
          <div className="about-grid" style={{ display: 'grid', gridTemplateColumns: '0.9fr 1.1fr', gap: '52px', alignItems: 'center' }}>
            <div className="about-img reveal" style={{ borderRadius: '24px', overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
              <img
                src={servicesImg2}
                alt="Services Page About Hospital Banner"
                style={{ width: '100%', height: '360px', objectFit: 'cover', display: 'block' }}
              />
            </div>
            <div className="reveal">
              <div className="eyebrow">About Medical Store</div>
              <h2 style={{ fontSize: 'clamp(28px,3.4vw,38px)', marginTop: '10px' }}>A modern hospital, built around the patient</h2>
              <p style={{ marginTop: '16px', fontSize: '15.5px', maxWidth: '480px', color: 'var(--ink-soft)' }}>
                Medical Store brings together specialist care, digital appointment booking and online test reports so patients spend less time waiting and more time getting better.
              </p>
              <div className="about-points" style={{ display: 'grid', gap: '20px', marginTop: '28px' }}>
                <div className="point" style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div className="point-icon" style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'var(--paper-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--gold-deep)' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6 9 17l-5-5"/></svg>
                  </div>
                  <div>
                    <b style={{ fontSize: '15px', color: 'var(--navy-900)', display: 'block' }}>Verified Specialists</b>
                    <span style={{ fontSize: '13.5px', color: 'var(--ink-soft)' }}>Every doctor is credentialed and department-matched.</span>
                  </div>
                </div>

                <div className="point" style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div className="point-icon" style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'var(--paper-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--gold-deep)' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>
                  </div>
                  <div>
                    <b style={{ fontSize: '15px', color: 'var(--navy-900)', display: 'block' }}>Real-Time Scheduling</b>
                    <span style={{ fontSize: '13.5px', color: 'var(--ink-soft)' }}>See live doctor availability before you book.</span>
                  </div>
                </div>

                <div className="point" style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div className="point-icon" style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'var(--paper-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--gold-deep)' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/></svg>
                  </div>
                  <div>
                    <b style={{ fontSize: '15px', color: 'var(--navy-900)', display: 'block' }}>Digital Reports</b>
                    <span style={{ fontSize: '13.5px', color: 'var(--ink-soft)' }}>Test results upload straight to your patient account.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: OUR DEPARTMENTS (EXACT DEDICATED DEPARTMENT IMAGES) */}
      <section id="departments" style={{ background: 'var(--paper-dim)', padding: '80px 0' }}>
        <div className="wrap">
          <div className="section-head reveal">
            <div className="eyebrow" style={{ justifyContent: 'center' }}>
              Our Departments
            </div>
            <h2>Care built around every stage of life</h2>
            <p>Eight specialized departments, each staffed with dedicated consultants and modern diagnostic equipment.</p>
          </div>

          <div className="dept-image-cards-grid">
            {departmentsList.map((dept, index) => (
              <div key={index} className="dept-img-card reveal">
                <div className="dept-card-media">
                  <img src={dept.img} alt={dept.name} />
                  <span className="dept-tag-badge">{dept.tag}</span>
                </div>
                <div className="dept-card-info">
                  <h4>{dept.name}</h4>
                  <p>{dept.desc}</p>
                  <div className="dept-card-action">
                    <Link to="/appointment" className="btn btn-dark btn-sm" style={{ width: '100%' }}>
                      Book Consultant Visit →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: DIAGNOSTICS & EMERGENCY SERVICES (ANIMATION + FLEX TEST CARDS WITH PRICES) */}
      <section id="services" style={{ background: 'var(--paper)', padding: '90px 0' }}>
        <div className="wrap">
          <div className="section-head reveal">
            <div className="eyebrow" style={{ justifyContent: 'center' }}>
              Diagnostics &amp; Emergency Services
            </div>
            <h2>Every scan, every ambulance, every consult — coordinated</h2>
            <p>From imaging to the ride to the ER, each service reports back to the same patient record.</p>
          </div>

          <div className="diag-layout-wrapper">
            
            {/* LEFT SIDE: SCANNER ANIMATION & BENTO FEATURE */}
            <div className="diag-feature reveal">
              <div className="diag-sweep"></div>
              <div className="diag-ruler">
                <span>SCAN LOG</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
                  <i></i><i></i><i></i><i></i><i></i><i></i>
                </div>
              </div>
              <svg className="diag-art" viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
                <circle cx="150" cy="150" r="120" fill="none" stroke="#272E3A" strokeWidth="2" />
                <circle cx="150" cy="150" r="95" fill="none" stroke="#F2CB05" strokeWidth="1.5" strokeDasharray="3 7" />
                <circle cx="150" cy="150" r="70" fill="none" stroke="#3E8177" strokeWidth="10" opacity="0.55" />
                <circle cx="150" cy="150" r="70" fill="none" stroke="#F2CB05" strokeWidth="3" strokeDasharray="60 380" />
                <path d="M150 30v40M150 230v40M30 150h40M230 150h40" stroke="#272E3A" strokeWidth="2" />
                <circle cx="150" cy="150" r="8" fill="#F2CB05" />
              </svg>
              <div className="diag-feature-content">
                <div className="diag-badges">
                  <span className="diag-badge">X-RAY</span>
                  <span className="diag-badge">MRI</span>
                  <span className="diag-badge">CT SCAN</span>
                </div>
                <h3>Advanced Imaging Suite</h3>
                <p>On-site X-ray, MRI and CT scanning with radiologist review — most reports post to your account within hours.</p>
                <div style={{ marginTop: '18px' }}>
                  <Link to="/contact" className="btn btn-primary btn-sm">
                    Book a Scan Now
                  </Link>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE: FLEX CARDS OF DIAGNOSTIC TESTS & PRICES */}
            <div className="diag-test-flex-cards">
              <div className="test-cards-header">
                <h4>Popular Diagnostic Tests &amp; Pricing</h4>
                <span>Transparent Rates</span>
              </div>

              <div className="test-price-grid">
                {testPricelist.map((test) => (
                  <div key={test.id} className="test-price-card reveal">
                    <div className="test-card-top">
                      <span className="test-cat">{test.category}</span>
                      <span className="test-price">{test.price}</span>
                    </div>
                    <h5>{test.name}</h5>
                    <p>{test.desc}</p>
                    <div className="test-card-bottom">
                      <span className="test-time">⏱️ {test.time}</span>
                      <Link to="/contact" className="test-book-btn">
                        Book Test
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* DEPARTMENT CHIPS RAIL */}
          <div className="dept-rail reveal">
            <div className="dept-rail-head">
              <h4>Departments covered by these services</h4>
              <Link to="/contact" className="btn btn-ghost btn-sm">
                View all departments
              </Link>
            </div>
            <div className="dept-chips">
              <span className="dept-chip"><span className="dot"></span>Emergency Care</span>
              <span className="dept-chip"><span className="dot"></span>Pediatrics</span>
              <span className="dept-chip"><span className="dot"></span>Cardiology</span>
              <span className="dept-chip"><span className="dot"></span>Neurology</span>
              <span className="dept-chip"><span className="dot"></span>Orthopedics</span>
              <span className="dept-chip"><span className="dot"></span>Dental Care</span>
              <span className="dept-chip"><span className="dot"></span>Gynecology</span>
              <span className="dept-chip"><span className="dot"></span>Diagnostics &amp; Labs</span>
            </div>
          </div>

        </div>
      </section>

      {/* ADDITIONAL PATIENT CARE SERVICES */}
      <section style={{ background: 'var(--paper-dim)', padding: '80px 0' }}>
        <div className="wrap">
          <div className="section-head reveal">
            <div className="eyebrow" style={{ justifyContent: 'center' }}>
              Patient Support Services
            </div>
            <h2>Additional Patient Care Facilities</h2>
          </div>

          <div className="grid-3">
            <div className="card service-card reveal">
              <div className="service-img">
                <img src={onlineApptImg} alt="Online Doctor Appointment" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div className="service-body">
                <h4>Online Doctor Appointment</h4>
                <p>Book in-person or video consultations with top consultants instantly with serial slip.</p>
                <div style={{ marginTop: '16px' }}>
                  <Link to="/appointment" className="btn btn-dark btn-sm" style={{ width: '100%' }}>
                    Book Appointment
                  </Link>
                </div>
              </div>
            </div>

            <div className="card service-card reveal">
              <div className="service-img">
                <img src={diagReportsImg} alt="Digital Diagnostic Reports" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div className="service-body">
                <h4>Digital Diagnostic Reports</h4>
                <p>Track test processing in real-time and download official PDF lab reports securely online.</p>
                <div style={{ marginTop: '16px' }}>
                  <Link to="/reports" className="btn btn-dark btn-sm" style={{ width: '100%' }}>
                    Access Patient Portal
                  </Link>
                </div>
              </div>
            </div>

            <div className="card service-card reveal">
              <div className="service-img">
                <img src={pharmacyImg} alt="In-House Pharmacy & Medicine" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div className="service-body">
                <h4>In-House Pharmacy</h4>
                <p>100% authentic medicine delivery with online prescription upload within 2 hours in Dhaka.</p>
                <div style={{ marginTop: '16px' }}>
                  <Link to="/contact" className="btn btn-dark btn-sm" style={{ width: '100%' }}>
                    Order Medicine Online
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA EMERGENCY BAND */}
      <section style={{ padding: '40px 0 80px' }}>
        <div className="wrap">
          <div className="reports-band reveal">
            <div>
              <h3>Need Emergency Trauma Response or Ambulance?</h3>
              <p>GPS-dispatched ambulances with paramedics on call 24 hours a day, 7 days a week.</p>
            </div>
            <a href="tel:+880999123456" className="btn btn-primary">
              📞 Call Emergency Hotline 999
            </a>
          </div>
        </div>
      </section>

    </main>
  );
};
