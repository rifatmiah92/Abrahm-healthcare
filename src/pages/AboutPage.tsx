import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

import aboutHospitalImg from '../../image/About hospital.jpeg';
import hospitalBuildingImg from '../../image/hospital.jpeg';
import drImtiazImg from '../../image/Dr. Imtiaz Karim.jpeg';
import drShabnamImg from '../../image/Dr. Shabnam Rahman.jpeg';
import rezaulImg from '../../image/Rezaul Islam.jpeg';
import farzanaImg from '../../image/Farzana Chowdhury.jpeg';

export const AboutPage: React.FC = () => {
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
      { threshold: 0.1 }
    );

    revealEls.forEach((el) => observer.observe(el));

    return () => {
      revealEls.forEach((el) => observer.unobserve(el));
    };
  }, []);

  return (
    <main className="about-page-container">
      {/* HERO */}
      <section className="hero">
        <div className="hero-watermark mono">2010</div>
        <div className="wrap hero-inner">
          <div className="reveal show">
            <div className="eyebrow">About Medical Store</div>
            <h1>
              Sixteen years of showing up for <span>Dhaka's families.</span>
            </h1>
            <p className="lead">
              We started as a two-room outpatient clinic. Today we're a full specialist network — but the reason hasn't changed: patients shouldn't have to fight for care.
            </p>
            <div className="hero-tags">
              <div className="hero-tag">Est. 2010</div>
              <div className="hero-tag">8 Departments</div>
              <div className="hero-tag">42+ Specialists</div>
              <div className="hero-tag">Digital-First</div>
            </div>
          </div>
          <div className="hero-visual reveal show">
            <div className="hero-visual-card">
              <img
                src={aboutHospitalImg}
                alt="Abraham Healthcare Hospital Building"
                style={{ width: '100%', height: '320px', objectFit: 'cover', display: 'block' }}
              />
            </div>
            <div className="hero-float-stat mono">
              <b>16+</b>
              <span>YEARS RUNNING</span>
            </div>
          </div>
        </div>
      </section>

      {/* STORY */}
      <section id="story">
        <div className="wrap">
          <div className="story-row reveal">
            <div className="story-num mono">OUR&nbsp;STORY</div>
            <div className="story-quote">
              <h2>"We didn't set out to build a hospital. We set out to fix how long people waited for answers."</h2>
              <p className="attr">
                Dr. Imtiaz Karim <span>— Founder, Medical Store</span>
              </p>
            </div>
            <div className="story-side-img">
              <img
                src={hospitalBuildingImg}
                alt="Hospital Clinic Building"
                style={{ width: '220px', height: '260px', objectFit: 'cover', borderRadius: '16px', boxShadow: 'var(--shadow)' }}
              />
            </div>
          </div>
          <div className="story-body reveal">
            <p>
              Medical Store opened in 2010 in a rented two-room space in Dhaka, with one consultant and a promise: no patient waits more than a day for a diagnosis. That promise is still printed on the wall of our original clinic.
            </p>
            <p>
              As word spread, so did the need — first an emergency wing, then a diagnostic lab, then specialist departments one by one, each added only when we had the right doctor for it, never before.
            </p>
            <p>
              In 2023 we launched our patient platform so reports could reach people the moment they were ready, instead of the moment someone had time to print them.
            </p>
            <p>
              Today, the clinic is gone but the wall with that promise on it isn't — it hangs in our main reception, a reminder of why any of this started.
            </p>
          </div>
        </div>
      </section>

      {/* MISSION / VISION / VALUES */}
      <section style={{ background: 'var(--paper-dim)', paddingBottom: '60px' }}>
        <div className="wrap">
          <div className="eyebrow reveal">What Guides Us</div>
          <h2 className="reveal" style={{ fontSize: 'clamp(26px,3vw,34px)', maxWidth: '560px' }}>
            Three ideas behind every department we run
          </h2>
          <div className="num-rows" style={{ marginTop: '40px' }}>
            <div className="num-row reveal">
              <div className="num mono">01</div>
              <h4>Mission</h4>
              <p>
                Make specialist healthcare easy to find, easy to book, and easy to follow up on — for every patient, not just the ones who can afford to wait around.
              </p>
            </div>
            <div className="num-row reveal">
              <div className="num mono">02</div>
              <h4>Vision</h4>
              <p>
                To be the region's most trusted digital-first hospital network, where no one waits days for a report or weeks for a first consultation.
              </p>
            </div>
            <div className="num-row reveal">
              <div className="num mono">03</div>
              <h4>Values</h4>
              <p>
                Transparency with patients about cost and timelines, respect for their time, and a standard of care that doesn't change depending on who's watching.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section style={{ padding: 0 }}>
        <div className="wrap">
          <div className="stats-strip reveal">
            <div className="stat">
              <b>16+</b>
              <span>Years of Service</span>
            </div>
            <div className="stat">
              <b>42+</b>
              <span>Specialist Doctors</span>
            </div>
            <div className="stat">
              <b>18k+</b>
              <span>Patients Treated</span>
            </div>
            <div className="stat">
              <b>8</b>
              <span>Departments</span>
            </div>
          </div>
        </div>
      </section>

      {/* JOURNEY (zig-zag horizontal) */}
      <section>
        <div className="wrap">
          <div className="eyebrow reveal" style={{ justifyContent: 'center', textAlign: 'center', display: 'block' }}>
            Our Journey
          </div>
          <h2 className="reveal" style={{ textAlign: 'center', fontSize: 'clamp(26px,3vw,34px)' }}>
            Milestones since day one
          </h2>
          <div className="journey-track reveal" style={{ marginTop: '60px' }}>
            <div className="journey-line"></div>
            <div className="journey-items">
              <div className="journey-item">
                <div className="journey-card">
                  <div className="journey-year mono">2010</div>
                  <h4>First Clinic Opens</h4>
                  <p>Two consulting rooms, one doctor, one promise.</p>
                </div>
                <div className="journey-dot"></div>
              </div>
              <div className="journey-item">
                <div className="journey-dot"></div>
                <div className="journey-card">
                  <div className="journey-year mono">2015</div>
                  <h4>Emergency Wing Added</h4>
                  <p>24/7 urgent care and an in-house diagnostic lab.</p>
                </div>
              </div>
              <div className="journey-item">
                <div className="journey-card">
                  <div className="journey-year mono">2019</div>
                  <h4>Eight Departments</h4>
                  <p>Cardiology to Gynecology, under one roof.</p>
                </div>
                <div className="journey-dot"></div>
              </div>
              <div className="journey-item">
                <div className="journey-dot"></div>
                <div className="journey-card">
                  <div className="journey-year mono">2023</div>
                  <h4>Platform Launches</h4>
                  <p>Online booking and downloadable test reports.</p>
                </div>
              </div>
              <div className="journey-item">
                <div className="journey-card">
                  <div className="journey-year mono">2026</div>
                  <h4>18,000+ Patients</h4>
                  <p>42+ specialists, still adding one at a time.</p>
                </div>
                <div className="journey-dot"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LEADERSHIP SECTION (Real Images) */}
      <section style={{ background: 'var(--paper-dim)' }}>
        <div className="wrap">
          <div className="eyebrow reveal">Leadership Team</div>
          <h2 className="reveal" style={{ fontSize: 'clamp(26px,3vw,34px)', maxWidth: '560px' }}>
            The people steering Medical Store
          </h2>

          <div className="leadership-cards-grid reveal" style={{ marginTop: '44px' }}>
            {/* Leader 1 */}
            <div className="leader-card">
              <div className="leader-img-box">
                <img
                  src={drImtiazImg}
                  alt="Dr. Imtiaz Karim"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }}
                />
              </div>
              <div className="leader-card-info">
                <span className="leader-role">CHIEF EXECUTIVE OFFICER</span>
                <h4 className="leader-name">Dr. Imtiaz Karim</h4>
              </div>
            </div>

            {/* Leader 2 */}
            <div className="leader-card">
              <div className="leader-img-box">
                <img
                  src={drShabnamImg}
                  alt="Dr. Shabnam Rahman"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }}
                />
              </div>
              <div className="leader-card-info">
                <span className="leader-role">CHIEF MEDICAL DIRECTOR</span>
                <h4 className="leader-name">Dr. Shabnam Rahman</h4>
              </div>
            </div>

            {/* Leader 3 */}
            <div className="leader-card">
              <div className="leader-img-box">
                <img
                  src={rezaulImg}
                  alt="Rezaul Islam"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }}
                />
              </div>
              <div className="leader-card-info">
                <span className="leader-role">HEAD OF NURSING</span>
                <h4 className="leader-name">Rezaul Islam</h4>
              </div>
            </div>

            {/* Leader 4 */}
            <div className="leader-card">
              <div className="leader-img-box">
                <img
                  src={farzanaImg}
                  alt="Farzana Chowdhury"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }}
                />
              </div>
              <div className="leader-card-info">
                <span className="leader-role">CHIEF FINANCIAL OFFICER</span>
                <h4 className="leader-name">Farzana Chowdhury</h4>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ACCREDITATION — marquee */}
      <section style={{ padding: 0 }}>
        <div className="marquee-wrap reveal">
          <div className="marquee">
            <span className="mono">
              <b>✓</b> Nationally Accredited Facility
            </span>
            <span className="mono">
              <b>✓</b> ISO 9001 Certified Care
            </span>
            <span className="mono">
              <b>✓</b> Ministry of Health Registered
            </span>
            <span className="mono">
              <b>✓</b> Data-Secure Patient Records
            </span>
            <span className="mono">
              <b>✓</b> Nationally Accredited Facility
            </span>
            <span className="mono">
              <b>✓</b> ISO 9001 Certified Care
            </span>
            <span className="mono">
              <b>✓</b> Ministry of Health Registered
            </span>
            <span className="mono">
              <b>✓</b> Data-Secure Patient Records
            </span>
          </div>
        </div>
      </section>

      {/* CTA split */}
      <section style={{ paddingTop: '70px' }}>
        <div className="wrap">
          <div className="cta-split reveal">
            <div className="cta-left">
              <div className="eyebrow" style={{ color: 'var(--navy-900)', opacity: 0.7 }}>
                Get Started
              </div>
              <h3>Ready for patient-first care?</h3>
              <p>Book a consultation with any of our 42+ specialists today.</p>
              <Link to="/appointment" className="btn" style={{ background: 'var(--navy-950)', color: '#fff' }}>
                Book Appointment
              </Link>
            </div>
            <div className="cta-right">
              <div className="row">
                <div className="ic">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .3 2 .7 2.9a2 2 0 0 1-.4 2.1L8 10a16 16 0 0 0 6 6l1.3-1.4a2 2 0 0 1 2.1-.4c.9.4 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
                  </svg>
                </div>
                <div>
                  <b>Emergency: 999</b>
                  <span>Front Desk: +880 1234-567890</span>
                </div>
              </div>
              <div className="row">
                <div className="ic">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="m22 6-10 7L2 6" />
                    <path d="M2 6h20v12H2z" />
                  </svg>
                </div>
                <div>
                  <b>info@medicalstore.health</b>
                  <span>We reply within one business day</span>
                </div>
              </div>
              <div className="row">
                <div className="ic">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0 1 18 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <div>
                  <b>House 12, Road 5, Dhaka</b>
                  <span>Sat–Thu, 8:00 AM – 10:00 PM</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
