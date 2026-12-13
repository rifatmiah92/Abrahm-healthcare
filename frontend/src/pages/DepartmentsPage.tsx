import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiService, WardItem } from '../services/api';

import hospitalImg from '../../image/hospital.jpeg';
import emergencyDeptImg from '../../image/Emergency Care.jpeg';
import pediatricDeptImg from '../../image/Pediatric Dept..jpeg';
import cardiologyDeptImg from '../../image/Cardiology.jpeg';
import neurologyDeptImg from '../../image/Neurology.jpeg';
import orthopedicsDeptImg from '../../image/Orthopedics.jpeg';
import dentalDeptImg from '../../image/Dental Care.jpeg';
import gynecologyDeptImg from '../../image/Gynecology.jpeg';
import diagnosticsDeptImg from '../../image/Diagnostics & Labs.jpeg';

interface DepartmentItem {
  name: string;
  group: 'Critical Care' | 'Specialist Clinics' | 'Diagnostics';
  tag: string;
  floor: string;
  desc: string;
  img: string;
}

export const DepartmentsPage: React.FC = () => {
  const [activeGroup, setActiveGroup] = useState<string>('All');
  const [search, setSearch] = useState<string>('');
  const [wards, setWards] = useState<WardItem[]>([]);
  const [selectedWard, setSelectedWard] = useState<WardItem | null>(null);
  const [bedPatientName, setBedPatientName] = useState('');
  const [bedPatientPhone, setBedPatientPhone] = useState('');
  const [bedDate, setBedDate] = useState(new Date().toISOString().split('T')[0]);
  const [bedNotes, setBedNotes] = useState('');
  const [bedError, setBedError] = useState('');
  const [bedSubmitting, setBedSubmitting] = useState(false);
  const [bedConfirmed, setBedConfirmed] = useState<{
    id: string;
    serialNo: number;
    wardName: string;
    floor: string;
    patientName: string;
    phone: string;
    date: string;
  } | null>(null);

  useEffect(() => {
    apiService.getWards().then((data) => {
      if (data.length > 0) setWards(data);
    });
  }, []);

  const handleBookBed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWard) return;
    const name = bedPatientName.trim();
    const phone = bedPatientPhone.trim();
    if (!name) {
      setBedError('Please enter patient name.');
      return;
    }
    if (!/^01\d{9}$/.test(phone)) {
      setBedError('Enter an 11-digit mobile number starting with 01.');
      return;
    }
    setBedSubmitting(true);
    setBedError('');
    try {
      const created = await apiService.createAppointment({
        patientName: name,
        phone,
        email: '',
        department: selectedWard.name,
        doctorName: selectedWard.incharge,
        date: bedDate,
        time: 'Bed Reservation',
        notes: `[BED BOOKING - ${selectedWard.id} / ${selectedWard.floor}] ${bedNotes}`.trim()
      });
      setBedConfirmed({
        id: created.id,
        serialNo: created.serialNo,
        wardName: selectedWard.name,
        floor: selectedWard.floor,
        patientName: name,
        phone,
        date: bedDate
      });
      setSelectedWard(null);
      setBedPatientName('');
      setBedPatientPhone('');
      setBedNotes('');
    } finally {
      setBedSubmitting(false);
    }
  };

  const departmentsList: DepartmentItem[] = [
    {
      name: 'Emergency Care',
      group: 'Critical Care',
      tag: 'Open 24/7',
      floor: 'Ground Floor, Trauma Wing',
      desc: 'Dedicated critical care, trauma resuscitation & 24/7 ambulance triage unit.',
      img: emergencyDeptImg
    },
    {
      name: 'Pediatric Dept.',
      group: 'Specialist Clinics',
      tag: 'Newborn to teen',
      floor: '2nd Floor, East Wing',
      desc: 'Child & newborn health, neonatal ICU (NICU), growth tracking & vaccination.',
      img: pediatricDeptImg
    },
    {
      name: 'Cardiology',
      group: 'Specialist Clinics',
      tag: 'Heart & vascular',
      floor: '3rd Floor, Heart Center',
      desc: 'Advanced ECG, Echo, Cath-lab angiography & interventional heart treatment.',
      img: cardiologyDeptImg
    },
    {
      name: 'Neurology',
      group: 'Specialist Clinics',
      tag: 'Brain & nerves',
      floor: '3rd Floor, Neuro Wing',
      desc: 'Comprehensive stroke management, EEG, epilepsy & neurosurgery care.',
      img: neurologyDeptImg
    },
    {
      name: 'Orthopedics',
      group: 'Specialist Clinics',
      tag: 'Bone & joint',
      floor: '4th Floor, Ortho Wing',
      desc: 'Joint replacement, arthroscopy, spine surgery & trauma physiotherapy.',
      img: orthopedicsDeptImg
    },
    {
      name: 'Dental Care',
      group: 'Specialist Clinics',
      tag: 'Oral health',
      floor: '1st Floor, Dental Suite',
      desc: 'Cosmetic dentistry, painless root canal, implants & oral surgery.',
      img: dentalDeptImg
    },
    {
      name: 'Gynecology',
      group: 'Specialist Clinics',
      tag: "Women's health",
      floor: '2nd Floor, Maternity Wing',
      desc: 'Maternity care, 4D prenatal screening, painless delivery & women health.',
      img: gynecologyDeptImg
    },
    {
      name: 'Diagnostics & Labs',
      group: 'Diagnostics',
      tag: 'High Precision',
      floor: 'Ground & 1st Floor',
      desc: 'Automated pathology, 1.5T MRI, multi-slice CT Scan & 4D Ultrasound.',
      img: diagnosticsDeptImg
    }
  ];

  const groups = ['All', 'Critical Care', 'Specialist Clinics', 'Diagnostics'];

  const filtered = departmentsList.filter((d) => {
    const matchGroup = activeGroup === 'All' || d.group === activeGroup;
    const q = search.toLowerCase();
    const matchSearch = !q || d.name.toLowerCase().includes(q) || d.desc.toLowerCase().includes(q);
    return matchGroup && matchSearch;
  });

  return (
    <main>
      {/* DEDICATED DEPARTMENTS HERO */}
      <section style={{ background: 'linear-gradient(145deg, var(--navy-950) 0%, var(--navy-900) 100%)', padding: '72px 0 64px', color: '#ffffff', position: 'relative', overflow: 'hidden' }}>
        <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px', alignItems: 'center' }}>
          <div>
            <div className="eyebrow" style={{ color: 'var(--gold)' }}>
              8 Specialized Clinical Wings
            </div>
            <h1 style={{ color: '#ffffff', fontSize: 'clamp(34px, 4.3vw, 50px)', marginTop: '10px', lineHeight: 1.1 }}>
              Medical <span style={{ color: 'var(--gold)' }}>Departments</span> Built Around Every Stage of Life
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.74)', fontSize: '16px', marginTop: '16px', lineHeight: '1.65', maxWidth: '520px' }}>
              Explore our eight specialized hospital departments, locate consultant chambers by floor, and book an appointment directly with the right specialist.
            </p>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '26px' }}>
              <Link to="/appointment" className="btn btn-primary">
                Book Consultant Visit
              </Link>
              <Link to="/doctors" className="btn btn-ghost" style={{ borderColor: 'rgba(255,255,255,0.28)', color: '#ffffff' }}>
                Meet Our Specialists
              </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginTop: '30px', maxWidth: '480px' }}>
              <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', padding: '12px 14px' }}>
                <b style={{ display: 'block', fontSize: '22px', color: 'var(--gold)', fontFamily: 'Outfit, sans-serif' }}>8+</b>
                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>Clinical Wings</span>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', padding: '12px 14px' }}>
                <b style={{ display: 'block', fontSize: '22px', color: 'var(--gold)', fontFamily: 'Outfit, sans-serif' }}>42+</b>
                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>Consultants</span>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '14px', padding: '12px 14px' }}>
                <b style={{ display: 'block', fontSize: '22px', color: 'var(--gold)', fontFamily: 'Outfit, sans-serif' }}>24/7</b>
                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>Trauma &amp; ICU</span>
              </div>
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(242, 203, 5, 0.28)', borderRadius: '24px', padding: '20px', boxShadow: '0 24px 60px rgba(0,0,0,0.35)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', fontWeight: 700, color: '#ffffff' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 10px #22c55e' }} />
                Multi-Specialty Campus Active
              </span>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--gold)', background: 'rgba(242,203,5,0.14)', padding: '4px 10px', borderRadius: '999px' }}>
                Gulshan-2, Dhaka
              </span>
            </div>
            <div style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)' }}>
              <img src={hospitalImg} alt="Abraham Healthcare Campus" style={{ width: '100%', height: '250px', objectFit: 'cover', display: 'block' }} />
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '14px' }}>
              {['Heart Center', 'Neuro Wing', 'NICU & Pediatrics', 'Trauma ER', 'Imaging Suite'].map((tag) => (
                <span key={tag} style={{ fontSize: '11.5px', fontWeight: 600, color: 'rgba(255,255,255,0.85)', background: 'rgba(255,255,255,0.08)', padding: '5px 11px', borderRadius: '999px' }}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FILTER BAR & DEPARTMENT CARDS */}
      <section style={{ background: 'var(--paper-dim)', padding: '64px 0 90px' }}>
        <div className="wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '32px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {groups.map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setActiveGroup(grp)}
                  style={{
                    padding: '9px 18px',
                    borderRadius: '999px',
                    border: activeGroup === grp ? '1px solid var(--navy-900)' : '1px solid var(--line)',
                    background: activeGroup === grp ? 'var(--navy-900)' : '#ffffff',
                    color: activeGroup === grp ? 'var(--gold)' : 'var(--navy-900)',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {grp}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="Search departments..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: '10px 16px', borderRadius: '12px', border: '1px solid var(--line)', fontSize: '14px', minWidth: '240px', background: '#ffffff', outline: 'none' }}
            />
          </div>

          <div className="dept-image-cards-grid">
            {filtered.map((dept, index) => (
              <div key={index} className="dept-img-card reveal show">
                <div className="dept-card-media">
                  <img src={dept.img} alt={dept.name} />
                  <span className="dept-tag-badge">{dept.tag}</span>
                </div>
                <div className="dept-card-info">
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--gold-deep)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '4px' }}>
                    {dept.floor}
                  </span>
                  <h4>{dept.name}</h4>
                  <p>{dept.desc}</p>
                  <div className="dept-card-action" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px' }}>
                    <Link to="/appointment" className="btn btn-dark btn-sm">
                      Book Visit →
                    </Link>
                    <Link to="/doctors" className="btn btn-ghost btn-sm">
                      Doctors
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {wards.length > 0 && (
        <section style={{ background: '#ffffff', padding: '56px 0 72px', borderTop: '1px solid var(--line)' }}>
          <div className="wrap">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
              <div>
                <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--gold-deep)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Real-Time Hospital Capacity
                </span>
                <h2 style={{ fontSize: '28px', color: 'var(--navy-900)', margin: '6px 0 0' }}>Live Ward &amp; Bed Availability</h2>
              </div>
              <span style={{ fontSize: '13px', color: 'var(--ink-soft)' }}>
                Total Free Beds: <strong style={{ color: '#15803D' }}>{wards.reduce((s, w) => s + (w.total - w.occupied), 0)}</strong> / {wards.reduce((s, w) => s + w.total, 0)}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              {wards.map((w) => {
                const free = Math.max(0, w.total - w.occupied);
                const pct = Math.round((w.occupied / w.total) * 100);
                return (
                  <div key={w.id} style={{ border: '1px solid var(--line)', borderRadius: '14px', padding: '16px 18px', background: 'var(--paper-dim)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <strong style={{ color: 'var(--navy-900)', fontSize: '15px' }}>{w.name}</strong>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: free > 0 ? '#15803D' : '#B91C1C' }}>
                        {free} free
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--ink-soft)', marginBottom: '10px' }}>{w.floor} · In-charge: {w.incharge}</div>
                    <div style={{ height: '7px', background: '#E2E8F0', borderRadius: '999px', overflow: 'hidden', marginBottom: '12px' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: pct >= 90 ? '#B91C1C' : 'var(--navy-900)', borderRadius: '999px' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', color: 'var(--ink-soft)' }}>{w.occupied}/{w.total} occupied</span>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={free === 0}
                        onClick={() => {
                          setSelectedWard(w);
                          setBedError('');
                        }}
                      >
                        {free > 0 ? 'Book Bed' : 'Ward Full'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* RESERVE WARD BED MODAL */}
      {selectedWard && (
        <div role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, background: 'rgba(6,17,36,0.65)', zIndex: 9999, display: 'grid', placeItems: 'center', padding: '16px' }}>
          <form onSubmit={handleBookBed} style={{ background: '#fff', borderRadius: '18px', width: 'min(480px, 100%)', padding: '24px' }}>
            <h3 style={{ margin: '0 0 6px', fontSize: '20px', color: 'var(--navy-900)' }}>Reserve Bed — {selectedWard.name}</h3>
            <p style={{ margin: '0 0 14px', fontSize: '13.5px', color: 'var(--ink-soft)' }}>
              {selectedWard.floor} · {Math.max(0, selectedWard.total - selectedWard.occupied)} beds currently available
            </p>
            <div style={{ display: 'grid', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>Patient Full Name *</label>
                <input type="text" required value={bedPatientName} onChange={(e) => setBedPatientName(e.target.value)} placeholder="Enter patient name" style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid var(--line)' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>Mobile Number *</label>
                  <input type="tel" required value={bedPatientPhone} onChange={(e) => setBedPatientPhone(e.target.value)} placeholder="01XXXXXXXXX" style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid var(--line)' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>Admission Date</label>
                  <input type="date" required value={bedDate} onChange={(e) => setBedDate(e.target.value)} style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid var(--line)' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>Attendant / Clinical Notes</label>
                <textarea rows={2} value={bedNotes} onChange={(e) => setBedNotes(e.target.value)} placeholder="Emergency condition, oxygen requirement, or cabin preference..." style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid var(--line)' }} />
              </div>
            </div>
            {bedError && <div style={{ color: '#B91C1C', fontSize: '13px', fontWeight: 600, marginTop: '8px' }}>{bedError}</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setSelectedWard(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={bedSubmitting}>
                {bedSubmitting ? 'Reserving...' : 'Confirm Bed Request'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* BED RESERVATION CONFIRMED MODAL */}
      {bedConfirmed && (
        <div role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, background: 'rgba(6,17,36,0.65)', zIndex: 9999, display: 'grid', placeItems: 'center', padding: '16px' }}>
          <div style={{ background: '#fff', borderRadius: '18px', width: 'min(460px, 100%)', padding: '26px', textAlign: 'center' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#DCFCE7', color: '#166534', display: 'grid', placeItems: 'center', fontSize: '26px', margin: '0 auto 12px' }}>✓</div>
            <h3 style={{ margin: '0 0 6px', color: 'var(--navy-900)' }}>Bed Reservation Submitted</h3>
            <span style={{ display: 'inline-block', background: '#0B1B36', color: '#F2CB05', fontWeight: 800, padding: '4px 14px', borderRadius: '999px', fontSize: '13px', marginBottom: '12px' }}>
              {bedConfirmed.id} · Serial #{bedConfirmed.serialNo}
            </span>
            <div style={{ background: '#F8FAFC', borderRadius: '12px', padding: '12px 14px', textAlign: 'left', fontSize: '14px', border: '1px solid var(--line)' }}>
              <div><strong>Patient:</strong> {bedConfirmed.patientName} ({bedConfirmed.phone})</div>
              <div><strong>Ward:</strong> {bedConfirmed.wardName}</div>
              <div><strong>Location:</strong> {bedConfirmed.floor}</div>
              <div><strong>Admission Date:</strong> {bedConfirmed.date}</div>
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--ink-soft)', marginTop: '10px' }}>
              Our admission desk will contact you shortly to finalize bed allocation.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '14px' }}>
              <button type="button" className="btn btn-ghost" onClick={() => window.print()}>Print Slip</button>
              <button type="button" className="btn btn-primary" onClick={() => setBedConfirmed(null)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
