import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiService, Doctor } from '../services/api';

import doctorsImg1 from '../../image/doctors1.jpeg';

import drFarhan from '../../image/Dr. Farhan Ahmed.jpeg';
import drNusrat from '../../image/Dr. Nusrat Jahan.jpeg';
import drKamal from '../../image/Dr. Kamal Hasan.jpeg';
import drSharmin from '../../image/Dr. Sharmin Akter.jpeg';
import drTanvir from '../../image/Dr. Tanvir.jpeg';
import drAyesha from '../../image/Dr. Ayesha Siddiqua.jpeg';
import drImtiaz from '../../image/Dr. Imtiaz Karim.jpeg';
import drShabnam from '../../image/Dr. Shabnam Rahman.jpeg';

export const DoctorsPage: React.FC = () => {
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('All');

  const fallbackDoctors = [
    { name: 'Dr. Farhan Ahmed', spec: 'Cardiology', exp: '12 Yrs Exp.', rating: '4.9', reviews: '120+', image: drFarhan, chamber: 'Room 302, 3rd Floor', fee: '৳ 1,500', timeSlot: '06:00 PM - 09:00 PM' },
    { name: 'Dr. Nusrat Jahan', spec: 'Pediatrics', exp: '8 Yrs Exp.', rating: '4.8', reviews: '95+', image: drNusrat, chamber: 'Room 205, 2nd Floor', fee: '৳ 1,200', timeSlot: '04:00 PM - 08:00 PM' },
    { name: 'Dr. Kamal Hasan', spec: 'Orthopedics', exp: '15 Yrs Exp.', rating: '4.9', reviews: '140+', image: drKamal, chamber: 'Room 410, 4th Floor', fee: '৳ 1,600', timeSlot: '05:00 PM - 09:00 PM' },
    { name: 'Dr. Sharmin Akter', spec: 'Neurology', exp: '10 Yrs Exp.', rating: '4.9', reviews: '110+', image: drSharmin, chamber: 'Room 308, 3rd Floor', fee: '৳ 1,500', timeSlot: '06:00 PM - 09:30 PM' },
    { name: 'Dr. Tanvir Rahman', spec: 'Diagnostics', exp: '14 Yrs Exp.', rating: '4.7', reviews: '88+', image: drTanvir, chamber: 'Room 102, Ground Floor', fee: '৳ 1,000', timeSlot: '10:00 AM - 02:00 PM' },
    { name: 'Dr. Ayesha Siddiqua', spec: 'Gynecology', exp: '11 Yrs Exp.', rating: '4.9', reviews: '135+', image: drAyesha, chamber: 'Room 214, 2nd Floor', fee: '৳ 1,400', timeSlot: '05:30 PM - 09:00 PM' },
  ];

  const [allDoctors, setAllDoctors] = useState(fallbackDoctors);

  const imageMap: Record<string, string> = {
    'Dr. Farhan Ahmed': drFarhan,
    'Dr. Nusrat Jahan': drNusrat,
    'Dr. Kamal Hasan': drKamal,
    'Dr. Sharmin Akter': drSharmin,
    'Dr. Tanvir Rahman': drTanvir,
    'Dr. Ayesha Siddiqua': drAyesha,
    'Dr. Imtiaz Karim': drImtiaz,
    'Dr. Shabnam Rahman': drShabnam
  };

  useEffect(() => {
    apiService.getDoctors().then((liveDocs: Doctor[]) => {
      if (liveDocs && liveDocs.length > 0) {
        setAllDoctors(
          liveDocs.map((d) => {
            const isCustomImg = d.image && (d.image.startsWith('data:') || d.image.startsWith('http://') || d.image.startsWith('https://'));
            return {
              name: d.name,
              spec: d.dept || d.spec,
              exp: d.exp || '5 Yrs Exp.',
              rating: d.rating || '4.8',
              reviews: '100+',
              image: isCustomImg ? d.image! : (imageMap[d.name] || drFarhan),
              chamber: d.chamber || 'Room 201, 2nd Floor',
              fee: d.fee || '৳ 1,200',
              timeSlot: d.timeSlot || '05:00 PM - 09:00 PM'
            };
          })
        );
      }
    });
  }, []);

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
  }, [allDoctors.length, selectedSpecialty, searchFilter]);

  const specialties = ['All', ...Array.from(new Set(allDoctors.map((d) => d.spec)))];

  const filteredDoctors = allDoctors.filter(doc => {
    const matchesSpec = selectedSpecialty === 'All' || doc.spec === selectedSpecialty;
    const matchesQuery = doc.name.toLowerCase().includes(searchFilter.toLowerCase()) || doc.spec.toLowerCase().includes(searchFilter.toLowerCase());
    return matchesSpec && matchesQuery;
  });

  return (
    <main className="doctors-page-main">
      
      {/* DOCTORS EXCLUSIVE HERO BANNER */}
      <section className="doctors-hero-banner">
        <div className="doc-watermark mono">DOCTORS</div>
        <div className="wrap doc-hero-grid">
          
          {/* LEFT: DOCTOR SPECIFIC TEXT & STATS */}
          <div className="reveal show">
            <div className="eyebrow" style={{ color: 'var(--gold)' }}>
              Board-Certified Medical Consultants
            </div>
            <h1>
              Find &amp; Book Dhaka's <span>Top Specialist Doctors.</span>
            </h1>
            <p className="lead">
              Direct access to 42+ highly credentialed medical consultants across 15+ specialties. View live availability, schedule in-person or video consultations, and receive instant digital serial slips.
            </p>

            <div className="doc-hero-actions">
              <Link to="/appointment" className="btn btn-primary">
                Book Specialist Appointment
              </Link>
              <a href="#doctors-grid" className="btn btn-ghost" style={{ borderColor: 'rgba(255,255,255,0.25)', color: '#fff' }}>
                View All Consultants
              </a>
            </div>

            {/* DOCTOR SPECIFIC STATS */}
            <div className="doc-hero-stats">
              <div className="doc-stat-pill">
                <b>42+</b>
                <span>Specialist Consultants</span>
              </div>
              <div className="doc-stat-pill">
                <b>15+</b>
                <span>Medical Specialties</span>
              </div>
              <div className="doc-stat-pill">
                <b>98.8%</b>
                <span>Patient Satisfaction</span>
              </div>
            </div>
          </div>

          {/* RIGHT: DISTINCTIVE DOCTOR HERO CARD */}
          <div className="reveal show">
            <div className="doc-hero-unique-card">
              <div className="doc-card-glow"></div>
              
              {/* TOP HEADER BADGE */}
              <div className="doc-card-top-header">
                <span className="live-pulse"></span>
                <div>
                  <b>42+ Consultants Active Today</b>
                  <span>Abraham Healthcare Specialist Panel</span>
                </div>
              </div>

              {/* MAIN FEATURED DOCTORS IMAGE 1 */}
              <div style={{ borderRadius: '16px', overflow: 'hidden', margin: '20px 0', border: '1.5px solid rgba(242, 203, 5, 0.35)', boxShadow: '0 10px 24px rgba(0,0,0,0.4)' }}>
                <img
                  src={doctorsImg1}
                  alt="Doctors Panel Main Banner"
                  style={{ width: '100%', height: '210px', objectFit: 'cover', display: 'block' }}
                />
              </div>

              {/* MULTI DOCTOR AVATAR STACK */}
              <div className="doc-avatar-showcase">
                <div className="doc-avatar-ring">
                  <img src={drImtiaz} alt="Dr. Imtiaz Karim" />
                </div>
                <div className="doc-avatar-ring">
                  <img src={drShabnam} alt="Dr. Shabnam Rahman" />
                </div>
                <div className="doc-avatar-ring">
                  <img src={drFarhan} alt="Dr. Farhan Ahmed" />
                </div>
                <div className="doc-avatar-ring">
                  <img src={drSharmin} alt="Dr. Sharmin Akter" />
                </div>
                <div className="doc-avatar-more">+38</div>
              </div>

              {/* FEATURED CONSULTANT SHOWCASE SLIP */}
              <div className="doc-featured-preview">
                <div className="doc-prev-thumb">
                  <img src={drFarhan} alt="Dr. Farhan Ahmed" />
                </div>
                <div className="doc-prev-info">
                  <span className="badge-spec">CARDIOLOGY</span>
                  <h4>Dr. Farhan Ahmed</h4>
                  <p>MBBS, FCPS (Cardiology) · 12 Yrs Exp.</p>
                  <div className="doc-rating-mini">⭐ 4.9 (120+ Verified Patients)</div>
                </div>
              </div>

              {/* FLOATING ACTION BADGE */}
              <div className="doc-float-badge mono">
                <b>INSTANT SERIAL</b>
                <span>Zero Wait Time Confirmation</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* DOCTORS LISTING & SEARCH SECTION */}
      <section id="doctors-grid" style={{ padding: '90px 0', background: 'var(--paper-dim)' }}>
        <div className="wrap">
          <div className="section-head reveal">
            <div className="eyebrow" style={{ justifyContent: 'center' }}>
              Meet Our Consultants
            </div>
            <h2>Specialists You Can Book Directly</h2>
            <p>Select your desired medical specialty or search by doctor's name.</p>
          </div>

          {/* SEARCH & SPECIALTY FILTER TABS */}
          <div className="doc-filter-container reveal" style={{ maxWidth: '780px', margin: '0 auto 48px' }}>
            <div className="search-input-group" style={{ marginBottom: '18px' }}>
              <input
                type="text"
                placeholder="Search doctor by name or specialty (e.g. Dr. Farhan, Cardiology)..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  borderRadius: '16px',
                  border: '1.5px solid var(--line)',
                  fontSize: '15px',
                  outline: 'none',
                  background: '#ffffff',
                  boxShadow: '0 6px 18px rgba(0,0,0,0.04)'
                }}
              />
            </div>

            <div className="doc-specialty-chips">
              {specialties.map((spec) => (
                <button
                  key={spec}
                  className={`spec-chip-btn ${selectedSpecialty === spec ? 'active' : ''}`}
                  onClick={() => setSelectedSpecialty(spec)}
                >
                  {spec}
                </button>
              ))}
            </div>
          </div>

          {/* DOCTORS GRID */}
          <div className="grid-3">
            {filteredDoctors.map((doc, idx) => (
              <div key={idx} className="doctor-card reveal">
                <div className="doctor-img" style={{ position: 'relative' }}>
                  <img
                    src={doc.image}
                    alt={doc.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }}
                  />
                  <span className="doc-chamber-badge">{doc.chamber}</span>
                </div>
                <div className="doctor-body">
                  <h4>{doc.name}</h4>
                  <span className="spec">{doc.spec} · {doc.exp}</span>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-soft)', marginBottom: '4px' }}>
                    {doc.fee} · {doc.timeSlot}
                  </div>
                  <div className="rating">★★★★★ {doc.rating} ({doc.reviews} reviews)</div>
                  <Link to={`/appointment?doctor=${encodeURIComponent(doc.name)}`} className="btn btn-dark btn-sm" style={{ width: '100%' }}>
                    Book Appointment
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BAND */}
      <section style={{ padding: '40px 0 90px', background: 'var(--paper)' }}>
        <div className="wrap">
          <div className="reports-band reveal">
            <div>
              <h3>Need Immediate Emergency Consultation or Ambulance?</h3>
              <p>GPS-dispatched ambulances with paramedics on call 24 hours a day, 7 days a week.</p>
            </div>
            <a href="tel:+880999123456" className="btn btn-primary">
              Call Emergency Hotline 999
            </a>
          </div>
        </div>
      </section>

    </main>
  );
};
