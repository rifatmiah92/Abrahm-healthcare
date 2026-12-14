import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiService, Doctor } from '../../services/api';

import drFarhan from '../../../image/Dr. Farhan Ahmed.jpeg';
import drNusrat from '../../../image/Dr. Nusrat Jahan.jpeg';
import drKamal from '../../../image/Dr. Kamal Hasan.jpeg';
import drSharmin from '../../../image/Dr. Sharmin Akter.jpeg';
import drTanvir from '../../../image/Dr. Tanvir.jpeg';
import drAyesha from '../../../image/Dr. Ayesha Siddiqua.jpeg';
import drImtiaz from '../../../image/Dr. Imtiaz Karim.jpeg';
import drShabnam from '../../../image/Dr. Shabnam Rahman.jpeg';

const IMAGE_MAP: Record<string, string> = {
  'Dr. Farhan Ahmed': drFarhan,
  'Dr. Nusrat Jahan': drNusrat,
  'Dr. Kamal Hasan': drKamal,
  'Dr. Sharmin Akter': drSharmin,
  'Dr. Tanvir Rahman': drTanvir,
  'Dr. Ayesha Siddiqua': drAyesha,
  'Dr. Imtiaz Karim': drImtiaz,
  'Dr. Shabnam Rahman': drShabnam
};

const INITIAL_HOME_DOCTORS = [
  { name: 'Dr. Farhan Ahmed', spec: 'Cardiology', exp: '12 Yrs Exp.', rating: '4.9', reviews: '120+ reviews', image: drFarhan },
  { name: 'Dr. Nusrat Jahan', spec: 'Pediatrics', exp: '8 Yrs Exp.', rating: '4.8', reviews: '95+ reviews', image: drNusrat },
  { name: 'Dr. Kamal Hasan', spec: 'Orthopedics', exp: '15 Yrs Exp.', rating: '4.9', reviews: '140+ reviews', image: drKamal }
];

export const Doctors: React.FC = () => {
  const [featuredDoctors, setFeaturedDoctors] = useState(INITIAL_HOME_DOCTORS);

  useEffect(() => {
    apiService.getDoctors().then((liveDocs: Doctor[]) => {
      if (liveDocs && liveDocs.length > 0) {
        setFeaturedDoctors(
          liveDocs.map((d) => {
            const isCustomImg = d.image && (d.image.startsWith('data:') || d.image.startsWith('http://') || d.image.startsWith('https://'));
            return {
              name: d.name,
              spec: d.dept || d.spec,
              exp: d.exp || '5 Yrs Exp.',
              rating: d.rating || '4.8',
              reviews: '100+ reviews',
              image: isCustomImg ? d.image! : (IMAGE_MAP[d.name] || drFarhan)
            };
          })
        );
      }
    });
  }, []);

  return (
    <section id="doctors" style={{ background: 'var(--paper-dim)' }}>
      <div className="wrap">
        <div className="section-head reveal">
          <div className="eyebrow" style={{ justifyContent: 'center' }}>
            Meet Our Consultants
          </div>
          <h2>Top Medical Specialists</h2>
          <p>Browse doctor profiles, availability schedules, and book direct consultations.</p>
        </div>
        <div className="grid-3">
          {featuredDoctors.map((doc) => (
            <div className="doctor-card reveal show" key={doc.name}>
              <div className="doctor-img">
                <img src={doc.image} alt={doc.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }} />
              </div>
              <div className="doctor-body">
                <h4>{doc.name}</h4>
                <span className="spec">{doc.spec} · {doc.exp}</span>
                <div className="rating">★★★★★ {doc.rating} ({doc.reviews})</div>
                <Link to="/appointment" className="btn btn-dark btn-sm">Book Appointment</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
