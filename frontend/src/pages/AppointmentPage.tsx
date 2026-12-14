import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AppointmentReceipt } from '../components/AppointmentReceipt';

import drFarhan from '../../image/Dr. Farhan Ahmed.jpeg';
import drNusrat from '../../image/Dr. Nusrat Jahan.jpeg';
import drKamal from '../../image/Dr. Kamal Hasan.jpeg';
import drSharmin from '../../image/Dr. Sharmin Akter.jpeg';
import drTanvir from '../../image/Dr. Tanvir.jpeg';
import drAyesha from '../../image/Dr. Ayesha Siddiqua.jpeg';

interface DoctorInfo {
  name: string;
  spec: string;
  dept: string;
  degrees: string;
  exp: string;
  image: string;
  chamber: string;
  fee: string;
  rating: string;
}

export const AppointmentPage: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [serialNo, setSerialNo] = useState<number>(14);
  const [receiptNo, setReceiptNo] = useState<string>('APT-10001');
  const [loading, setLoading] = useState(false);

  const fallbackDoctors: DoctorInfo[] = [
    {
      name: 'Dr. Farhan Ahmed',
      spec: 'Cardiology',
      dept: 'Cardiology',
      degrees: 'MBBS, FCPS (Cardiology), FACC',
      exp: '12 Yrs Exp.',
      image: drFarhan,
      chamber: 'Room 302, 3rd Floor',
      fee: '৳ 1,500',
      rating: '4.9'
    },
    {
      name: 'Dr. Nusrat Jahan',
      spec: 'Pediatrics',
      dept: 'Pediatrics',
      degrees: 'MBBS, DCH, FCPS (Pediatrics)',
      exp: '8 Yrs Exp.',
      image: drNusrat,
      chamber: 'Room 205, 2nd Floor',
      fee: '৳ 1,200',
      rating: '4.8'
    },
    {
      name: 'Dr. Kamal Hasan',
      spec: 'Orthopedics',
      dept: 'Orthopedics',
      degrees: 'MBBS, MS (Orthopedics), Fellow Trauma (UK)',
      exp: '15 Yrs Exp.',
      image: drKamal,
      chamber: 'Room 410, 4th Floor',
      fee: '৳ 1,600',
      rating: '4.9'
    },
    {
      name: 'Dr. Sharmin Akter',
      spec: 'Neurology',
      dept: 'Neurology',
      degrees: 'MBBS, MD (Neurology), Fellow Stroke',
      exp: '10 Yrs Exp.',
      image: drSharmin,
      chamber: 'Room 308, 3rd Floor',
      fee: '৳ 1,500',
      rating: '4.9'
    },
    {
      name: 'Dr. Tanvir Rahman',
      spec: 'Diagnostics',
      dept: 'Diagnostics',
      degrees: 'MBBS, M.Phil (Radiology & Imaging)',
      exp: '14 Yrs Exp.',
      image: drTanvir,
      chamber: 'Room 102, Ground Floor',
      fee: '৳ 1,000',
      rating: '4.7'
    },
    {
      name: 'Dr. Ayesha Siddiqua',
      spec: 'Gynecology',
      dept: 'Gynecology',
      degrees: 'MBBS, FCPS (OBGYN), MS',
      exp: '11 Yrs Exp.',
      image: drAyesha,
      chamber: 'Room 214, 2nd Floor',
      fee: '৳ 1,400',
      rating: '4.9'
    }
  ];

  const [doctorsList, setDoctorsList] = useState<DoctorInfo[]>(fallbackDoctors);

  useEffect(() => {
    const imageMap: Record<string, string> = {
      'Dr. Farhan Ahmed': drFarhan,
      'Dr. Nusrat Jahan': drNusrat,
      'Dr. Kamal Hasan': drKamal,
      'Dr. Sharmin Akter': drSharmin,
      'Dr. Tanvir Rahman': drTanvir,
      'Dr. Ayesha Siddiqua': drAyesha
    };
    apiService.getDoctors().then((liveDocs) => {
      if (liveDocs && liveDocs.length > 0) {
        setDoctorsList(
          liveDocs.map((d) => {
            const isCustomImg = d.image && (d.image.startsWith('data:') || d.image.startsWith('http://') || d.image.startsWith('https://'));
            return {
              name: d.name,
              spec: d.spec,
              dept: d.dept || d.spec,
              degrees: d.degrees || 'MBBS, FCPS',
              exp: d.exp || '5 Yrs Exp.',
              image: isCustomImg ? d.image! : (imageMap[d.name] || drFarhan),
              chamber: d.chamber || 'Room 201, 2nd Floor',
              fee: d.fee || '৳ 1,200',
              rating: d.rating || '4.8'
            };
          })
        );
      }
    });
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Male',
    phone: '',
    email: '',
    department: 'Cardiology',
    doctorName: 'Dr. Farhan Ahmed',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    time: 'Evening (06:00 PM - 09:00 PM)',
    notes: '',
  });

  // Auto-fill patient details from Patient Portal profile (leave Symptoms empty & mandatory)
  useEffect(() => {
    if (!user) return;
    let savedProfile: { name?: string; age?: string; gender?: string; phone?: string; email?: string } = {};
    try {
      const byId = localStorage.getItem(`ah_patient_profile_${user.id}`);
      const byEmail = user.email ? localStorage.getItem(`ah_patient_profile_email_${user.email.toLowerCase()}`) : null;
      const raw = byId || byEmail;
      if (raw) savedProfile = JSON.parse(raw);
    } catch {
      savedProfile = {};
    }
    setFormData((prev) => ({
      ...prev,
      name: prev.name || savedProfile.name || user.name || '',
      phone: prev.phone || savedProfile.phone || user.phone || '',
      email: prev.email || savedProfile.email || user.email || '',
      age: prev.age || savedProfile.age || '',
      gender: savedProfile.gender || prev.gender
    }));
  }, [user]);

  // URL Query parameter doctor pre-selection
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const docQuery = params.get('doctor');
    if (docQuery) {
      const foundDoc = doctorsList.find(d => d.name.toLowerCase().includes(docQuery.toLowerCase()));
      if (foundDoc) {
        setFormData(prev => ({
          ...prev,
          department: foundDoc.dept,
          doctorName: foundDoc.name
        }));
      }
    }
  }, [location.search, doctorsList]);

  // Find currently selected doctor object for live preview card
  const selectedDoctor = doctorsList.find(d => d.name === formData.doctorName) || doctorsList[0];

  const handleDepartmentChange = (dept: string) => {
    const matchingDoc = doctorsList.find(d => d.dept === dept) || doctorsList[0];
    setFormData({
      ...formData,
      department: dept,
      doctorName: matchingDoc.name
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const created = await apiService.createAppointment({
        patientName: formData.name,
        patientAge: formData.age,
        patientGender: formData.gender,
        phone: formData.phone,
        email: formData.email,
        department: formData.department,
        doctorName: formData.doctorName,
        date: formData.date,
        time: formData.time,
        notes: formData.notes
      });
      setSerialNo(created.serialNo);
      setReceiptNo(created.id);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      setSerialNo(Math.floor(Math.random() * 15) + 10);
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  const handlePrintSlip = () => {
    window.print();
  };

  return (
    <main className="appointment-page-main">
      
      {/* HEADER BANNER */}
      <section className="appointment-hero" style={{ background: 'linear-gradient(145deg, var(--navy-950), var(--navy-900))', padding: '80px 0 60px', color: '#ffffff' }}>
        <div className="wrap">
          <div style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto' }}>
            <span className="eyebrow" style={{ color: 'var(--gold)', justifyContent: 'center' }}>
              Online Doctor Booking Portal
            </span>
            <h1 style={{ color: '#ffffff', fontSize: 'clamp(34px, 4.5vw, 48px)', marginTop: '10px' }}>
              Schedule Your Visit <span style={{ color: 'var(--gold)' }}>With Zero Wait Time.</span>
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '16px', marginTop: '16px', lineHeight: '1.6' }}>
              Select your department, choose your preferred consultant doctor, pick your convenient time slot, and receive instant digital serial slip confirmation.
            </p>
          </div>
        </div>
      </section>

      {/* MAIN BOOKING PANEL SECTION */}
      <section style={{ padding: '80px 0', background: 'var(--paper-dim)' }}>
        <div className="wrap">
          
          {submitted ? (
            <AppointmentReceipt
              receiptNo={receiptNo}
              serialNo={serialNo}
              patientName={formData.name}
              patientAge={formData.age}
              patientGender={formData.gender}
              phone={formData.phone}
              email={formData.email}
              doctorName={selectedDoctor.name}
              department={selectedDoctor.dept}
              chamber={selectedDoctor.chamber}
              date={formData.date}
              time={formData.time}
              notes={formData.notes}
              consultationFee={parseInt(selectedDoctor.fee.replace(/[^\d]/g, ''), 10) || 1500}
              registrationFee={200}
              paidAmount={0}
              onBookAnother={() => setSubmitted(false)}
            />
          ) : (
            /* 2-COLUMN BOOKING INTERFACE */
            <div style={{ display: 'grid', gridTemplateColumns: '0.9fr 1.25fr', gap: '40px', alignItems: 'stretch' }}>
              
              {/* LEFT: LIVE SELECTED DOCTOR CARD & CHAMBER PREVIEW */}
              <div style={{ background: 'var(--navy-900)', color: '#ffffff', borderRadius: '24px', padding: '36px 32px', boxShadow: 'var(--shadow)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <span className="eyebrow" style={{ color: 'var(--gold)' }}>Selected Doctor Preview</span>
                  
                  {/* DOCTOR PHOTO & DEGREES */}
                  <div style={{ display: 'flex', gap: '20px', alignItems: 'center', margin: '24px 0 20px' }}>
                    <div style={{ width: '90px', height: '90px', borderRadius: '20px', overflow: 'hidden', border: '2.5px solid var(--gold)', flexShrink: 0 }}>
                      <img src={selectedDoctor.image} alt={selectedDoctor.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '20px', color: '#ffffff', margin: 0 }}>{selectedDoctor.name}</h3>
                      <span style={{ fontSize: '12.5px', color: 'var(--gold)', fontWeight: 700, display: 'block', marginTop: '2px' }}>{selectedDoctor.dept} Specialist</span>
                      <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.65)', display: 'block', marginTop: '4px' }}>{selectedDoctor.degrees}</span>
                    </div>
                  </div>

                  {/* CHAMBER DETAILS LIST */}
                  <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '16px', padding: '20px', display: 'grid', gap: '14px', margin: '20px 0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px' }}>
                      <span style={{ color: 'rgba(255,255,255,0.65)' }}>Chamber Room:</span>
                      <b style={{ color: '#ffffff' }}>{selectedDoctor.chamber}</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px' }}>
                      <span style={{ color: 'rgba(255,255,255,0.65)' }}>Experience:</span>
                      <b style={{ color: '#ffffff' }}>{selectedDoctor.exp}</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px' }}>
                      <span style={{ color: 'rgba(255,255,255,0.65)' }}>Consultation Fee:</span>
                      <b style={{ color: 'var(--gold)' }}>{selectedDoctor.fee}</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px' }}>
                      <span style={{ color: 'rgba(255,255,255,0.65)' }}>Patient Rating:</span>
                      <b style={{ color: '#ffffff' }}>★★★★★ {selectedDoctor.rating}</b>
                    </div>
                  </div>
                </div>

                {/* ADVANTAGE BADGE */}
                <div style={{ background: 'rgba(242, 203, 5, 0.12)', border: '1px dashed var(--gold)', borderRadius: '14px', padding: '14px 18px', fontSize: '12.5px', color: 'rgba(255,255,255,0.85)' }}>
                  <b>Instant Serial Slip:</b> Your serial slip will be issued immediately upon submitting patient details.
                </div>

              </div>

              {/* RIGHT: FORM FOR PATIENT APPOINTMENT DETAILS (PREVIOUS DESIGN) */}
              <div style={{ background: '#ffffff', borderRadius: '24px', padding: '40px 36px', boxShadow: 'var(--shadow)', border: '1px solid var(--line)' }}>
                <div style={{ marginBottom: '28px' }}>
                  <h3 style={{ fontSize: '24px', color: 'var(--navy-900)' }}>Fill Patient Details</h3>
                  <p style={{ fontSize: '14px', color: 'var(--ink-soft)', marginTop: '4px' }}>Complete the form below to reserve your doctor serial slip.</p>
                </div>

                <form onSubmit={handleSubmit}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                    
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Full Patient Name *</label>
                      <input
                        type="text"
                        placeholder="Enter patient full name"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Age (Years) *</label>
                      <input
                        type="number"
                        min={0}
                        max={120}
                        placeholder="e.g. 34"
                        required
                        value={formData.age}
                        onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Gender *</label>
                      <select
                        required
                        value={formData.gender}
                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)', cursor: 'pointer' }}
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Phone Number *</label>
                      <input
                        type="tel"
                        placeholder="017XX-XXXXXX"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Email Address (Optional)</label>
                      <input
                        type="email"
                        placeholder="Enter email for digital slip"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Select Department *</label>
                      <select
                        required
                        value={formData.department}
                        onChange={(e) => handleDepartmentChange(e.target.value)}
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)', cursor: 'pointer' }}
                      >
                        <option value="Cardiology">Cardiology</option>
                        <option value="Neurology">Neurology</option>
                        <option value="Orthopedics">Orthopedics</option>
                        <option value="Pediatrics">Pediatrics</option>
                        <option value="Gynecology">Gynecology</option>
                        <option value="Diagnostics">Diagnostics</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Select Specialist Doctor *</label>
                      <select
                        required
                        value={formData.doctorName}
                        onChange={(e) => setFormData({ ...formData, doctorName: e.target.value })}
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)', cursor: 'pointer' }}
                      >
                        {doctorsList.map((doc, idx) => (
                          <option key={idx} value={doc.name}>
                            {doc.name} ({doc.spec})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Preferred Date *</label>
                      <input
                        type="date"
                        required
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Preferred Time Slot *</label>
                      <select
                        required
                        value={formData.time}
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)', cursor: 'pointer' }}
                      >
                        <option value="Morning (09:00 AM - 12:00 PM)">Morning (09:00 AM - 12:00 PM)</option>
                        <option value="Afternoon (02:00 PM - 05:00 PM)">Afternoon (02:00 PM - 05:00 PM)</option>
                        <option value="Evening (06:00 PM - 09:00 PM)">Evening (06:00 PM - 09:00 PM)</option>
                      </select>
                    </div>

                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy-900)', marginBottom: '6px' }}>Symptoms / Reason for Visit * (Mandatory)</label>
                      <textarea
                        rows={3}
                        required
                        placeholder="Describe briefly your symptoms or reason for visit..."
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        style={{ width: '100%', padding: '13px 16px', borderRadius: '12px', border: '1px solid var(--line)', outline: 'none', fontSize: '14.5px', background: 'var(--paper-dim)', resize: 'vertical' }}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '24px', padding: '15px', fontSize: '15.5px', fontWeight: 700 }}
                  >
                    Confirm &amp; Issue Serial Slip
                  </button>
                </form>
              </div>

            </div>
          )}

        </div>
      </section>

      {/* WHY BOOK ONLINE HIGHLIGHTS */}
      <section style={{ padding: '70px 0 90px', background: 'var(--paper)' }}>
        <div className="wrap">
          <div className="section-head reveal show">
            <div className="eyebrow" style={{ justifyContent: 'center' }}>
              Smart Hospital Advantages
            </div>
            <h2>Why Book Appointments Online?</h2>
          </div>

          <div className="grid-3" style={{ marginTop: '40px' }}>
            <div className="card" style={{ padding: '30px', borderRadius: '20px', background: '#ffffff', border: '1px solid var(--line)', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(242, 203, 5, 0.15)', color: 'var(--gold-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 800, marginBottom: '16px' }}>
                ⚡
              </div>
              <h4 style={{ fontSize: '18px', color: 'var(--navy-900)', marginBottom: '8px' }}>Instant Serial Ticket</h4>
              <p style={{ fontSize: '13.5px', color: 'var(--ink-soft)', lineHeight: '1.6', margin: 0 }}>Get a confirmed chamber serial number immediately without standing in reception queues.</p>
            </div>

            <div className="card" style={{ padding: '30px', borderRadius: '20px', background: '#ffffff', border: '1px solid var(--line)', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(242, 203, 5, 0.15)', color: 'var(--gold-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 800, marginBottom: '16px' }}>
                📱
              </div>
              <h4 style={{ fontSize: '18px', color: 'var(--navy-900)', marginBottom: '8px' }}>SMS Reminder</h4>
              <p style={{ fontSize: '13.5px', color: 'var(--ink-soft)', lineHeight: '1.6', margin: 0 }}>Receive automated SMS notification prior to doctor arrival and live chamber status updates.</p>
            </div>

            <div className="card" style={{ padding: '30px', borderRadius: '20px', background: '#ffffff', border: '1px solid var(--line)', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(242, 203, 5, 0.15)', color: 'var(--gold-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 800, marginBottom: '16px' }}>
                🏆
              </div>
              <h4 style={{ fontSize: '18px', color: 'var(--navy-900)', marginBottom: '8px' }}>Top Specialist Panel</h4>
              <p style={{ fontSize: '13.5px', color: 'var(--ink-soft)', lineHeight: '1.6', margin: 0 }}>Direct consultation with senior MBBS & FCPS consultant doctors matched to your health needs.</p>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
};
