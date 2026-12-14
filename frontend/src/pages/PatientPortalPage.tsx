import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  apiService,
  Appointment,
  Doctor,
  HospitalProfile,
  PrescriptionItem,
  ReportItem
} from '../services/api';
import { LabTestReceipt } from '../components/LabTestReceipt';
import { LabReportView } from '../components/LabReportView';
import { PatientDocumentModal, PatientDocKind } from '../components/PatientDocumentModal';
import logoImg from '../../image/logo1.png';

type PortalTab = 'home' | 'appts' | 'rx' | 'labs' | 'bills' | 'rec' | 'docs' | 'prof';

interface DoseItem {
  t: string;
  n: string;
  h: string;
  x: boolean;
}

interface BillItem {
  id: string;
  d: string;
  n: string;
  a: number;
  p: number;
  pay: [string, string, number][];
}

const INITIAL_DOSES: DoseItem[] = [
  { t: 'Morning', n: 'Tab. Metformin 500 mg', h: 'After breakfast', x: false },
  { t: 'Morning', n: 'Cap. Omeprazole 20 mg', h: '30 minutes before breakfast', x: true },
  { t: 'Lunch', n: 'Tab. Vitamin B-complex', h: 'After lunch', x: false },
  { t: 'Night', n: 'Tab. Metformin 500 mg', h: 'After dinner', x: false },
  { t: 'Night', n: 'Tab. Atorvastatin 10 mg', h: 'After dinner', x: false },
  { t: 'Night', n: 'Tab. Amlodipine 5 mg', h: 'At bedtime', x: false }
];

const SAMPLE_RX: PrescriptionItem[] = [
  {
    id: 'RX-0412',
    patientName: 'Tanvir Rahman',
    patientId: 'USR-PATIENT-01',
    patientAge: '38',
    patientSex: 'Male',
    doctorName: 'Dr. Farhan Ahmed',
    doctorDept: 'Cardiology',
    complaints: ['Frequent urination, 2 weeks', 'Mild tingling in both feet', 'Fatigue'],
    vitals: { bp: '138/88 mmHg', pulse: '76 /min', temp: '98.4 °F', weight: '72 kg', spo2: '98 %' },
    diagnosis: ['Type 2 diabetes mellitus', 'Hypertension, stage 1'],
    allergies: 'Penicillin',
    investigations: ['HbA1c', 'Fasting and 2-hr ABF blood sugar', 'Serum creatinine', 'Lipid profile'],
    meds: [
      { medicine: 'Tab. Metformin 500 mg', frequency: '1 + 0 + 1', dose: 'After meal', days: '30 days' },
      { medicine: 'Tab. Amlodipine 5 mg', frequency: '0 + 0 + 1', dose: 'At night', days: '30 days' },
      { medicine: 'Tab. Atorvastatin 10 mg', frequency: '0 + 0 + 1', dose: 'After dinner', days: '30 days' },
      { medicine: 'Cap. Omeprazole 20 mg', frequency: '1 + 0 + 0', dose: '30 min before breakfast', days: '14 days' },
      { medicine: 'Tab. Vitamin B-complex', frequency: '0 + 1 + 0', dose: 'After lunch', days: '30 days' }
    ],
    advice: [
      'Avoid sugar and sweets. Take small, frequent meals.',
      'Walk for 30 minutes daily.',
      'Check your feet daily. Do not walk barefoot.',
      'Reduce salt in food.'
    ],
    followUp: 'After 2 weeks, with all test reports. Next visit: 27 Dec 2026',
    date: '13 Dec 2026'
  },
  {
    id: 'RX-0371',
    patientName: 'Tanvir Rahman',
    patientId: 'USR-PATIENT-01',
    patientAge: '38',
    patientSex: 'Male',
    doctorName: 'Dr. Nusrat Jahan',
    doctorDept: 'Medicine',
    complaints: ['Fever for 3 days', 'Body ache'],
    vitals: { bp: '122/80 mmHg', pulse: '84 /min', temp: '101.2 °F', weight: '72 kg', spo2: '98 %' },
    diagnosis: ['Seasonal viral fever'],
    allergies: 'Penicillin',
    investigations: ['CBC', 'Dengue NS1'],
    meds: [
      { medicine: 'Tab. Paracetamol 500 mg', frequency: '1 + 1 + 1', dose: 'After meal', days: '3 days' },
      { medicine: 'Tab. Fexofenadine 120 mg', frequency: '0 + 0 + 1', dose: 'At night', days: '5 days' }
    ],
    advice: ['Drink plenty of fluids.', 'Rest for two days.'],
    followUp: 'Only if fever lasts beyond 3 days',
    date: '29 Nov 2026'
  }
];

const INITIAL_BILLS: BillItem[] = [
  { id: 'INV-24130', d: '13 Dec 2026', n: 'Lab tests: HbA1c, Lipid profile', a: 2100, p: 0, pay: [] },
  { id: 'INV-24112', d: '13 Dec 2026', n: 'Consultation, Dr. Farhan Ahmed', a: 1500, p: 1500, pay: [['13 Dec', 'Cash', 1500]] },
  { id: 'INV-24081', d: '09 Dec 2026', n: 'Observation stay, Medicine ward (8 – 9 Dec)', a: 68500, p: 30000, pay: [['08 Dec', 'bKash', 30000]] }
];

const VITALS_HISTORY = [
  { d: '22 Aug', bp: '150/94', hr: 82, wt: 74 },
  { d: '15 Nov', bp: '146/92', hr: 80, wt: 73 },
  { d: '29 Nov', bp: '142/90', hr: 78, wt: 72.5 },
  { d: '13 Dec', bp: '138/88', hr: 76, wt: 72 }
];

const PAST_VISITS = [
  { dr: 'Dr. Farhan Ahmed', d: '13 Dec 2026', ty: 'Consultation', note: 'Diabetes and blood pressure review. New prescription issued.' },
  { dr: 'Dr. Nusrat Jahan', d: '29 Nov 2026', ty: 'Consultation', note: 'Seasonal fever. Advised rest and fluids.' },
  { dr: 'Dr. Farhan Ahmed', d: '15 Nov 2026', ty: 'Follow-up', note: 'Blood tests ordered. Metformin continued.' },
  { dr: 'Dr. Farhan Ahmed', d: '22 Aug 2026', ty: 'Consultation', note: 'HbA1c high. Diet advice and Amlodipine started.' }
];

function taka(n: number) {
  return '৳ ' + n.toLocaleString('en-IN');
}

function SvgTrendChart({
  vals,
  labels,
  min,
  max,
  color,
  unit
}: {
  vals: number[];
  labels: string[];
  min: number;
  max: number;
  color: string;
  unit: string;
}) {
  const W = 420;
  const H = 170;
  const x = (i: number) => 40 + (i * (W - 70)) / Math.max(1, vals.length - 1);
  const y = (v: number) => H - 30 - ((v - min) / (max - min)) * (H - 60);
  const pts = vals.map((v, i) => `${x(i)},${y(v)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Trend ${unit}`}>
      {[min, (min + max) / 2, max].map((v) => (
        <g key={v}>
          <line x1="34" x2={W - 14} y1={y(v)} y2={y(v)} stroke="#E4EAF2" strokeDasharray="3 3" />
          <text x="28" y={y(v) + 4} textAnchor="end" fontSize="11" fill="#64748B">
            {Number(v.toFixed(1))}
          </text>
        </g>
      ))}
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      {vals.map((v, i) => (
        <g key={labels[i]}>
          <circle cx={x(i)} cy={y(v)} r="4.5" fill={color} />
          <text x={x(i)} y={y(v) - 10} textAnchor="middle" fontSize="12" fontWeight="700" fill="#0B1B36">
            {v}
          </text>
          <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#64748B">
            {labels[i]}
          </text>
        </g>
      ))}
    </svg>
  );
}

function NavIcon({ name }: { name: PortalTab }) {
  const props = { width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (name) {
    case 'home':
      return <svg {...props}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>;
    case 'appts':
      return <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
    case 'rx':
      return <svg {...props}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="9" y1="15" x2="15" y2="15" /><line x1="12" y1="12" x2="12" y2="18" /></svg>;
    case 'labs':
      return <svg {...props}><path d="M9 3h6" /><path d="M10 3v6l-5 8a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-8V3" /></svg>;
    case 'bills':
      return <svg {...props}><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>;
    case 'rec':
      return <svg {...props}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>;
    case 'docs':
      return <svg {...props}><rect x="3" y="4" width="18" height="16" rx="2" /><line x1="7" y1="9" x2="17" y2="9" /><line x1="7" y1="13" x2="13" y2="13" /></svg>;
    case 'prof':
      return <svg {...props}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>;
  }
}

export const PatientPortalPage: React.FC = () => {
  const { user, token } = useAuth();
  const isDemoPatient = user?.email?.toLowerCase() === 'patient@abraham.com' || user?.id === 'USR-PATIENT-01';

  const registeredProfile = useMemo(() => {
    if (!user) return null;
    try {
      const byId = localStorage.getItem(`ah_patient_profile_${user.id}`);
      if (byId) return JSON.parse(byId);
      const byEmail = localStorage.getItem(`ah_patient_profile_email_${user.email.toLowerCase()}`);
      if (byEmail) return JSON.parse(byEmail);
    } catch {
      return null;
    }
    return null;
  }, [user]);

  const [tab, setTab] = useState<PortalTab>('home');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>(() => (isDemoPatient ? SAMPLE_RX : []));
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [hospitalProfile, setHospitalProfile] = useState<HospitalProfile>({
    name: 'Abraham Healthcare & Diagnostic Center',
    tagline: 'Precision Care, Compassionate Healing',
    phone: '+880 1700-000000',
    emergencyPhone: '16000',
    address: 'House 24, Road 7, Dhanmondi, Dhaka-1209',
    email: 'admin@abrahamhealthcare.com'
  });

  const [loading, setLoading] = useState(true);
  const [doses, setDoses] = useState<DoseItem[]>(() => (isDemoPatient ? INITIAL_DOSES : []));
  const [bills, setBills] = useState<BillItem[]>(() => (isDemoPatient ? INITIAL_BILLS : []));
  const [switches, setSwitches] = useState({ sms: true, mail: true, share: true });
  const [toastMsg, setToastMsg] = useState('');

  // Modals
  const [selectedRx, setSelectedRx] = useState<PrescriptionItem | null>(null);
  const [receiptReport, setReceiptReport] = useState<ReportItem | null>(null);
  const [fullReport, setFullReport] = useState<ReportItem | null>(null);

  const testReceiptNotifs = useMemo(() => {
    try {
      const raw = localStorage.getItem('ah_test_receipt_notifications');
      const all: any[] = raw ? JSON.parse(raw) : [];
      return all.filter((n) => !user || n.userId === user.id || n.phone === user.phone || n.userId === 'guest');
    } catch {
      return [];
    }
  }, [user, loading]);
  const [payTarget, setPayTarget] = useState<BillItem | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState('bKash');
  const [payRef, setPayRef] = useState('');
  const [billReceiptTarget, setBillReceiptTarget] = useState<BillItem | null>(null);
  const [docModalKind, setDocModalKind] = useState<PatientDocKind | null>(null);

  // Inline booking widget state
  const [bookOpen, setBookOpen] = useState(false);
  const [bookDrIdx, setBookDrIdx] = useState(0);
  const [bookType, setBookType] = useState<'new' | 'fu' | 'rep'>('new');
  const [bookDate, setBookDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [bookSlot, setBookSlot] = useState('06:00 PM');
  const [bookNotes, setBookNotes] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2400);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [apts, reps, docs, profile, rxs] = await Promise.all([
        token ? apiService.getMyAppointments(token) : Promise.resolve([]),
        token ? apiService.getMyReports(token) : Promise.resolve([]),
        apiService.getDoctors(),
        apiService.getSettings(),
        token ? apiService.getMyPrescriptions(token) : Promise.resolve([])
      ]);
      setAppointments(apts);
      setReports(reps);
      if (docs.length > 0) setDoctors(docs);
      if (profile) setHospitalProfile(profile);
      if (rxs.length > 0) {
        setPrescriptions(rxs);
        if (!isDemoPatient) {
          const latestMeds = (rxs[0]?.meds || []).map((m) => ({
            t: m.frequency || 'Daily',
            n: m.medicine,
            h: `${m.dose || 'As advised'}${m.days ? ` (${m.days})` : ''}`.trim(),
            x: false
          }));
          setDoses(latestMeds);
        }
      } else if (!isDemoPatient) {
        setPrescriptions([]);
        setDoses([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [token]);

  const takenCount = doses.filter((d) => d.x).length;
  const readyReportsCount = reports.filter((r) => r.status === 'Completed').length;
  const processingReportsCount = reports.filter((r) => r.status !== 'Completed').length;
  const totalDue = useMemo(() => bills.reduce((s, b) => s + (b.a - b.p), 0), [bills]);
  const totalPaid = useMemo(() => bills.reduce((s, b) => s + b.p, 0), [bills]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const upcomingAppointments = appointments.filter((a) => a.status !== 'Cancelled' && a.status !== 'Completed');
  const nextAppointment = upcomingAppointments[0];
  const latestVitals = VITALS_HISTORY[VITALS_HISTORY.length - 1];
  const initials = (user?.name || 'Patient')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join('');

  const handleBookConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    const doc = doctors[bookDrIdx];
    if (!doc || !user) return;
    setBookingBusy(true);
    try {
      const created = await apiService.createAppointment({
        patientName: user.name,
        phone: user.phone || '01700000000',
        email: user.email,
        department: doc.dept || doc.spec,
        doctorName: doc.name,
        date: bookDate,
        time: bookSlot,
        notes: `[${bookType === 'new' ? 'New Consultation' : bookType === 'fu' ? 'Follow-up' : 'Report Show'}] ${bookNotes}`.trim()
      });
      setAppointments((prev) => [created, ...prev]);
      setBookOpen(false);
      setBookNotes('');
      showToast(`Appointment booked with ${doc.name} (Serial #${created.serialNo})`);
    } finally {
      setBookingBusy(false);
    }
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    const dueAmt = payTarget.a - payTarget.p;
    const amt = Number(payAmount);
    if (!(amt > 0 && amt <= dueAmt)) {
      showToast(`Enter an amount up to ${taka(dueAmt)}`);
      return;
    }
    const trimmedRef = payRef.trim();
    if (payMethod === 'Card' ? !/^\d{4}$/.test(trimmedRef) : !/^01\d{9}$/.test(trimmedRef)) {
      showToast(payMethod === 'Card' ? 'Enter last 4 digits of card' : 'Enter 11-digit mobile number starting with 01');
      return;
    }
    setBills((prev) =>
      prev.map((b) =>
        b.id === payTarget.id
          ? { ...b, p: b.p + amt, pay: [...b.pay, ['13 Dec', payMethod, amt]] }
          : b
      )
    );
    showToast(`${taka(amt)} paid via ${payMethod}`);
    setPayTarget(null);
    setPayRef('');
  };

  const tabs: { key: PortalTab; label: string; count?: number }[] = [
    { key: 'home', label: 'Overview' },
    { key: 'appts', label: 'Appointments', count: upcomingAppointments.length || undefined },
    { key: 'rx', label: 'Prescriptions', count: prescriptions.length },
    { key: 'labs', label: 'Lab Reports', count: reports.length || undefined },
    { key: 'bills', label: 'Bills & Payments' },
    { key: 'rec', label: 'Health Records' },
    { key: 'docs', label: 'ID Card & Docs' },
    { key: 'prof', label: 'Profile & Settings' }
  ];

  return (
    <main className="pp-root">
      <style>{`
        .pp-root {
          background: #F4F6FA;
          min-height: 88vh;
          padding: 18px 0 64px;
          color: #0F172A;
        }
        .pp-shell { display: grid; grid-template-columns: 268px 1fr; gap: 22px; align-items: start; }
        .pp-side { position: sticky; top: 84px; max-height: calc(100vh - 104px); overflow-y: auto; display: flex; flex-direction: column; gap: 14px; }
        .pp-card { background: #FFFFFF; border: 1px solid #E4E9F2; border-radius: 18px; padding: 20px 22px; box-shadow: 0 2px 12px rgba(15, 23, 42, 0.03); }
        .pp-side-panel {
          background: #FFFFFF;
          border: 1px solid #E4E9F2;
          border-radius: 20px;
          padding: 16px 14px;
          color: #0F172A;
          box-shadow: 0 2px 14px rgba(15, 23, 42, 0.04);
        }
        .pp-user {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border-radius: 14px;
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          margin-bottom: 14px;
        }
        .pp-avatar {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: #0B1B36;
          color: #F2CB05;
          display: grid;
          place-items: center;
          font-weight: 800;
          font-size: 14px;
          flex-shrink: 0;
        }
        .pp-nav-group {
          font-size: 10.5px;
          font-weight: 800;
          letter-spacing: 0.09em;
          text-transform: uppercase;
          color: #94A3B8;
          padding: 8px 12px 6px;
        }
        .pp-nav { display: flex; flex-direction: column; gap: 3px; }
        .pp-nav-btn {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 8px 10px;
          border-radius: 12px;
          border: 1px solid transparent;
          background: transparent;
          color: #475569;
          font: inherit;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.16s, color 0.16s;
          text-align: left;
        }
        .pp-nav-btn:hover { background: #F8FAFC; color: #0B1B36; }
        .pp-nav-btn.on { background: #EEF4FB; border-color: #D5E3F4; color: #0B1B36; font-weight: 700; }
        .pp-nav-ico {
          width: 30px;
          height: 30px;
          border-radius: 9px;
          background: #F1F5F9;
          color: #64748B;
          display: grid;
          place-items: center;
          transition: background 0.16s, color 0.16s;
          flex-shrink: 0;
        }
        .pp-nav-btn.on .pp-nav-ico { background: #0B1B36; color: #F2CB05; }
        .pp-nav-btn.on .pp-count { background: #0B1B36; color: #FFFFFF; }
        .pp-nav-l { display: flex; align-items: center; gap: 10px; }
        .pp-count { background: #E2E8F0; color: #334155; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; }
        .pp-desk {
          margin-top: 14px;
          padding: 13px;
          border-radius: 14px;
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
        }
        .pp-main-col {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .pp-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
          background: linear-gradient(120deg, #FFFFFF 0%, #F7FAFF 100%);
          color: #0B1B36;
          border: 1px solid #E2E8F0;
          border-radius: 18px;
          padding: 20px 24px;
          box-shadow: 0 2px 12px rgba(15, 23, 42, 0.03);
        }
        .pp-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px; margin-bottom: 20px; }
        .pp-kpi { background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px; padding: 16px 18px; }
        .pp-kpi-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
        .pp-kpi-ico { width: 34px; height: 34px; border-radius: 10px; background: #F1F5F9; color: #0B1B36; display: grid; place-items: center; }
        .pp-grid2 { display: grid; grid-template-columns: 1.25fr 1fr; gap: 18px; align-items: start; }
        .pp-spotlight { background: linear-gradient(135deg, #071327, #0B1B36); color: #FFFFFF; border-radius: 18px; padding: 22px 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; margin-bottom: 20px; }
        .pp-tbl { width: 100%; border-collapse: collapse; font-size: 14px; text-align: left; }
        .pp-tbl th { padding: 10px 12px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; color: #64748B; border-bottom: 2px solid #E2E8F0; }
        .pp-tbl td { padding: 12px; border-bottom: 1px solid #EEF2F6; vertical-align: middle; }
        .pp-pill { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; }
        @media (max-width: 960px) {
          .pp-shell { grid-template-columns: 1fr; }
          .pp-side { position: static; }
          .pp-nav-group, .pp-desk { display: none; }
          .pp-nav { flex-direction: row; overflow-x: auto; padding-bottom: 4px; }
          .pp-nav-btn { width: auto; white-space: nowrap; }
          .pp-grid2 { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="wrap">
        <div className="pp-shell">
          {/* LEFT CONCIERGE SIDEBAR (CRISP LIGHT EDITORIAL DESIGN) */}
          <aside className="pp-side">
            <div className="pp-side-panel">
              <div className="pp-user">
                <div className="pp-avatar">{initials}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 800, color: '#0B1B36', fontSize: '14.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user?.name || 'Patient'}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#16A34A', display: 'inline-block' }} />
                    ID: {user?.id || 'P-1042'}
                  </div>
                </div>
              </div>

              <div className="pp-nav-group">Care &amp; Visits</div>
              <nav className="pp-nav" aria-label="Patient Portal Navigation">
                {tabs.slice(0, 4).map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    className={`pp-nav-btn ${tab === t.key ? 'on' : ''}`}
                    onClick={() => setTab(t.key)}
                  >
                    <span className="pp-nav-l">
                      <span className="pp-nav-ico"><NavIcon name={t.key} /></span>
                      <span>{t.label}</span>
                    </span>
                    {t.count !== undefined && <span className="pp-count">{t.count}</span>}
                  </button>
                ))}

                <div className="pp-nav-group" style={{ marginTop: '8px' }}>Records &amp; Account</div>
                {tabs.slice(4).map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    className={`pp-nav-btn ${tab === t.key ? 'on' : ''}`}
                    onClick={() => setTab(t.key)}
                  >
                    <span className="pp-nav-l">
                      <span className="pp-nav-ico"><NavIcon name={t.key} /></span>
                      <span>{t.label}</span>
                    </span>
                    {t.count !== undefined && <span className="pp-count">{t.count}</span>}
                  </button>
                ))}
              </nav>

              <div className="pp-desk">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#0B1B36' }}>
                    24/7 Care Desk
                  </span>
                  <span style={{ fontSize: '11px', fontWeight: 700, background: '#FEE2E2', color: '#B91C1C', padding: '1px 8px', borderRadius: '999px' }}>
                    SOS {hospitalProfile.emergencyPhone}
                  </span>
                </div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#0B1B36' }}>{hospitalProfile.phone}</div>
                <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                  Instant helpdesk &amp; ambulance dispatch
                </div>
              </div>
            </div>
          </aside>

          {/* MAIN WORKSPACE */}
          <div className="pp-main-col">
            <header className="pp-header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '8px', padding: '12px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 800, color: '#B45309', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    {hospitalProfile.name}
                  </div>
                  <h1 style={{ fontSize: '26px', color: '#0B1B36', margin: '3px 0 2px', lineHeight: 1.2 }}>
                    {greeting}, {user?.name?.split(' ')[0] || 'Patient'}
                  </h1>
                  <p style={{ margin: 0, fontSize: '13.5px', color: '#64748B' }}>
                    {tabs.find((t) => t.key === tab)?.label} • Manage your visits, prescriptions &amp; diagnostic reports
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setTab('appts');
                      setBookOpen(true);
                    }}
                  >
                    + Book Appointment
                  </button>
                  <button
                    type="button"
                    className="btn btn-dark"
                    onClick={loadAll}
                  >
                    Refresh
                  </button>
                </div>
              </div>

              <div
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: '14px',
                  background: '#FFFFFF',
                  overflow: 'hidden',
                  boxShadow: '0 2px 10px rgba(11, 27, 54, 0.04)'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '11px 18px',
                    borderBottom: '1px solid #E2E8F0'
                  }}
                >
                  <strong style={{ fontSize: '14.5px', color: '#0B1B36' }}>ID: {user?.id || 'P-1042'}</strong>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: '#15803D' }}>
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#16A34A', boxShadow: '0 0 0 3px rgba(22,163,74,0.16)' }} />
                    Active patient
                  </span>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))'
                  }}
                >
                  {[
                    { label: 'Patient ID', val: user?.id || 'P-1042', color: '#0B1B36', muted: false, row: 1, col: 1 },
                    {
                      label: 'Age',
                      val: registeredProfile?.age ? `${registeredProfile.age} yrs` : (isDemoPatient ? '58 yrs' : 'Not added'),
                      color: registeredProfile?.age || isDemoPatient ? '#0B1B36' : '#94A3B8',
                      muted: !(registeredProfile?.age || isDemoPatient),
                      row: 1,
                      col: 2
                    },
                    {
                      label: 'Gender',
                      val: registeredProfile?.gender || (isDemoPatient ? 'Male' : 'Not added'),
                      color: registeredProfile?.gender || isDemoPatient ? '#0B1B36' : '#94A3B8',
                      muted: !(registeredProfile?.gender || isDemoPatient),
                      row: 1,
                      col: 3
                    },
                    {
                      label: 'Weight',
                      val: registeredProfile?.weight ? `${registeredProfile.weight} kg` : (isDemoPatient ? '72 kg' : 'Not added'),
                      color: registeredProfile?.weight || isDemoPatient ? '#0B1B36' : '#94A3B8',
                      muted: !(registeredProfile?.weight || isDemoPatient),
                      row: 1,
                      col: 4
                    },
                    {
                      label: 'Blood group',
                      val: registeredProfile?.bloodGroup || (isDemoPatient ? 'B+' : 'Not added'),
                      color: '#B91C1C',
                      muted: false,
                      row: 2,
                      col: 1
                    },
                    { label: 'Mobile', val: registeredProfile?.phone || user?.phone || 'Not added', color: '#0B1B36', muted: false, row: 2, col: 2 },
                    { label: 'Email', val: registeredProfile?.email || user?.email || 'Not added', color: '#0B1B36', muted: false, row: 2, col: 3 },
                    { label: 'Address', val: registeredProfile?.address || hospitalProfile.address, color: '#0B1B36', muted: false, row: 2, col: 4 }
                  ].map((cell) => (
                    <div
                      key={cell.label}
                      style={{
                        padding: '12px 18px',
                        borderRight: cell.col < 4 ? '1px solid #EEF2F6' : 'none',
                        borderBottom: cell.row === 1 ? '1px solid #EEF2F6' : 'none',
                        minWidth: 0
                      }}
                    >
                      <span style={{ display: 'block', fontSize: '11.5px', color: '#64748B', marginBottom: '3px' }}>{cell.label}</span>
                      <strong
                        style={{
                          color: cell.color,
                          fontSize: '14.5px',
                          fontWeight: cell.muted ? 600 : 700,
                          display: 'block',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                        title={cell.val}
                      >
                        {cell.val}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
            </header>

            {/* OVERVIEW */}
            {tab === 'home' && (
              <>
                <div className="pp-kpis">
                  <div className="pp-kpi">
                    <div className="pp-kpi-top">
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>MEDICINES TODAY</span>
                      <span className="pp-kpi-ico"><NavIcon name="rx" /></span>
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 800, color: '#0B1B36' }}>{takenCount} / {doses.length}</div>
                    <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>Daily dose checklist</div>
                  </div>
                  <div className="pp-kpi">
                    <div className="pp-kpi-top">
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>LAB REPORTS</span>
                      <span className="pp-kpi-ico"><NavIcon name="labs" /></span>
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 800, color: '#15803D' }}>{readyReportsCount} Ready</div>
                    <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>{processingReportsCount} in progress</div>
                  </div>
                  <div className="pp-kpi">
                    <div className="pp-kpi-top">
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>PRESCRIPTIONS</span>
                      <span className="pp-kpi-ico"><NavIcon name="appts" /></span>
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 800, color: '#0B1B36' }}>{prescriptions.length}</div>
                    <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>Printable A4 copies</div>
                  </div>
                  <div className="pp-kpi">
                    <div className="pp-kpi-top">
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>BALANCE DUE</span>
                      <span className="pp-kpi-ico"><NavIcon name="bills" /></span>
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: 800, color: totalDue > 0 ? '#B91C1C' : '#15803D' }}>{taka(totalDue)}</div>
                    <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>{bills.filter((b) => b.a - b.p > 0).length} unpaid invoices</div>
                  </div>
                </div>

                <div className="pp-grid2">
                  <div className="pp-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <h2 style={{ fontSize: '17px', color: '#0B1B36', margin: 0 }}>Today&apos;s Medication Checklist</h2>
                      <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#15803D' }}>
                        {doses.length > 0 ? Math.round((takenCount / doses.length) * 100) : 0}% completed
                      </span>
                    </div>
                    <div style={{ height: '7px', background: '#E2E8F0', borderRadius: '999px', overflow: 'hidden', marginBottom: '14px' }}>
                      <div style={{ width: `${doses.length > 0 ? Math.round((takenCount / doses.length) * 100) : 0}%`, height: '100%', background: '#16A34A', borderRadius: '999px', transition: 'width 0.2s' }} />
                    </div>
                    {doses.length === 0 ? (
                      <p style={{ color: '#64748B', fontSize: '13.5px', margin: '12px 0' }}>
                        No active medications prescribed yet. Once a doctor issues a prescription, your daily checklist will appear here.
                      </p>
                    ) : doses.map((d, idx) => (
                      <label
                        key={`${d.n}-${idx}`}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '10px 0',
                          borderBottom: idx === doses.length - 1 ? 0 : '1px solid #EEF2F6',
                          cursor: 'pointer'
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={d.x}
                          onChange={() => setDoses((prev) => prev.map((item, i) => (i === idx ? { ...item, x: !item.x } : item)))}
                          style={{ width: '19px', height: '19px', accentColor: '#16A34A' }}
                        />
                        <span>
                          <strong style={{ display: 'block', fontSize: '14.5px', color: d.x ? '#94A3B8' : '#0B1B36', textDecoration: d.x ? 'line-through' : 'none' }}>
                            {d.n}
                          </strong>
                          <span style={{ fontSize: '12.5px', color: '#64748B' }}>{d.t} • {d.h}</span>
                        </span>
                      </label>
                    ))}
                  </div>

                  <div style={{ display: 'grid', gap: '18px' }}>
                    <div className="pp-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <h2 style={{ fontSize: '17px', color: '#0B1B36', margin: 0 }}>Vitals Snapshot</h2>
                        <button type="button" onClick={() => setTab('rec')} style={{ background: 'none', border: 0, color: '#0B1B36', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}>
                          Trends →
                        </button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        {[
                          ['Blood Pressure', isDemoPatient ? latestVitals.bp : '—'],
                          ['Pulse Rate', isDemoPatient ? `${latestVitals.hr} /min` : '—'],
                          ['Weight', registeredProfile?.weight ? `${registeredProfile.weight} kg` : (isDemoPatient ? `${latestVitals.wt} kg` : '—')],
                          ['Blood Group', registeredProfile?.bloodGroup || (isDemoPatient ? 'B+' : '—')]
                        ].map(([lbl, val]) => (
                          <div key={lbl} style={{ background: '#F8FAFC', border: '1px solid #EEF2F6', borderRadius: '12px', padding: '10px 12px' }}>
                            <div style={{ fontSize: '11.5px', color: '#64748B' }}>{lbl}</div>
                            <strong style={{ fontSize: '16px', color: '#0B1B36' }}>{val}</strong>
                          </div>
                        ))}
                      </div>
                      <div style={{ marginTop: '12px', fontSize: '13px', color: '#475569' }}>
                        Allergy: <span className="pp-pill" style={{ background: '#FEE2E2', color: '#B91C1C' }}>Penicillin</span>
                      </div>
                    </div>

                    <div className="pp-card">
                      <h2 style={{ fontSize: '17px', color: '#0B1B36', margin: '0 0 10px' }}>Hospital Notices</h2>
                      <div style={{ paddingBottom: '10px', borderBottom: '1px solid #EEF2F6' }}>
                        <strong style={{ fontSize: '14px', color: '#0B1B36' }}>Free Flu Vaccination</strong>
                        <div style={{ fontSize: '12.5px', color: '#64748B' }}>Adults over 55 • 21 Dec, Ground-floor clinic.</div>
                      </div>
                      <div style={{ paddingTop: '10px' }}>
                        <strong style={{ fontSize: '14px', color: '#0B1B36' }}>Visiting Hours</strong>
                        <div style={{ fontSize: '12.5px', color: '#64748B' }}>Daily 4:00 PM – 7:00 PM. Max 2 visitors per patient.</div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* APPOINTMENTS */}
            {tab === 'appts' && (
              <div style={{ display: 'grid', gap: '18px' }}>
                {bookOpen && (
                  <form onSubmit={handleBookConfirm} className="pp-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <h2 style={{ fontSize: '18px', color: '#0B1B36', margin: 0 }}>Book a Specialist Consultation</h2>
                      <button type="button" onClick={() => setBookOpen(false)} style={{ background: 'none', border: 0, color: '#64748B', fontWeight: 700, cursor: 'pointer' }}>
                        Close
                      </button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#475569', marginBottom: '8px' }}>1. Select Doctor</div>
                        <div style={{ display: 'grid', gap: '8px', maxHeight: '280px', overflowY: 'auto' }}>
                          {doctors.map((d, i) => (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => setBookDrIdx(i)}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '11px 12px',
                                borderRadius: '12px',
                                border: bookDrIdx === i ? '2px solid #0B1B36' : '1px solid #E2E8F0',
                                background: bookDrIdx === i ? '#F8FAFC' : '#fff',
                                cursor: 'pointer',
                                textAlign: 'left'
                              }}
                            >
                              <div>
                                <strong style={{ display: 'block', color: '#0B1B36', fontSize: '14px' }}>{d.name}</strong>
                                <span style={{ fontSize: '12px', color: '#64748B' }}>{d.dept || d.spec} • {d.chamber}</span>
                              </div>
                              <strong style={{ color: '#0B1B36', whiteSpace: 'nowrap' }}>{d.fee}</strong>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div style={{ display: 'grid', gap: '12px', alignContent: 'start' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Visit Type</label>
                          <select value={bookType} onChange={(e) => setBookType(e.target.value as 'new' | 'fu' | 'rep')} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                            <option value="new">New Consultation</option>
                            <option value="fu">Follow-up (within 14 days)</option>
                            <option value="rep">Report Show</option>
                          </select>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Date</label>
                            <input type="date" value={bookDate} onChange={(e) => setBookDate(e.target.value)} required style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #E2E8F0' }} />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Time Slot</label>
                            <select value={bookSlot} onChange={(e) => setBookSlot(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                              <option value="10:00 AM">10:00 AM</option>
                              <option value="11:30 AM">11:30 AM</option>
                              <option value="05:00 PM">05:00 PM</option>
                              <option value="06:00 PM">06:00 PM</option>
                              <option value="07:30 PM">07:30 PM</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Notes / Symptoms</label>
                          <input type="text" placeholder="Optional reason for visit" value={bookNotes} onChange={(e) => setBookNotes(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #E2E8F0' }} />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={bookingBusy}>
                          {bookingBusy ? 'Booking...' : 'Confirm Appointment'}
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {(() => {
                  const labApptsFromLocal: Appointment[] = testReceiptNotifs
                    .filter((n) => !appointments.some((a) => (a.notes || '').includes(n.id)))
                    .map((n, i) => ({
                      id: n.id,
                      serialNo: 100 + i,
                      patientName: n.patientName || user?.name || 'Patient',
                      phone: n.phone || user?.phone || '',
                      email: user?.email || '',
                      department: 'Diagnostics',
                      doctorName: 'Lab & Diagnostic Center',
                      date: n.isoDate || new Date().toISOString().split('T')[0],
                      time: n.slot || '07:00 – 10:00',
                      notes: `[LAB BOOKING ${n.id} | PAID ৳ ${n.total} via ${n.paymentMethod}] Tests: ${(n.tests || []).join(', ')}`,
                      status: 'Confirmed',
                      createdAt: n.paidAt || new Date().toISOString()
                    }));
                  const allAppointments = [...labApptsFromLocal, ...appointments];

                  return (
                <div className="pp-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                    <h2 style={{ fontSize: '18px', color: '#0B1B36', margin: 0 }}>My Appointments ({allAppointments.length})</h2>
                    {!bookOpen && (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => setBookOpen(true)}>
                        + New Appointment
                      </button>
                    )}
                  </div>
                  {loading ? (
                    <p style={{ color: '#64748B' }}>Loading appointments...</p>
                  ) : allAppointments.length === 0 ? (
                    <p style={{ color: '#64748B' }}>No appointments booked yet.</p>
                  ) : (
                    <div style={{ overflowX: 'auto' }}>
                      <table className="pp-tbl">
                        <thead>
                          <tr>
                            <th>Serial / ID</th>
                            <th>Doctor / Test &amp; Dept</th>
                            <th>Date &amp; Slot</th>
                            <th>Status</th>
                            <th style={{ textAlign: 'right' }}>Receipt</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allAppointments.map((a) => {
                            const isLab = a.department === 'Diagnostics' || (a.notes || '').startsWith('[LAB BOOKING');
                            const invMatch = (a.notes || '').match(/INV-\d+/);
                            const reportInvId = invMatch ? invMatch[0] : a.id;
                            const matchedNotif = testReceiptNotifs.find((n) => n.id === reportInvId);
                            return (
                            <tr key={a.id}>
                              <td><strong>{isLab ? reportInvId : `#${a.serialNo}`}</strong></td>
                              <td>
                                <strong style={{ color: '#0B1B36' }}>
                                  {isLab && matchedNotif?.tests?.length ? matchedNotif.tests.join(', ') : a.doctorName}
                                </strong>
                                <div style={{ fontSize: '12px', color: '#64748B' }}>{a.department}</div>
                              </td>
                              <td>
                                {a.date}
                                <div style={{ fontSize: '12px', color: '#64748B' }}>{a.time}</div>
                              </td>
                              <td>
                                <span
                                  className="pp-pill"
                                  style={{
                                    background: a.status === 'Confirmed' ? '#DCFCE7' : a.status === 'Completed' ? '#DBEAFE' : '#FEE2E2',
                                    color: a.status === 'Confirmed' ? '#166534' : a.status === 'Completed' ? '#1D4ED8' : '#B91C1C'
                                  }}
                                >
                                  {a.status}
                                </span>
                              </td>
                              <td style={{ textAlign: 'right' }}>
                                {isLab ? (
                                  <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                                    <button
                                      type="button"
                                      className="btn btn-dark btn-sm"
                                      onClick={() =>
                                        setReceiptReport({
                                          id: matchedNotif?.patientId || user?.id || 'PT-1042',
                                          invoiceNo: reportInvId,
                                          patientName: a.patientName || user?.name || 'Patient',
                                          patientAge: registeredProfile?.age ? `${registeredProfile.age} Yrs` : '34 Yrs',
                                          patientGender: registeredProfile?.gender || 'Male',
                                          phone: a.phone || user?.phone || '',
                                          doctor: 'Lab & Diagnostic Center',
                                          department: 'Diagnostics & Pathology',
                                          testName: matchedNotif?.tests?.length ? matchedNotif.tests.join(', ') : (a.notes || 'Diagnostic Lab Test'),
                                          date: a.date,
                                          status: 'Processing',
                                          results: [],
                                          summary: matchedNotif ? `Paid via ${matchedNotif.paymentMethod}` : 'Diagnostic booking confirmed',
                                          pathologist: 'Dr. Shabnam Rahman'
                                        })
                                      }
                                    >
                                      Test Receipt
                                    </button>
                                    <Link
                                      to={`/reports?invoice=${encodeURIComponent(reportInvId)}&phone=${encodeURIComponent(a.phone || user?.phone || '')}`}
                                      className="btn btn-outline btn-sm"
                                      style={{ textDecoration: 'none' }}
                                    >
                                      Result →
                                    </Link>
                                  </div>
                                ) : (
                                  <button type="button" className="btn btn-dark btn-sm" onClick={() => setDocModalKind('apt')}>
                                    Receipt
                                  </button>
                                )}
                              </td>
                            </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
                  );
                })()}

                <div className="pp-card">
                  <h2 style={{ fontSize: '18px', color: '#0B1B36', margin: '0 0 12px' }}>Past Visits</h2>
                  {PAST_VISITS.map((p) => (
                    <div key={p.d + p.dr} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '12px 0', borderBottom: '1px solid #EEF2F6' }}>
                      <div>
                        <strong style={{ color: '#0B1B36' }}>{p.dr}</strong>
                        <div style={{ fontSize: '13px', color: '#64748B' }}>{p.d} • {p.ty} — {p.note}</div>
                      </div>
                      <span className="pp-pill" style={{ background: '#F1F5F9', color: '#475569' }}>Completed</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PRESCRIPTIONS */}
            {tab === 'rx' && (
              <div className="pp-card">
                <h2 style={{ fontSize: '18px', color: '#0B1B36', margin: '0 0 14px' }}>My Prescriptions ({prescriptions.length})</h2>
                <div style={{ display: 'grid', gap: '12px' }}>
                  {prescriptions.map((r) => (
                    <div
                      key={r.id}
                      style={{
                        padding: '16px 18px',
                        borderRadius: '14px',
                        border: '1px solid #E2E8F0',
                        background: '#F8FAFC',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <span className="pp-pill" style={{ background: '#0B1B36', color: '#F2CB05' }}>{r.id}</span>
                          <strong style={{ color: '#0B1B36', fontSize: '15.5px' }}>
                            {(r.diagnosis && r.diagnosis.length > 0) ? r.diagnosis.join(', ') : 'Medical Consultation'}
                          </strong>
                        </div>
                        <div style={{ fontSize: '13px', color: '#64748B' }}>
                          {r.date} • {r.doctorName} • {r.meds.length} medicines
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn-dark btn-sm" onClick={() => setSelectedRx(r)}>
                          View Prescription
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setSelectedRx(r);
                            setTimeout(() => window.print(), 150);
                          }}
                        >
                          Print
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* LAB REPORTS */}
            {tab === 'labs' && (
              <div className="pp-card">
                <h2 style={{ fontSize: '18px', color: '#0B1B36', margin: '0 0 14px' }}>My Diagnostic Lab Reports ({reports.length})</h2>
                {loading ? (
                  <p style={{ color: '#64748B' }}>Loading diagnostic reports...</p>
                ) : reports.length === 0 ? (
                  <p style={{ color: '#64748B' }}>No lab reports linked to your account yet.</p>
                ) : (
                  <div style={{ display: 'grid', gap: '12px' }}>
                    {reports.map((r) => (
                      <div
                        key={r.id}
                        style={{
                          padding: '16px 18px',
                          borderRadius: '14px',
                          border: '1px solid #E2E8F0',
                          background: '#F8FAFC',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '12px'
                        }}
                      >
                        <div>
                          <strong style={{ color: '#0B1B36', fontSize: '15px' }}>{r.testName}</strong>
                          <div style={{ fontSize: '13px', color: '#64748B', marginTop: '3px' }}>
                            Invoice: {r.invoiceNo} • {r.date} • {r.doctor}
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span
                            className="pp-pill"
                            style={{
                              background: r.status === 'Completed' ? '#DCFCE7' : '#FEF3C7',
                              color: r.status === 'Completed' ? '#166534' : '#B45309'
                            }}
                          >
                            {r.status}
                          </span>
                          <button type="button" className="btn btn-dark btn-sm" onClick={() => setReceiptReport(r)}>
                            Test Receipt
                          </button>
                          {r.status === 'Completed' && (
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => setFullReport(r)}>
                              Lab Report
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* BILLS & PAYMENTS */}
            {tab === 'bills' && (
              <div style={{ display: 'grid', gap: '18px' }}>
                <div className="pp-kpis" style={{ marginBottom: 0 }}>
                  <div className="pp-kpi">
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>TOTAL DUE</div>
                    <div style={{ fontSize: '26px', fontWeight: 800, color: totalDue > 0 ? '#B91C1C' : '#15803D', marginTop: '4px' }}>
                      {taka(totalDue)}
                    </div>
                  </div>
                  <div className="pp-kpi">
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748B' }}>PAID SO FAR</div>
                    <div style={{ fontSize: '26px', fontWeight: 800, color: '#0B1B36', marginTop: '4px' }}>
                      {taka(totalPaid)}
                    </div>
                  </div>
                </div>

                <div className="pp-card">
                  <h2 style={{ fontSize: '18px', color: '#0B1B36', margin: '0 0 14px' }}>Invoices</h2>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="pp-tbl">
                      <thead>
                        <tr>
                          <th>Invoice</th>
                          <th>Details</th>
                          <th style={{ textAlign: 'right' }}>Total</th>
                          <th style={{ textAlign: 'right' }}>Paid</th>
                          <th style={{ textAlign: 'right' }}>Due</th>
                          <th style={{ textAlign: 'right' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bills.map((b) => {
                          const due = b.a - b.p;
                          return (
                            <tr key={b.id}>
                              <td>
                                <strong>{b.id}</strong>
                                <div style={{ fontSize: '12px', color: '#64748B' }}>{b.d}</div>
                              </td>
                              <td>{b.n}</td>
                              <td style={{ textAlign: 'right' }}>{taka(b.a)}</td>
                              <td style={{ textAlign: 'right' }}>{taka(b.p)}</td>
                              <td style={{ textAlign: 'right', fontWeight: 700 }}>{taka(due)}</td>
                              <td style={{ textAlign: 'right' }}>
                                <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                                  {due > 0 ? (
                                    <button
                                      type="button"
                                      className="btn btn-primary btn-sm"
                                      onClick={() => {
                                        setPayTarget(b);
                                        setPayAmount(String(due));
                                      }}
                                    >
                                      Pay Now
                                    </button>
                                  ) : (
                                    <span className="pp-pill" style={{ background: '#DCFCE7', color: '#166534' }}>Paid</span>
                                  )}
                                  {b.p > 0 && (
                                    <button type="button" className="btn btn-dark btn-sm" onClick={() => setBillReceiptTarget(b)}>
                                      Receipt
                                    </button>
                                  )}
                                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDocModalKind('inv')}>
                                    Invoice
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* HEALTH RECORDS */}
            {tab === 'rec' && (
              <div style={{ display: 'grid', gap: '18px' }}>
                <div className="pp-grid2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
                  <div className="pp-card">
                    <h2 style={{ fontSize: '16px', color: '#0B1B36', margin: '0 0 10px' }}>Blood Pressure (Systolic)</h2>
                    <SvgTrendChart vals={VITALS_HISTORY.map((v) => Number(v.bp.split('/')[0]))} labels={VITALS_HISTORY.map((v) => v.d)} min={130} max={160} color="#0B1B36" unit="mmHg" />
                    <div style={{ fontSize: '12px', color: '#64748B', marginTop: '6px' }}>Target is below 130. Trend is improving.</div>
                  </div>
                  <div className="pp-card">
                    <h2 style={{ fontSize: '16px', color: '#0B1B36', margin: '0 0 10px' }}>HbA1c (Blood Sugar, 3 Months)</h2>
                    <SvgTrendChart vals={[8.6, 8.2, 7.9]} labels={['10 May', '22 Aug', '15 Nov']} min={7} max={9} color="#D97706" unit="%" />
                    <div style={{ fontSize: '12px', color: '#64748B', marginTop: '6px' }}>Target is below 7.0%.</div>
                  </div>
                </div>

                <div className="pp-grid2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
                  <div className="pp-card">
                    <h2 style={{ fontSize: '16px', color: '#0B1B36', margin: '0 0 12px' }}>Conditions &amp; Allergies</h2>
                    <div style={{ marginBottom: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <span className="pp-pill" style={{ background: '#F1F5F9', color: '#0B1B36' }}>Type 2 Diabetes</span>
                      <span className="pp-pill" style={{ background: '#F1F5F9', color: '#0B1B36' }}>Hypertension</span>
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <span style={{ fontSize: '12.5px', color: '#64748B', marginRight: '8px' }}>Allergy:</span>
                      <span className="pp-pill" style={{ background: '#FEE2E2', color: '#B91C1C' }}>Penicillin</span>
                    </div>
                    <div style={{ fontSize: '14px' }}>
                      <span style={{ color: '#64748B' }}>Blood Group:</span> <strong>B+</strong>
                    </div>
                  </div>

                  <div className="pp-card">
                    <h2 style={{ fontSize: '16px', color: '#0B1B36', margin: '0 0 12px' }}>Visit History Timeline</h2>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                      {PAST_VISITS.map((p, idx) => (
                        <li
                          key={p.d + idx}
                          style={{
                            paddingLeft: '16px',
                            paddingBottom: idx === PAST_VISITS.length - 1 ? 0 : '14px',
                            borderLeft: '2px solid #E2E8F0',
                            position: 'relative'
                          }}
                        >
                          <span style={{ position: 'absolute', left: '-6px', top: '5px', width: '10px', height: '10px', borderRadius: '50%', background: '#0B1B36' }} />
                          <strong style={{ color: '#0B1B36', fontSize: '14px' }}>{p.d} • {p.dr}</strong>
                          <div style={{ fontSize: '12.5px', color: '#64748B' }}>{p.note}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* PROFILE */}
            {tab === 'prof' && (
              <div style={{ display: 'grid', gap: '18px' }}>
                <div className="pp-card">
                  <h2 style={{ fontSize: '18px', color: '#0B1B36', margin: '0 0 16px' }}>Personal Details</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
                    <div><small style={{ color: '#64748B', display: 'block', fontSize: '12px' }}>Full Name</small><strong>{registeredProfile?.name || user?.name || 'Patient'}</strong></div>
                    <div><small style={{ color: '#64748B', display: 'block', fontSize: '12px' }}>Patient ID</small><strong>{user?.id || 'P-1042'}</strong></div>
                    <div><small style={{ color: '#64748B', display: 'block', fontSize: '12px' }}>Age</small><strong>{registeredProfile?.age ? `${registeredProfile.age} yrs` : (isDemoPatient ? '58 yrs' : '—')}</strong></div>
                    <div><small style={{ color: '#64748B', display: 'block', fontSize: '12px' }}>Gender</small><strong>{registeredProfile?.gender || (isDemoPatient ? 'Male' : '—')}</strong></div>
                    <div><small style={{ color: '#64748B', display: 'block', fontSize: '12px' }}>Weight</small><strong>{registeredProfile?.weight ? `${registeredProfile.weight} kg` : (isDemoPatient ? '72 kg' : '—')}</strong></div>
                    <div><small style={{ color: '#64748B', display: 'block', fontSize: '12px' }}>Blood Group</small><strong>{registeredProfile?.bloodGroup || (isDemoPatient ? 'B+' : '—')}</strong></div>
                    <div><small style={{ color: '#64748B', display: 'block', fontSize: '12px' }}>Mobile</small><strong>{registeredProfile?.phone || user?.phone || '—'}</strong></div>
                    <div><small style={{ color: '#64748B', display: 'block', fontSize: '12px' }}>Email</small><strong>{registeredProfile?.email || user?.email || '—'}</strong></div>
                    <div style={{ gridColumn: '1 / -1' }}><small style={{ color: '#64748B', display: 'block', fontSize: '12px' }}>Address</small><strong>{registeredProfile?.address || hospitalProfile.address}</strong></div>
                  </div>
                </div>

                <div className="pp-card">
                  <h2 style={{ fontSize: '18px', color: '#0B1B36', margin: '0 0 12px' }}>Notifications &amp; Privacy</h2>
                  {(
                    [
                      ['sms', 'SMS Reminders', 'Appointment and medicine reminders by SMS.'],
                      ['mail', 'Email Reports', 'Get an email when a lab report is ready.'],
                      ['share', 'Share Records with My Doctors', 'Hospital doctors can see my history during visits.']
                    ] as const
                  ).map(([key, title, desc], idx) => (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '14px', padding: '12px 0', borderBottom: idx === 2 ? 0 : '1px solid #EEF2F6' }}>
                      <div>
                        <strong style={{ color: '#0B1B36', display: 'block' }}>{title}</strong>
                        <span style={{ fontSize: '13px', color: '#64748B' }}>{desc}</span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={switches[key]}
                        aria-label={title}
                        onClick={() => {
                          const next = !switches[key];
                          setSwitches((prev) => ({ ...prev, [key]: next }));
                          showToast(`${title} ${next ? 'enabled' : 'disabled'}`);
                        }}
                        style={{
                          width: '46px',
                          height: '26px',
                          borderRadius: '999px',
                          border: 0,
                          cursor: 'pointer',
                          position: 'relative',
                          background: switches[key] ? '#0B1B36' : '#CBD5E1',
                          flexShrink: 0
                        }}
                      >
                        <span style={{ position: 'absolute', top: '3px', left: switches[key] ? '23px' : '3px', width: '20px', height: '20px', borderRadius: '50%', background: switches[key] ? '#F2CB05' : '#FFFFFF', transition: 'left 0.15s' }} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PATIENT ID CARD & HOSPITAL DOCUMENTS */}
            {tab === 'docs' && (
              <div style={{ display: 'grid', gap: '18px' }}>
                <div className="pp-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
                    <div>
                      <h2 style={{ fontSize: '18px', color: '#0B1B36', margin: 0 }}>Official Patient ID Card</h2>
                      <div style={{ fontSize: '13px', color: '#64748B' }}>Carry or show this digital card at reception &amp; diagnostic counters</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        setDocModalKind('idc');
                        setTimeout(() => window.print(), 150);
                      }}
                    >
                      Print ID Card
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'center' }}>
                    {/* FRONT CARD */}
                    <div style={{ width: '340px', height: '215px', borderRadius: '16px', position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, #071327, #0B1B36 60%, #17335E)', color: '#fff', padding: '16px 18px', boxShadow: '0 10px 26px rgba(11,27,54,0.25)' }}>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '12px' }}>
                        <img src={logoImg} alt="Logo" style={{ height: '26px' }} />
                        <div>
                          <strong style={{ fontSize: '13.5px', display: 'block', lineHeight: 1.15 }}>{hospitalProfile.name}</strong>
                          <span style={{ fontSize: '10px', opacity: 0.78 }}>Official Patient Card</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '14px' }}>
                        <div style={{ width: '60px', height: '72px', borderRadius: '10px', background: 'rgba(242,203,5,0.16)', border: '1.5px solid #F2CB05', color: '#F2CB05', display: 'grid', placeItems: 'center', fontSize: '20px', fontWeight: 800, flexShrink: 0 }}>
                          {initials}
                        </div>
                        <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '2px 10px', fontSize: '11.5px', margin: 0 }}>
                          <dt style={{ opacity: 0.7 }}>Name</dt><dd style={{ margin: 0, fontWeight: 700 }}>{user?.name || 'Md. Abdul Karim'}</dd>
                          <dt style={{ opacity: 0.7 }}>Patient ID</dt><dd style={{ margin: 0, fontWeight: 700 }}>{user?.id || 'P-1042'}</dd>
                          <dt style={{ opacity: 0.7 }}>Blood Group</dt><dd style={{ margin: 0, fontWeight: 700 }}>{registeredProfile?.bloodGroup || (isDemoPatient ? 'B+' : '—')}</dd>
                          <dt style={{ opacity: 0.7 }}>Mobile</dt><dd style={{ margin: 0, fontWeight: 700 }}>{user?.phone || '01711-223344'}</dd>
                        </dl>
                      </div>
                      <div style={{ position: 'absolute', right: '14px', bottom: '12px', background: '#fff', padding: '4px', borderRadius: '6px', lineHeight: 0 }}>
                        <svg viewBox="0 0 21 21" width="44" height="44" shapeRendering="crispEdges">
                          <rect width="21" height="21" fill="#fff" />
                          <rect x="0" y="0" width="7" height="7" fill="#0B1B36" /><rect x="1" y="1" width="5" height="5" fill="#fff" /><rect x="2" y="2" width="3" height="3" fill="#0B1B36" />
                          <rect x="14" y="0" width="7" height="7" fill="#0B1B36" /><rect x="15" y="1" width="5" height="5" fill="#fff" /><rect x="16" y="2" width="3" height="3" fill="#0B1B36" />
                          <rect x="0" y="14" width="7" height="7" fill="#0B1B36" /><rect x="1" y="15" width="5" height="5" fill="#fff" /><rect x="2" y="16" width="3" height="3" fill="#0B1B36" />
                          <rect x="9" y="3" width="2" height="2" fill="#0B1B36" /><rect x="10" y="8" width="3" height="3" fill="#0B1B36" /><rect x="14" y="12" width="4" height="2" fill="#0B1B36" /><rect x="9" y="15" width="3" height="4" fill="#0B1B36" />
                        </svg>
                      </div>
                    </div>

                    {/* BACK CARD */}
                    <div style={{ width: '340px', height: '215px', borderRadius: '16px', background: '#fff', color: '#0F172A', padding: '14px 18px', border: '1px solid #CBD5E1', fontSize: '12px', boxShadow: '0 8px 20px rgba(15,23,42,0.08)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <strong style={{ color: '#0B1B36', fontSize: '13px' }}>Important Medical Info</strong>
                        <span style={{ fontSize: '10.5px', fontWeight: 800, color: '#0B1B36', background: '#F1F5F9', padding: '2px 8px', borderRadius: '999px' }}>{user?.id || 'P-1042'}</span>
                      </div>
                      <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '4px 10px', margin: 0 }}>
                        <dt style={{ color: '#64748B' }}>Allergy</dt><dd style={{ margin: 0, color: '#B91C1C', fontWeight: 700 }}>Penicillin</dd>
                        <dt style={{ color: '#64748B' }}>Conditions</dt><dd style={{ margin: 0, fontWeight: 600 }}>Type 2 Diabetes, Hypertension</dd>
                        <dt style={{ color: '#64748B' }}>Emergency</dt><dd style={{ margin: 0, fontWeight: 600 }}>{hospitalProfile.emergencyPhone} · {hospitalProfile.phone}</dd>
                      </dl>
                      <p style={{ marginTop: '12px', fontSize: '10.5px', color: '#64748B', lineHeight: 1.45 }}>
                        Please carry this card on every visit. If found, return to {hospitalProfile.name}, {hospitalProfile.address}.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pp-card">
                  <h2 style={{ fontSize: '18px', color: '#0B1B36', margin: '0 0 12px' }}>All Hospital Documents (View &amp; Print)</h2>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    {(
                      [
                        ['apt', 'Appointment Receipt — APT-261227-0457', 'Serial #03 · Follow-up visit with Token Stub & QR', isDemoPatient || appointments.length > 0],
                        ['lab', 'Laboratory Report — RPT-2612-101', 'HbA1c & Lipid Profile · Pathology & Laboratory', isDemoPatient || reports.length > 0],
                        ['inv', 'Tax Invoice — INV-24081', 'Total ৳ 68,500 · Paid ৳ 30,000 · Due ৳ 38,500', isDemoPatient || bills.length > 0],
                        ['dis', 'Discharge Summary — IPD-2612-0183', '08–09 Dec 2026 · Medicine Ward, Bed 12', isDemoPatient],
                        ['med', 'Medical Certificate — MC-261213-088', '3 Days Rest (13–15 Dec 2026) · Verified QR Certificate', isDemoPatient],
                        ['ref', 'Ophthalmology Referral Letter', 'Consultant Medicine → Consultant Ophthalmologist', isDemoPatient],
                        ['idc', 'Patient ID Card (Front & Back)', 'Official card-size ID with QR Code & Barcode', true],
                        ['ph', 'Pharmacy Bill — PH-261213-0312', 'Net Payable: ৳ 735.00 · 80mm Thermal Receipt', isDemoPatient]
                      ] as [PatientDocKind, string, string, boolean][]
                    )
                      .filter(([, , , visible]) => visible)
                      .map(([kind, title, sub]) => (
                      <div key={kind} style={{ padding: '14px 16px', borderRadius: '14px', border: '1px solid #E2E8F0', background: '#F8FAFC', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        <div>
                          <strong style={{ color: '#0B1B36', fontSize: '14.5px' }}>{title}</strong>
                          <div style={{ fontSize: '12.5px', color: '#64748B' }}>{sub}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button type="button" className="btn btn-dark btn-sm" onClick={() => setDocModalKind(kind)}>
                            View
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              setDocModalKind(kind);
                              setTimeout(() => window.print(), 150);
                            }}
                          >
                            Print
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PRESCRIPTION MODAL (EXACT DOCTOR A4 PRESCRIPTION LAYOUT + STICKY NAVBAR) */}
      {selectedRx && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedRx(null);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(13, 27, 54, 0.58)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 9999
          }}
        >
          <style>{`
            .pm-modal { background: #fff; border-radius: 20px; width: 100%; max-width: 860px; max-height: 92vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 24px 60px rgba(13, 27, 54, 0.35); }
            .pm-bar { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 14px 22px; border-bottom: 1px solid #e3e7ef; background: #fff; }
            .pm-bar h3 { font-size: 15.5px; font-weight: 700; color: #0B1B36; margin: 0; }
            .pm-bar p { font-size: 12px; color: #6b7690; margin: 2px 0 0; }
            .pm-x { width: 34px; height: 34px; border-radius: 50%; border: 0; background: #f1f3f8; color: #14213d; display: grid; place-items: center; cursor: pointer; }
            .pm-x:hover { background: #e2e6ef; }
            .pm-scroll { overflow: auto; background: #f3f5f9; padding: 22px 16px; flex: 1; }
            .pm-actions { display: flex; justify-content: flex-end; align-items: center; gap: 10px; padding: 14px 20px; border-top: 1px solid #e3e7ef; background: #fff; }
            .pm-ghost { background: transparent; border: 0; color: #6b7690; font-weight: 600; font-size: 13.5px; padding: 10px 16px; border-radius: 10px; cursor: pointer; }
            .pm-ghost:hover { background: #f1f3f8; color: #14213d; }
            .pm-print { display: inline-flex; align-items: center; gap: 8px; border: 0; background: #0d1b36; color: #fff; font-weight: 700; font-size: 13.5px; padding: 11px 20px; border-radius: 10px; cursor: pointer; }
            .pm-print:hover { background: #16294f; }
            .rx-page { max-width: 794px; margin: 0 auto; background: #ffffff; border: 1px solid #d7dfe9; box-shadow: 0 4px 18px rgba(13,27,54,0.08); display: flex; flex-direction: column; color: #0F172A; font-size: 13.5px; line-height: 1.45; }
            .rx-head { display: flex; justify-content: space-between; gap: 16px; padding: 18px 24px 12px; border-bottom: 4px solid #0B1B36; }
            .rx-head h2 { font-size: 20px; color: #0B1B36; margin: 0; }
            .rx-head .addr { color: #64748B; font-size: 11.5px; margin-top: 2px; }
            .rx-doc { text-align: right; }
            .rx-doc b { font-size: 16px; color: #0B1B36; display: block; }
            .rx-doc div { font-size: 11.5px; color: #64748B; }
            .rx-pt { display: grid; grid-template-columns: 2fr 1fr 1fr 1.1fr; gap: 6px 12px; padding: 10px 24px; border-bottom: 1px solid #c9d3df; background: #f4f6fa; }
            .rx-pt small { display: block; color: #64748B; font-size: 10.5px; text-transform: uppercase; font-weight: 700; }
            .rx-pt b { font-size: 13.5px; color: #0B1B36; }
            .rx-body { display: grid; grid-template-columns: 210px 1fr; flex: 1; }
            .rx-left { border-right: 1px solid #c9d3df; padding: 14px 16px 14px 24px; font-size: 12.5px; }
            .rx-left h4 { font-size: 11px; color: #0B1B36; margin: 12px 0 4px; text-transform: uppercase; letter-spacing: 0.06em; }
            .rx-left h4:first-child { margin-top: 0; }
            .rx-left ul { padding-left: 16px; margin: 0; }
            .rx-vit { display: grid; grid-template-columns: auto 1fr; gap: 2px 10px; }
            .rx-vit span { color: #64748B; }
            .rx-right { padding: 14px 24px 14px 20px; }
            .rx-sym { font-family: Georgia, serif; font-size: 32px; font-weight: 700; color: #0B1B36; line-height: 1; margin-bottom: 8px; }
            .rx-meds { list-style: none; padding: 0; margin: 0; counter-reset: m; }
            .rx-meds li { counter-increment: m; position: relative; padding: 8px 0 8px 26px; border-bottom: 1px dashed #c9d3df; }
            .rx-meds li::before { content: counter(m)"."; position: absolute; left: 0; font-weight: 700; color: #0B1B36; }
            .rx-meds b { display: block; color: #0B1B36; }
            .rx-how { display: flex; flex-wrap: wrap; gap: 4px 14px; font-size: 12.5px; color: #64748B; }
            .rx-how em { font-style: normal; color: #0F172A; font-weight: 600; }
            .rx-sec { margin-top: 14px; }
            .rx-sec h4 { font-size: 11px; color: #0B1B36; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.06em; }
            .rx-sec ul { padding-left: 18px; margin: 0; font-size: 12.5px; }
            .rx-follow { margin-top: 14px; padding: 9px 12px; border: 1px solid #0B1B36; border-radius: 6px; font-size: 12.5px; background: #f8fafc; }
            .rx-sign { display: flex; justify-content: space-between; align-items: flex-end; padding: 12px 24px 12px; }
            .rx-sign .sig { font-family: "Brush Script MT", "Segoe Script", cursive; font-size: 24px; color: #0B1B36; text-align: center; margin-bottom: -2px; }
            .rx-sign .line { width: 190px; border-top: 1px solid #0B1B36; padding-top: 4px; text-align: center; font-size: 12px; }
            .rx-foot { padding: 7px 24px; border-top: 1px solid #c9d3df; background: #f4f6fa; font-size: 11px; color: #64748B; display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
            @media screen and (max-width: 720px) { .rx-body { grid-template-columns: 1fr; } .rx-left { border-right: 0; border-bottom: 1px solid #c9d3df; } .rx-pt { grid-template-columns: 1fr 1fr; } }
            @page { size: A4; margin: 5mm; }
            @media print {
              html, body { width: 100% !important; height: 99vh !important; max-height: 99vh !important; overflow: hidden !important; background: #fff !important; margin: 0 !important; padding: 0 !important; }
              body * { visibility: hidden !important; }
              .pm-modal, .pm-scroll { position: static !important; background: none !important; padding: 0 !important; box-shadow: none !important; max-height: none !important; overflow: visible !important; display: block !important; border-radius: 0 !important; }
              .pm-bar, .pm-actions { display: none !important; }
              .rx-page, .rx-page * { visibility: visible !important; }
              .rx-page {
                position: fixed !important; left: 0 !important; top: 0 !important; width: 100% !important; max-width: none !important;
                height: 98vh !important; min-height: 98vh !important; max-height: 98vh !important; border: 1px solid #c9d3df !important; margin: 0 !important; box-shadow: none !important;
                display: flex !important; flex-direction: column !important;
              }
              .rx-head { display: flex !important; flex-direction: row !important; justify-content: space-between !important; }
              .rx-pt { display: grid !important; grid-template-columns: 2fr 1fr 1fr 1.1fr !important; }
              .rx-body { display: grid !important; grid-template-columns: 210px 1fr !important; flex: 1 !important; }
              .rx-left { border-right: 1px solid #c9d3df !important; border-bottom: 0 !important; }
              * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            }
          `}</style>

          <div className="pm-modal">
            <div className="pm-bar">
              <div>
                <h3>Prescription</h3>
                <p>{selectedRx.id} · {selectedRx.doctorName}</p>
              </div>
              <button type="button" className="pm-x" onClick={() => setSelectedRx(null)} aria-label="Close">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>

            <div className="pm-scroll">
          <div className="rx-page">
            <div className="rx-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src={logoImg} alt="Abraham Healthcare" style={{ height: '46px', background: '#0B1B36', padding: '6px 8px', borderRadius: '10px' }} />
                <div>
                  <h2>{hospitalProfile.name}</h2>
                  <div className="addr">{hospitalProfile.address}<br />Appointment: {hospitalProfile.phone} · {hospitalProfile.email}</div>
                </div>
              </div>
              <div className="rx-doc">
                <b>{selectedRx.doctorName}</b>
                <div>MBBS, FCPS, MD</div>
                <div>Consultant, {selectedRx.doctorDept || 'Medicine'}</div>
                <div>BMDC Reg. No. A-48213</div>
              </div>
            </div>

            <div className="rx-pt">
              <div><small>Patient</small><b>{user?.name || selectedRx.patientName}</b></div>
              <div><small>Age / Sex</small><b>{selectedRx.patientAge || '38'} yrs / {selectedRx.patientSex || 'Male'}</b></div>
              <div><small>Patient ID</small><b>{user?.id || selectedRx.patientId}</b></div>
              <div><small>Date</small><b>{selectedRx.date}</b></div>
            </div>

            <div className="rx-body">
              <div className="rx-left">
                <h4>Chief Complaints</h4>
                <ul>{(selectedRx.complaints || []).map((c, i) => <li key={i}>{c}</li>)}</ul>

                <h4>On Examination</h4>
                <div className="rx-vit">
                  <span>BP</span><b>{selectedRx.vitals?.bp || '120/80 mmHg'}</b>
                  <span>Pulse</span><b>{selectedRx.vitals?.pulse || '76 /min'}</b>
                  <span>Temp</span><b>{selectedRx.vitals?.temp || '98.4 °F'}</b>
                  <span>Weight</span><b>{selectedRx.vitals?.weight || '70 kg'}</b>
                  <span>SpO₂</span><b>{selectedRx.vitals?.spo2 || '98 %'}</b>
                </div>

                <h4>Diagnosis</h4>
                <ul>{(selectedRx.diagnosis || []).map((d, i) => <li key={i}>{d}</li>)}</ul>

                <h4>Known Allergy</h4>
                <p style={{ margin: 0 }}>
                  <b style={{ color: selectedRx.allergies === 'None known' ? '#0F172A' : '#a8281f' }}>
                    {selectedRx.allergies || 'None known'}
                  </b>
                </p>

                <h4>Investigations</h4>
                <ul>{(selectedRx.investigations || []).map((inv, i) => <li key={i}>{inv}</li>)}</ul>
              </div>

              <div className="rx-right">
                <div className="rx-sym">Rx</div>
                <ol className="rx-meds">
                  {(selectedRx.meds || []).map((m, i) => (
                    <li key={i}>
                      <b>{m.medicine}</b>
                      <div className="rx-how">
                        <span><em>{m.frequency}</em></span>
                        {m.dose && <span>{m.dose}</span>}
                        {m.days && <span>Continue for <em>{m.days}</em></span>}
                      </div>
                    </li>
                  ))}
                </ol>

                {(selectedRx.advice || []).length > 0 && (
                  <div className="rx-sec">
                    <h4>Advice</h4>
                    <ul>{selectedRx.advice.map((a, i) => <li key={i}>{a}</li>)}</ul>
                  </div>
                )}

                {selectedRx.followUp && (
                  <div className="rx-follow"><b>Follow-up:</b> {selectedRx.followUp}</div>
                )}
              </div>
            </div>

            <div className="rx-sign">
              <div style={{ fontSize: '12px', color: '#64748B' }}>Chamber hours: Sun–Wed, 9:00 am – 1:00 pm</div>
              <div>
                <div className="sig">{selectedRx.doctorName.replace(/^Dr\.\s*/i, '')}</div>
                <div className="line">{selectedRx.doctorName}</div>
              </div>
            </div>
            <div className="rx-foot">
              <span>This is a computer-generated prescription · {hospitalProfile.name}</span>
              <span>Emergency: {hospitalProfile.emergencyPhone}</span>
            </div>
          </div>
            </div>

            <div className="pm-actions">
              <button type="button" className="pm-ghost" onClick={() => setSelectedRx(null)}>Close</button>
              <button type="button" className="pm-print" onClick={() => window.print()}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2" /><rect x="6" y="14" width="12" height="7" rx="1" /></svg>
                Print / Save as PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT MODAL */}
      {payTarget && (
        <div role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, background: 'rgba(6,17,36,0.6)', zIndex: 9999, display: 'grid', placeItems: 'center', padding: '16px' }}>
          <form onSubmit={handleConfirmPayment} style={{ background: '#fff', borderRadius: '16px', width: 'min(460px, 100%)', padding: '24px' }}>
            <h3 style={{ margin: '0 0 8px', color: '#0B1B36' }}>Pay Invoice {payTarget.id}</h3>
            <p style={{ fontSize: '13.5px', color: '#64748B', margin: '0 0 14px' }}>
              {payTarget.n} — <strong>Due: {taka(payTarget.a - payTarget.p)}</strong>
            </p>
            <div style={{ display: 'grid', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>Amount to pay (৳)</label>
                <input type="number" min={1} max={payTarget.a - payTarget.p} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} required style={{ width: '100%', padding: '9px 11px', borderRadius: '8px', border: '1px solid #E2E8F0' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>Payment method</label>
                <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} style={{ width: '100%', padding: '9px 11px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                  <option>bKash</option>
                  <option>Nagad</option>
                  <option>Card</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, marginBottom: '4px' }}>
                  {payMethod === 'Card' ? 'Last 4 digits of card' : 'Mobile number (01XXXXXXXXX)'}
                </label>
                <input type="text" placeholder={payMethod === 'Card' ? '1234' : '017XXXXXXXX'} value={payRef} onChange={(e) => setPayRef(e.target.value)} required style={{ width: '100%', padding: '9px 11px', borderRadius: '8px', border: '1px solid #E2E8F0' }} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setPayTarget(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Confirm Payment</button>
            </div>
          </form>
        </div>
      )}

      {/* BILL RECEIPT MODAL (POPUP SHELL + 1-PAGE PRINT) */}
      {billReceiptTarget && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBillReceiptTarget(null);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(13, 27, 54, 0.58)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 9999
          }}
        >
          <style>{`
            .pr-modal { background: #fff; border-radius: 20px; width: 100%; max-width: 720px; max-height: 92vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 24px 60px rgba(13, 27, 54, 0.35); }
            .pr-mbar { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 14px 22px; border-bottom: 1px solid #e3e7ef; background: #fff; }
            .pr-mbar h3 { font-size: 15.5px; font-weight: 700; color: #0B1B36; margin: 0; }
            .pr-mbar p { font-size: 12px; color: #6b7690; margin: 2px 0 0; }
            .pr-mx { width: 34px; height: 34px; border-radius: 50%; border: 0; background: #f1f3f8; color: #14213d; display: grid; place-items: center; cursor: pointer; }
            .pr-mx:hover { background: #e2e6ef; }
            .pr-scroll { overflow: auto; background: #f3f5f9; padding: 22px 16px; flex: 1; }
            .pr-paper { max-width: 640px; margin: 0 auto; background: #fff; border: 1px solid #d7dfe9; box-shadow: 0 4px 18px rgba(13,27,54,0.08); color: #0F172A; font-size: 13.5px; line-height: 1.48; overflow: hidden; }
            .pr-actions { display: flex; justify-content: flex-end; align-items: center; gap: 10px; padding: 14px 20px; border-top: 1px solid #e3e7ef; background: #fff; }
            .pr-ghost { background: transparent; border: 0; color: #6b7690; font-weight: 600; font-size: 13.5px; padding: 10px 16px; border-radius: 10px; cursor: pointer; }
            .pr-ghost:hover { background: #f1f3f8; color: #14213d; }
            .pr-print { display: inline-flex; align-items: center; gap: 8px; border: 0; background: #0d1b36; color: #fff; font-weight: 700; font-size: 13.5px; padding: 11px 20px; border-radius: 10px; cursor: pointer; }
            .pr-print:hover { background: #16294f; }
            @page { size: A4; margin: 5mm; }
            @media print {
              html, body { width: 100% !important; height: 99vh !important; max-height: 99vh !important; overflow: hidden !important; background: #fff !important; margin: 0 !important; padding: 0 !important; }
              body * { visibility: hidden !important; }
              .pr-modal, .pr-scroll { position: static !important; background: none !important; padding: 0 !important; box-shadow: none !important; max-height: none !important; overflow: visible !important; display: block !important; border-radius: 0 !important; }
              .pr-mbar, .pr-actions { display: none !important; }
              .pr-paper, .pr-paper * { visibility: visible !important; }
              .pr-paper { position: fixed !important; left: 0 !important; right: 0 !important; top: 0 !important; margin: 0 auto !important; max-width: 640px !important; box-shadow: none !important; }
              * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            }
          `}</style>

          <div className="pr-modal">
            <div className="pr-mbar">
              <div>
                <h3>Payment Receipt</h3>
                <p>{billReceiptTarget.id}</p>
              </div>
              <button type="button" className="pr-mx" onClick={() => setBillReceiptTarget(null)} aria-label="Close">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>

            <div className="pr-scroll">
            <div className="pr-paper">
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', padding: '18px 24px 12px', borderBottom: '4px solid #0B1B36', position: 'relative' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <img src={logoImg} alt={hospitalProfile.name} style={{ height: '42px', background: '#0B1B36', padding: '5px 7px', borderRadius: '9px' }} />
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', color: '#0B1B36' }}>{hospitalProfile.name}</h3>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>{hospitalProfile.address} · {hospitalProfile.phone}</div>
                </div>
              </div>
              <div style={{ textAlign: 'right', fontSize: '11.5px', color: '#64748B' }}>
                <b style={{ display: 'block', fontSize: '14px', color: '#0B1B36' }}>RECEIPT</b>
                {billReceiptTarget.id}<br />{billReceiptTarget.d}
              </div>
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: '-7px', height: '3px', background: '#F2CB05' }} />
            </div>

            <div style={{ marginTop: '7px', background: '#0B1B36', color: '#F2CB05', padding: '6px 24px', fontSize: '11.5px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', display: 'flex', justifyContent: 'space-between' }}>
              <span>Official Payment Receipt</span>
              <span>{billReceiptTarget.a - billReceiptTarget.p <= 0 ? 'Settled' : 'Part Paid'}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 14px', padding: '10px 24px', background: '#F4F7FB', borderBottom: '1px solid #D3DCE8', fontSize: '13px' }}>
              <div><small style={{ display: 'block', color: '#64748B', fontSize: '10.5px', textTransform: 'uppercase' }}>Patient</small><b>{user?.name || 'Md. Abdul Karim'}</b></div>
              <div><small style={{ display: 'block', color: '#64748B', fontSize: '10.5px', textTransform: 'uppercase' }}>Patient ID</small><b>{user?.id || 'P-1042'}</b></div>
              <div style={{ gridColumn: '1 / -1' }}><small style={{ display: 'block', color: '#64748B', fontSize: '10.5px', textTransform: 'uppercase' }}>Description</small><b>{billReceiptTarget.n}</b></div>
            </div>

            <div style={{ padding: '16px 24px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#0B1B36', color: '#fff' }}>
                    <th style={{ textAlign: 'left', padding: '7px 10px', fontSize: '12px' }}>Date</th>
                    <th style={{ textAlign: 'left', padding: '7px 10px', fontSize: '12px' }}>Payment Method</th>
                    <th style={{ textAlign: 'right', padding: '7px 10px', fontSize: '12px' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {billReceiptTarget.pay.map((p, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #E2E8F0' }}>
                      <td style={{ padding: '8px 10px' }}>{p[0]}</td>
                      <td style={{ padding: '8px 10px' }}>{p[1]}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{taka(p[2])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', gap: '16px', flexWrap: 'wrap' }}>
                <span style={{
                  border: `3px solid ${billReceiptTarget.a - billReceiptTarget.p <= 0 ? '#1d7a45' : '#a86b00'}`,
                  color: billReceiptTarget.a - billReceiptTarget.p <= 0 ? '#1d7a45' : '#a86b00',
                  fontWeight: 800,
                  letterSpacing: '0.1em',
                  padding: '2px 14px',
                  borderRadius: '8px',
                  transform: 'rotate(-8deg)',
                  fontSize: '18px'
                }}>
                  {billReceiptTarget.a - billReceiptTarget.p <= 0 ? 'PAID' : 'PART PAID'}
                </span>

                <div style={{ border: '1px solid #D3DCE8', borderRadius: '10px', padding: '10px 14px', minWidth: '210px', fontSize: '13px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Invoice Total</span><b>{taka(billReceiptTarget.a)}</b></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Total Paid</span><b style={{ color: '#166534' }}>{taka(billReceiptTarget.p)}</b></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1.5px solid #0B1B36', marginTop: '6px', paddingTop: '6px', fontSize: '15px' }}>
                    <span>Balance Due</span><b style={{ color: billReceiptTarget.a - billReceiptTarget.p > 0 ? '#B91C1C' : '#166534' }}>{taka(billReceiptTarget.a - billReceiptTarget.p)}</b>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ padding: '8px 24px', borderTop: '1px solid #D3DCE8', background: '#F4F7FB', fontSize: '11px', color: '#64748B', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
              <span>Computer-generated receipt · {hospitalProfile.name}</span>
              <span>Emergency: {hospitalProfile.emergencyPhone}</span>
            </div>
          </div>
            </div>

            <div className="pr-actions">
              <button type="button" className="pr-ghost" onClick={() => setBillReceiptTarget(null)}>Close</button>
              <button type="button" className="pr-print" onClick={() => window.print()}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2" /><rect x="6" y="14" width="12" height="7" rx="1" /></svg>
                Print / Save as PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {receiptReport && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setReceiptReport(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(13, 27, 54, 0.58)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 9999
          }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '720px' }}>
            <LabTestReceipt report={receiptReport} onClose={() => setReceiptReport(null)} />
          </div>
        </div>
      )}
      {fullReport && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setFullReport(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(13, 27, 54, 0.58)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 9999
          }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '860px' }}>
            <LabReportView report={fullReport} onClose={() => setFullReport(null)} />
          </div>
        </div>
      )}
      {docModalKind && (
        <PatientDocumentModal
          kind={docModalKind}
          user={user}
          hospital={hospitalProfile}
          onClose={() => setDocModalKind(null)}
        />
      )}

      {toastMsg && (
        <div
          role="status"
          style={{
            position: 'fixed',
            bottom: '22px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#0B1B36',
            color: '#fff',
            padding: '10px 20px',
            borderRadius: '999px',
            fontWeight: 700,
            fontSize: '13.5px',
            zIndex: 10000,
            boxShadow: '0 8px 24px rgba(11,27,54,0.25)'
          }}
        >
          {toastMsg}
        </div>
      )}
    </main>
  );
};
