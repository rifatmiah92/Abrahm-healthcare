import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LabTestReceipt } from '../components/LabTestReceipt';

interface LabTestItem {
  id: string;
  n: string;
  c: string;
  s: string;
  h: number;
  p: number;
  f: number;
  ho: boolean;
  pop: boolean;
  d: string;
}

interface HealthPackage {
  id: string;
  n: string;
  it: string[];
  p: number;
  tag: string;
  sum: number;
  f: number;
  h: number;
  ho: boolean;
}

const mkTest = (
  id: string,
  n: string,
  c: string,
  s: string,
  h: number,
  p: number,
  f: number,
  ho: number,
  pop: number,
  d: string
): LabTestItem => ({ id, n, c, s, h, p, f, ho: Boolean(ho), pop: Boolean(pop), d });

const TESTS: LabTestItem[] = [
  mkTest('CBC', 'Complete blood count (CBC)', 'Blood', 'Blood', 4, 600, 0, 1, 1, 'Checks haemoglobin, white cells and platelets. Helps find anaemia and infection.'),
  mkTest('ESR', 'ESR', 'Blood', 'Blood', 3, 250, 0, 1, 0, 'A general marker of inflammation in the body.'),
  mkTest('BG', 'Blood group and Rh', 'Blood', 'Blood', 2, 200, 0, 1, 0, 'Tells your ABO blood group and Rh factor.'),
  mkTest('FBS', 'Fasting blood glucose', 'Diabetes', 'Blood', 2, 150, 8, 1, 1, 'Sugar level after an overnight fast. First test for diabetes.'),
  mkTest('PPBS', '2-hour post-meal glucose', 'Diabetes', 'Blood', 2, 150, 0, 1, 0, 'Sugar level two hours after eating.'),
  mkTest('HBA', 'HbA1c', 'Diabetes', 'Blood', 6, 900, 0, 1, 1, 'Average blood sugar over the last 3 months. No fasting needed.'),
  mkTest('OGTT', 'Glucose tolerance test (OGTT)', 'Diabetes', 'Blood', 4, 450, 8, 1, 0, 'Checks how your body handles a sugar drink. Used for pregnancy and prediabetes.'),
  mkTest('LIP', 'Lipid profile', 'Heart', 'Blood', 6, 1200, 10, 1, 1, 'Cholesterol, HDL, LDL and triglycerides. Shows heart risk.'),
  mkTest('ECG', 'ECG', 'Heart', 'No sample', 1, 500, 0, 0, 0, 'Records the electrical activity of your heart. Takes 10 minutes.'),
  mkTest('TRO', 'Troponin I', 'Heart', 'Blood', 2, 1500, 0, 1, 0, 'A marker used when heart muscle injury is suspected.'),
  mkTest('ECHO', 'Echocardiography', 'Heart', 'No sample', 3, 3500, 0, 0, 0, 'Ultrasound of the heart. Shows pumping strength and valves.'),
  mkTest('LFT', 'Liver function test (LFT)', 'Liver and kidney', 'Blood', 6, 1100, 0, 1, 1, 'ALT, AST and bilirubin. Shows how well the liver is working.'),
  mkTest('CRE', 'Serum creatinine', 'Liver and kidney', 'Blood', 3, 350, 0, 1, 0, 'A basic check of kidney function.'),
  mkTest('KFT', 'Kidney function test (KFT)', 'Liver and kidney', 'Blood', 6, 900, 0, 1, 0, 'Creatinine, urea and electrolytes for a fuller kidney check.'),
  mkTest('URIC', 'Uric acid', 'Liver and kidney', 'Blood', 4, 400, 0, 1, 0, 'High levels are linked to gout and kidney stones.'),
  mkTest('TSH', 'Thyroid stimulating hormone (TSH)', 'Thyroid', 'Blood', 24, 800, 0, 1, 1, 'First test for an under- or over-active thyroid.'),
  mkTest('THY', 'Thyroid panel (T3, T4, TSH)', 'Thyroid', 'Blood', 24, 1800, 0, 1, 0, 'Complete thyroid hormone check.'),
  mkTest('VITD', 'Vitamin D (25-OH)', 'Vitamins', 'Blood', 24, 2200, 0, 1, 1, 'Low levels cause bone pain and weakness.'),
  mkTest('B12', 'Vitamin B12', 'Vitamins', 'Blood', 24, 1600, 0, 1, 0, 'Low levels cause tiredness and tingling in hands and feet.'),
  mkTest('DENG', 'Dengue NS1 antigen', 'Infection', 'Blood', 3, 1000, 0, 1, 0, 'Early test for dengue, best in the first 5 days of fever.'),
  mkTest('WID', 'Typhoid (Widal)', 'Infection', 'Blood', 4, 400, 0, 1, 0, 'Helps diagnose typhoid fever.'),
  mkTest('HBS', 'Hepatitis B (HBsAg)', 'Infection', 'Blood', 4, 500, 0, 1, 0, 'Screens for hepatitis B infection.'),
  mkTest('CXR', 'Chest X-ray', 'Imaging', 'No sample', 2, 600, 0, 0, 0, 'Looks at the lungs, heart size and ribs.'),
  mkTest('USG', 'Ultrasound, whole abdomen', 'Imaging', 'No sample', 3, 1500, 6, 0, 0, 'Liver, gallbladder, kidneys, spleen and pelvis. Come with a full bladder.'),
  mkTest('URE', 'Urine routine exam', 'Urine and stool', 'Urine', 2, 250, 0, 1, 1, 'Checks for infection, sugar and protein in urine.'),
  mkTest('STO', 'Stool routine exam', 'Urine and stool', 'Stool', 3, 250, 0, 1, 0, 'Looks for infection, blood and parasites.'),
  mkTest('UCUL', 'Urine culture', 'Urine and stool', 'Urine', 48, 900, 0, 1, 0, 'Finds the germ causing a urine infection and the right antibiotic.')
];

const RAW_PACKAGES = [
  { id: 'PK1', n: 'Basic health check', it: ['CBC', 'FBS', 'CRE', 'URE', 'LIP'], p: 1999, tag: 'For adults' },
  { id: 'PK2', n: 'Diabetes care', it: ['FBS', 'HBA', 'LIP', 'CRE', 'URE'], p: 2200, tag: 'Sugar control' },
  { id: 'PK3', n: 'Heart health', it: ['LIP', 'ECG', 'FBS', 'CRE', 'TRO'], p: 2900, tag: 'Heart risk' },
  { id: 'PK4', n: 'Full body check-up', it: ['CBC', 'FBS', 'HBA', 'LIP', 'LFT', 'KFT', 'TSH', 'VITD', 'URE'], p: 5999, tag: 'Complete' }
];

const byId = (id: string) => TESTS.find((t) => t.id === id);

const PACKAGES: HealthPackage[] = RAW_PACKAGES.map((pk) => {
  const ts = pk.it.map(byId).filter((x): x is LabTestItem => Boolean(x));
  return {
    ...pk,
    sum: ts.reduce((s, t) => s + t.p, 0),
    f: Math.max(...ts.map((t) => t.f)),
    h: Math.max(...ts.map((t) => t.h)),
    ho: ts.every((t) => t.ho)
  };
});

const CATEGORIES = ['All', ...Array.from(new Set(TESTS.map((t) => t.c)))];
const SLOTS = ['07:00 – 10:00', '10:00 – 13:00', '14:00 – 17:00', '17:00 – 20:00'];

function taka(n: number) {
  return '৳ ' + n.toLocaleString('en-IN');
}

function formatHrs(h: number) {
  return h < 24 ? `${h}${h === 1 ? ' hr' : ' hrs'}` : `${Math.round(h / 24)}${h <= 24 ? ' day' : ' days'}`;
}

export const ServicesPage: React.FC = () => {
  const { user } = useAuth();
  const [cat, setCat] = useState<string>('All');
  const [searchInput, setSearchInput] = useState<string>('');
  const [query, setQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'pop' | 'lo' | 'hi' | 'fast'>('pop');
  const [cart, setCart] = useState<string[]>([]);

  // Booking modal state
  const [modalMode, setModalMode] = useState<'closed' | 'review' | 'confirmed'>('closed');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [address, setAddress] = useState('');
  const [collectionType, setCollectionType] = useState<'lab' | 'home'>('lab');
  const [dayOffset, setDayOffset] = useState<number>(0);
  const [slot, setSlot] = useState<string>(SLOTS[0]);
  const [paymentMethod, setPaymentMethod] = useState<'bKash' | 'Nagad' | 'Card'>('bKash');
  const [paymentRef, setPaymentRef] = useState('');
  const [formError, setFormError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [showReceiptModal, setShowReceiptModal] = useState<boolean>(false);

  const [confirmedData, setConfirmedData] = useState<{
    id: string;
    reportId: string;
    name: string;
    phone: string;
    addr: string;
    type: 'lab' | 'home';
    when: string;
    isoDate: string;
    items: string[];
    customTests: { name: string; price: number }[];
    total: number;
    fasting: number;
    paymentMethod: string;
    paymentRef: string;
    symptoms: string;
  } | null>(null);

  const [patientProfileMeta, setPatientProfileMeta] = useState<{ age?: string; gender?: string }>({});

  useEffect(() => {
    if (!user) return;
    let savedProfile: { name?: string; phone?: string; address?: string; age?: string; gender?: string } = {};
    try {
      const byId = localStorage.getItem(`ah_patient_profile_${user.id}`);
      const byEmail = user.email ? localStorage.getItem(`ah_patient_profile_email_${user.email.toLowerCase()}`) : null;
      const raw = byId || byEmail;
      if (raw) savedProfile = JSON.parse(raw);
    } catch {
      savedProfile = {};
    }
    setPatientName((prev) => prev || savedProfile.name || user.name || '');
    setPatientPhone((prev) => prev || savedProfile.phone || user.phone || '');
    setAddress((prev) => prev || savedProfile.address || '');
    setPatientProfileMeta({ age: savedProfile.age, gender: savedProfile.gender });
  }, [user]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalMode !== 'closed') setModalMode('closed');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalMode]);

  const getItem = (id: string) => byId(id) || PACKAGES.find((p) => p.id === id);

  const toggleItem = (id: string) => {
    setCart((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const subtotal = useMemo(() => cart.reduce((s, id) => s + (getItem(id)?.p || 0), 0), [cart]);
  const homeCollectionAllowed = useMemo(() => cart.every((id) => getItem(id)?.ho), [cart]);
  const collectionFee = collectionType === 'home' && subtotal < 3000 ? 150 : 0;
  const maxFasting = useMemo(() => Math.max(0, ...cart.map((id) => getItem(id)?.f || 0)), [cart]);
  const maxReportHours = useMemo(() => Math.max(0, ...cart.map((id) => getItem(id)?.h || 0)), [cart]);

  const filteredTests = useMemo(() => {
    const ql = query.trim().toLowerCase();
    const list = TESTS.filter(
      (t) =>
        (cat === 'All' || t.c === cat) &&
        (!ql || `${t.n} ${t.c} ${t.d}`.toLowerCase().includes(ql))
    );
    return [...list].sort((x, y) => {
      if (sortBy === 'lo') return x.p - y.p;
      if (sortBy === 'hi') return y.p - x.p;
      if (sortBy === 'fast') return x.h - y.h;
      return Number(y.pop) - Number(x.pop) || x.n.localeCompare(y.n);
    });
  }, [cat, query, sortBy]);

  const dayOptions = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const label =
        i === 0
          ? 'Today'
          : i === 1
          ? 'Tomorrow'
          : d.toLocaleDateString('en-GB', { weekday: 'long' });
      return {
        value: i,
        label: `${label}, ${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' })}`,
        iso: d.toISOString().split('T')[0]
      };
    });
  }, []);

  const openReviewModal = () => {
    if (!cart.length) return;
    if (!homeCollectionAllowed && collectionType === 'home') {
      setCollectionType('lab');
    }
    setFormError('');
    setModalMode('review');
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = patientName.trim();
    const p = patientPhone.trim();
    const a = address.trim();
    const sym = symptoms.trim();
    const pref = paymentRef.trim();

    if (!n) {
      setFormError('Enter the patient name.');
      return;
    }
    if (!/^01\d{9}$/.test(p)) {
      setFormError('Enter an 11-digit mobile number starting with 01.');
      return;
    }
    if (!sym) {
      setFormError('Please enter your symptoms or reason for this test.');
      return;
    }
    if (collectionType === 'home' && !a) {
      setFormError('Enter the address for home collection.');
      return;
    }
    if (!pref) {
      setFormError(`Enter your ${paymentMethod} number or transaction reference to complete payment.`);
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const chosenDay = dayOptions[dayOffset] || dayOptions[0];
      const itemObjs = cart.map((id) => getItem(id)).filter(Boolean) as { n: string; p: number }[];
      const itemNames = itemObjs.map((it) => it.n);
      const customTests = itemObjs.map((it) => ({ name: it.n, price: it.p }));
      const total = subtotal + collectionFee;
      const reportId = `INV-${Math.floor(10000 + Math.random() * 89999)}`;
      const patientId = user?.id || `PT-${Math.floor(10000 + Math.random() * 89999)}`;

      // Sync diagnostic booking to backend appointments queue & Pending/Processing Lab Reports
      await apiService.createAppointment({
        patientName: n,
        phone: p,
        email: user?.email || '',
        department: 'Diagnostics',
        doctorName: 'Lab & Diagnostic Center',
        date: chosenDay.iso,
        time: slot,
        notes: `[LAB BOOKING ${reportId} | PAID ${taka(total)} via ${paymentMethod}] Symptoms: ${sym} | Tests: ${itemNames.join(', ')}`
      });

      await apiService.bookLabReport({
        invoiceNo: reportId,
        patientName: n,
        patientAge: patientProfileMeta.age ? `${patientProfileMeta.age} Yrs` : '34 Yrs',
        patientGender: patientProfileMeta.gender || 'Male',
        phone: p,
        testName: itemNames.join(', '),
        date: chosenDay.iso,
        summary: `Payment of ${taka(total)} cleared via ${paymentMethod} (${pref}). Sample scheduled for ${chosenDay.label}, ${slot}.`
      });

      // Save processing report so searching Report ID + Phone on /reports immediately finds it
      try {
        const rawReports = localStorage.getItem('ah_booked_reports');
        const bookedReports = rawReports ? JSON.parse(rawReports) : [];
        bookedReports.unshift({
          id: patientId,
          invoiceNo: reportId,
          patientName: n,
          patientAge: '34 Yrs',
          patientGender: 'Male',
          phone: p,
          doctor: 'Lab & Diagnostic Center',
          department: 'Diagnostics & Pathology',
          testName: itemNames.join(', '),
          date: chosenDay.iso,
          status: 'Processing',
          results: [],
          summary: `Payment of ${taka(total)} cleared via ${paymentMethod} (${pref}). Sample scheduled for ${chosenDay.label}, ${slot}.`,
          pathologist: 'Dr. Shabnam Rahman (Chief Pathologist)'
        });
        localStorage.setItem('ah_booked_reports', JSON.stringify(bookedReports));
      } catch {
        // ignore storage error
      }

      // Save Test Receipt Notification for Patient Portal
      try {
        const rawNotif = localStorage.getItem('ah_test_receipt_notifications');
        const notifs = rawNotif ? JSON.parse(rawNotif) : [];
        notifs.unshift({
          id: reportId,
          patientId,
          userId: user?.id || 'guest',
          patientName: n,
          phone: p,
          tests: itemNames,
          customTests,
          total,
          paymentMethod,
          paymentRef: pref,
          paidAt: new Date().toISOString(),
          dateLabel: chosenDay.label,
          isoDate: chosenDay.iso,
          slot,
          collectionType,
          address: a,
          symptoms: sym,
          read: false
        });
        localStorage.setItem('ah_test_receipt_notifications', JSON.stringify(notifs));
      } catch {
        // ignore storage error
      }

      const bookingId = `TB-${Math.floor(10000 + Math.random() * 89999)}`;
      setConfirmedData({
        id: bookingId,
        reportId,
        name: n,
        phone: p,
        addr: a,
        type: collectionType,
        when: `${chosenDay.label}, ${slot}`,
        isoDate: chosenDay.iso,
        items: itemNames,
        customTests,
        total,
        fasting: maxFasting,
        paymentMethod,
        paymentRef: pref,
        symptoms: sym
      });
      setCart([]);
      setSymptoms('');
      setPaymentRef('');
      setModalMode('confirmed');
    } finally {
      setSubmitting(false);
    }
  };

  const applySearch = (val: string) => {
    setSearchInput(val);
    setQuery(val.trim());
    setCat('All');
    const el = document.getElementById('all-lab-tests');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main style={{ background: '#F4F7FB', color: '#0B1B36', paddingBottom: cart.length > 0 ? '96px' : '64px' }}>
      <style>{`
        .srv-hero { background: linear-gradient(125deg, #061124 0%, #0B1B36 58%, #132A4F 100%); color: #fff; position: relative; overflow: hidden; }
        .srv-hi { max-width: 1160px; margin: 0 auto; padding: 48px 20px 64px; display: grid; grid-template-columns: 1.25fr 1fr; gap: 28px; align-items: center; }
        .srv-eb { display: inline-block; background: rgba(242, 203, 5, 0.16); color: #F2CB05; padding: 4px 14px; border-radius: 999px; font-size: 12.5px; font-weight: 700; margin-bottom: 14px; border: 1px solid rgba(242, 203, 5, 0.3); }
        .srv-hero h1 { font-size: 40px; line-height: 1.15; margin: 0 0 12px; color: #fff; }
        .srv-hero h1 em { font-style: normal; color: #F2CB05; }
        .srv-hero p { font-size: 16.5px; color: rgba(255,255,255,0.82); max-width: 520px; margin: 0; }
        .srv-sb { display: flex; gap: 8px; margin: 22px 0 12px; max-width: 520px; }
        .srv-sb input { flex: 1; font: inherit; padding: 13px 16px; border: 0; border-radius: 12px; color: #0B1B36; background: #fff; }
        .srv-sb button { font: inherit; font-weight: 700; background: #F2CB05; color: #0B1B36; border: 0; border-radius: 12px; padding: 0 22px; cursor: pointer; }
        .srv-sb button:hover { filter: brightness(0.95); }
        .srv-pc { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; font-size: 13px; color: rgba(255,255,255,0.8); }
        .srv-pc button { font: inherit; font-size: 12.5px; background: rgba(255,255,255,0.12); color: #fff; border: 1px solid rgba(255,255,255,0.28); border-radius: 999px; padding: 3px 12px; cursor: pointer; }
        .srv-pc button:hover { background: rgba(255,255,255,0.22); }
        .srv-st { max-width: 1160px; margin: -28px auto 0; padding: 0 20px; position: relative; z-index: 2; }
        .srv-sg { background: #fff; border-radius: 16px; border: 1px solid #E2E8F0; box-shadow: 0 10px 28px rgba(11, 27, 54, 0.06); display: grid; grid-template-columns: repeat(4, 1fr); padding: 16px 8px; }
        .srv-sg div { text-align: center; padding: 4px 10px; border-right: 1px solid #E2E8F0; }
        .srv-sg div:last-child { border: 0; }
        .srv-sg b { font-size: 22px; color: #0B1B36; display: block; line-height: 1.3; }
        .srv-sg small { color: #64748B; font-size: 13px; }
        .srv-sec { max-width: 1160px; margin: 0 auto; padding: 38px 20px 0; }
        .srv-sec h2 { font-size: 24px; color: #0B1B36; margin: 0 0 4px; }
        .srv-sec > p { color: #64748B; margin: 0 0 18px; }
        .srv-pk { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; }
        .srv-pkc { background: #fff; border: 1px solid #E2E8F0; border-radius: 16px; padding: 18px; display: flex; flex-direction: column; box-shadow: 0 4px 16px rgba(11,27,54,0.04); position: relative; }
        .srv-pkc .sv { position: absolute; top: 14px; right: 14px; background: rgba(242,203,5,0.2); color: #854D0E; font-weight: 800; font-size: 11.5px; padding: 3px 10px; border-radius: 999px; }
        .srv-pkc h3 { font-size: 18px; padding-right: 84px; margin: 4px 0 0; color: #0B1B36; }
        .srv-pkc ul { margin: 10px 0 12px; padding-left: 18px; color: #64748B; font-size: 13px; flex: 1; }
        .srv-pr { display: flex; align-items: baseline; gap: 8px; margin-bottom: 12px; }
        .srv-pr b { font-size: 23px; color: #0B1B36; }
        .srv-pr s { color: #94A3B8; font-size: 14px; }
        .srv-fl { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 14px; }
        .srv-chip { font: inherit; font-size: 13.5px; font-weight: 600; padding: 7px 14px; border-radius: 999px; border: 1px solid #CBD5E1; background: #fff; cursor: pointer; color: #0B1B36; }
        .srv-chip.on { background: #0B1B36; color: #F2CB05; border-color: #0B1B36; }
        .srv-chip small { opacity: 0.72; margin-left: 4px; }
        .srv-gr { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
        .srv-tc { background: #fff; border: 1px solid #E2E8F0; border-radius: 16px; padding: 16px 18px; display: flex; flex-direction: column; box-shadow: 0 2px 10px rgba(11,27,54,0.03); transition: transform 0.15s, border-color 0.15s; }
        .srv-tc:hover { transform: translateY(-2px); border-color: #94A3B8; }
        .srv-tc.in { border-color: #0B1B36; background: #F8FAFC; }
        .srv-mt { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; }
        .srv-mt span { font-size: 12px; background: #F1F5F9; border-radius: 6px; padding: 2px 8px; color: #334155; }
        .srv-mt .fa { background: #FEF3C7; color: #92400E; }
        .srv-mt .ho { background: #DCFCE7; color: #166534; }
        .srv-how { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
        .srv-how > div { background: #fff; border-radius: 14px; padding: 18px; border: 1px solid #E2E8F0; }
        .srv-how b.n { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: #0B1B36; color: #F2CB05; margin-bottom: 8px; }
        .srv-cb { position: fixed; left: 0; right: 0; bottom: 0; background: #0B1B36; color: #fff; z-index: 40; box-shadow: 0 -8px 24px rgba(6,17,36,0.2); }
        .srv-cbi { max-width: 1160px; margin: 0 auto; padding: 12px 20px; display: flex; justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap; }
        @media (max-width: 860px) {
          .srv-hi { grid-template-columns: 1fr; padding-top: 32px; }
          .srv-art { display: none; }
          .srv-hero h1 { font-size: 30px; }
          .srv-sg { grid-template-columns: 1fr 1fr; gap: 10px 0; }
          .srv-sg div:nth-child(2) { border: 0; }
        }
        @media print {
          .srv-hero, .srv-st, .srv-sec, .srv-cb { display: none !important; }
        }
      `}</style>

      {/* HERO */}
      <section className="srv-hero">
        <div className="srv-hi">
          <div>
            <span className="srv-eb">Diagnostics &amp; Imaging</span>
            <h1>Book your lab tests <em>online</em>, get reports on your phone</h1>
            <p>Choose from blood, sugar, heart, thyroid, vitamin and imaging tests. Visit the lab or let us collect your sample at home.</p>
            <div className="srv-sb">
              <input
                type="search"
                placeholder="Search a test, e.g. HbA1c, thyroid, CBC"
                aria-label="Search tests"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') applySearch(searchInput);
                }}
              />
              <button type="button" onClick={() => applySearch(searchInput)}>Search</button>
            </div>
            <div className="srv-pc">
              <span>Popular:</span>
              {['Blood count', 'HbA1c', 'Thyroid', 'Vitamin'].map((term) => (
                <button key={term} type="button" onClick={() => applySearch(term)}>
                  {term === 'Vitamin' ? 'Vitamin D' : term}
                </button>
              ))}
            </div>
          </div>

          <div className="srv-art" aria-hidden="true" style={{ display: 'grid', placeItems: 'center' }}>
            <svg viewBox="0 0 420 300" style={{ width: '100%', maxWidth: '400px', height: 'auto' }}>
              <defs>
                <linearGradient id="srvGl" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0.12" />
                </linearGradient>
              </defs>
              <circle cx="210" cy="150" r="130" fill="#fff" opacity="0.06" />
              <circle cx="210" cy="150" r="90" fill="#F2CB05" opacity="0.08" />
              <g stroke="#fff" strokeWidth="3" fill="url(#srvGl)" strokeOpacity="0.85">
                <rect x="70" y="70" width="38" height="170" rx="19" />
                <rect x="130" y="50" width="38" height="190" rx="19" />
                <rect x="190" y="80" width="38" height="160" rx="19" />
                <rect x="250" y="55" width="38" height="185" rx="19" />
                <rect x="310" y="90" width="38" height="150" rx="19" />
              </g>
              <g stroke="none">
                <rect x="73" y="150" width="32" height="88" rx="16" fill="#F2CB05" />
                <rect x="133" y="130" width="32" height="108" rx="16" fill="#38BDF8" />
                <rect x="193" y="170" width="32" height="68" rx="16" fill="#34D399" />
                <rect x="253" y="110" width="32" height="128" rx="16" fill="#F2CB05" />
                <rect x="313" y="160" width="32" height="78" rx="16" fill="#93C5FD" />
              </g>
              <rect x="50" y="240" width="320" height="16" rx="8" fill="#fff" opacity="0.85" />
            </svg>
          </div>
        </div>
      </section>

      {/* STATS STRIP */}
      <div className="srv-st">
        <div className="srv-sg">
          <div><b>27+</b><small>Tests listed here</small></div>
          <div><b>From 1 hr</b><small>Fastest reports</small></div>
          <div><b>Home</b><small>Sample collection</small></div>
          <div><b>Online</b><small>Report on your phone</small></div>
        </div>
      </div>

      {/* HEALTH PACKAGES */}
      <section className="srv-sec">
        <h2>Health Packages</h2>
        <p>Bundled checks that cost less than booking each test separately.</p>
        <div className="srv-pk">
          {PACKAGES.map((pk) => {
            const on = cart.includes(pk.id);
            return (
              <div key={pk.id} className="srv-pkc">
                <span className="sv">Save {taka(pk.sum - pk.p)}</span>
                <small style={{ color: '#B45309', fontWeight: 800, fontSize: '12px' }}>{pk.tag}</small>
                <h3>{pk.n}</h3>
                <ul>
                  {pk.it.map((id) => (
                    <li key={id}>{byId(id)?.n}</li>
                  ))}
                </ul>
                <div className="srv-pr">
                  <b>{taka(pk.p)}</b>
                  <s>{taka(pk.sum)}</s>
                </div>
                <button
                  type="button"
                  className={on ? 'btn btn-dark' : 'btn btn-primary'}
                  onClick={() => toggleItem(pk.id)}
                >
                  {on ? '✓ Added (Remove)' : 'Add package'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* ALL TESTS */}
      <section className="srv-sec" id="all-lab-tests">
        <h2>All Diagnostic Tests</h2>
        <p>Add the tests you need, then book them together in one visit.</p>

        <div className="srv-fl" role="group" aria-label="Test categories">
          {CATEGORIES.map((c) => {
            const count = c === 'All' ? TESTS.length : TESTS.filter((t) => t.c === c).length;
            return (
              <button
                key={c}
                type="button"
                className={`srv-chip ${cat === c ? 'on' : ''}`}
                onClick={() => setCat(c)}
              >
                {c} <small>{count}</small>
              </button>
            );
          })}
        </div>

        <div className="srv-fl" style={{ justifyContent: 'space-between' }}>
          <span style={{ color: '#64748B', fontSize: '14px' }}>
            {filteredTests.length} test{filteredTests.length === 1 ? '' : 's'}
            {query ? ` for "${query}"` : ''}
            {cat !== 'All' ? ` in ${cat}` : ''}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label htmlFor="srv-sort" style={{ fontSize: '13.5px', color: '#64748B', fontWeight: 600 }}>Sort by</label>
            <select
              id="srv-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'pop' | 'lo' | 'hi' | 'fast')}
              style={{ padding: '7px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', background: '#fff' }}
            >
              <option value="pop">Most booked</option>
              <option value="lo">Price: low to high</option>
              <option value="hi">Price: high to low</option>
              <option value="fast">Fastest report</option>
            </select>
          </div>
        </div>

        {filteredTests.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', background: '#fff', borderRadius: '16px', border: '1px dashed #CBD5E1', color: '#64748B' }}>
            No tests match your search. Try a different keyword or select &quot;All&quot;.
          </div>
        ) : (
          <div className="srv-gr">
            {filteredTests.map((t) => {
              const on = cart.includes(t.id);
              return (
                <article key={t.id} className={`srv-tc ${on ? 'in' : ''}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#0B1B36', background: '#E2E8F0', padding: '2px 10px', borderRadius: '999px' }}>
                      {t.c}
                    </span>
                    {t.pop && (
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#B45309' }}>★ Popular</span>
                    )}
                  </div>
                  <h3 style={{ fontSize: '16.5px', margin: '0 0 6px', color: '#0B1B36' }}>{t.n}</h3>
                  <p style={{ fontSize: '13px', color: '#64748B', flex: 1, margin: '0 0 12px' }}>{t.d}</p>
                  <div className="srv-mt">
                    <span>Sample: {t.s}</span>
                    <span>Report in {formatHrs(t.h)}</span>
                    {t.f > 0 ? <span className="fa">Fasting {t.f} hrs</span> : <span>No fasting</span>}
                    {t.ho && <span className="ho">Home collection</span>}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                    <b style={{ fontSize: '20px', color: '#0B1B36' }}>{taka(t.p)}</b>
                    <button
                      type="button"
                      className={on ? 'btn btn-dark btn-sm' : 'btn btn-primary btn-sm'}
                      onClick={() => toggleItem(t.id)}
                    >
                      {on ? '✓ Added' : '+ Add'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* HOW IT WORKS */}
      <section className="srv-sec" style={{ paddingBottom: '20px' }}>
        <h2>How It Works</h2>
        <p>Four simple steps from booking to digital report.</p>
        <div className="srv-how">
          <div><b className="n">1</b><b>Choose tests</b><br /><span style={{ color: '#64748B', fontSize: '13.5px' }}>Add individual tests or a health package to your list.</span></div>
          <div><b className="n">2</b><b>Pick date &amp; time</b><br /><span style={{ color: '#64748B', fontSize: '13.5px' }}>Visit the hospital lab or book home sample collection.</span></div>
          <div><b className="n">3</b><b>Give sample</b><br /><span style={{ color: '#64748B', fontSize: '13.5px' }}>Follow the fasting note if one is shown for your test.</span></div>
          <div><b className="n">4</b><b>Get your report</b><br /><span style={{ color: '#64748B', fontSize: '13.5px' }}>Download your verified report directly in the Patient Portal.</span></div>
        </div>
      </section>

      {/* BOTTOM CART BAR */}
      {cart.length > 0 && (
        <div className="srv-cb">
          <div className="srv-cbi">
            <div>
              <small style={{ display: 'block', opacity: 0.78 }}>{cart.length} {cart.length === 1 ? 'item' : 'items'} selected</small>
              <b style={{ fontSize: '20px' }}>{taka(subtotal)}</b>
            </div>
            <button type="button" className="btn btn-primary" onClick={openReviewModal}>
              Review and book
            </button>
          </div>
        </div>
      )}

      {/* REVIEW & BOOK MODAL */}
      {modalMode === 'review' && (
        <div role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, background: 'rgba(6,17,36,0.65)', zIndex: 9999, display: 'grid', placeItems: 'center', padding: '16px' }}>
          <form onSubmit={handleConfirmBooking} style={{ background: '#fff', borderRadius: '18px', width: 'min(640px, 100%)', maxHeight: '92vh', overflowY: 'auto', padding: '24px' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '20px', color: '#0B1B36' }}>Review and Book</h3>

            <div style={{ marginBottom: '14px' }}>
              {cart.map((id) => {
                const it = getItem(id);
                if (!it) return null;
                return (
                  <div key={id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid #E2E8F0' }}>
                    <div>
                      <strong style={{ color: '#0B1B36' }}>{it.n}</strong>
                      <div style={{ fontSize: '12px', color: '#64748B' }}>
                        Report in {formatHrs(it.h)} {it.f > 0 ? `· Fasting ${it.f} hrs` : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <strong>{taka(it.p)}</strong>
                      <button
                        type="button"
                        onClick={() => {
                          const next = cart.filter((x) => x !== id);
                          setCart(next);
                          if (next.length === 0) setModalMode('closed');
                        }}
                        style={{ background: 'none', border: 0, color: '#B91C1C', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Patient name</label>
                <input type="text" required value={patientName} onChange={(e) => setPatientName(e.target.value)} style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Mobile number</label>
                <input type="tel" required placeholder="01XXXXXXXXX" value={patientPhone} onChange={(e) => setPatientPhone(e.target.value)} style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1' }} />
              </div>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0B1B36', marginBottom: '4px' }}>
                Symptoms / Clinical Reason * (Mandatory)
              </label>
              <textarea
                rows={2}
                required
                placeholder="Describe your symptoms or reason for booking this test..."
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1', resize: 'vertical' }}
              />
            </div>

            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Where to give the sample</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <label style={{ border: collectionType === 'lab' ? '2px solid #0B1B36' : '1px solid #CBD5E1', background: collectionType === 'lab' ? '#F8FAFC' : '#fff', borderRadius: '12px', padding: '10px 12px', cursor: 'pointer' }}>
                  <input type="radio" name="sampleLoc" checked={collectionType === 'lab'} onChange={() => setCollectionType('lab')} style={{ marginRight: '6px' }} />
                  <strong>Visit the lab</strong>
                  <small style={{ display: 'block', color: '#64748B', fontSize: '12px', marginLeft: '20px' }}>Abraham Healthcare, ground floor</small>
                </label>
                <label style={{ border: collectionType === 'home' ? '2px solid #0B1B36' : '1px solid #CBD5E1', background: collectionType === 'home' ? '#F8FAFC' : '#fff', borderRadius: '12px', padding: '10px 12px', cursor: homeCollectionAllowed ? 'pointer' : 'not-allowed', opacity: homeCollectionAllowed ? 1 : 0.5 }}>
                  <input type="radio" name="sampleLoc" disabled={!homeCollectionAllowed} checked={collectionType === 'home'} onChange={() => setCollectionType('home')} style={{ marginRight: '6px' }} />
                  <strong>Home collection</strong>
                  <small style={{ display: 'block', color: '#64748B', fontSize: '12px', marginLeft: '20px' }}>
                    {homeCollectionAllowed ? '৳ 150, free above ৳ 3,000' : 'Not available for scans and ECG'}
                  </small>
                </label>
              </div>
            </div>

            {collectionType === 'home' && (
              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Home address</label>
                <textarea rows={2} placeholder="House, road, area" value={address} onChange={(e) => setAddress(e.target.value)} style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1' }} />
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Day</label>
                <select value={dayOffset} onChange={(e) => setDayOffset(Number(e.target.value))} style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1' }}>
                  {dayOptions.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Time</label>
                <select value={slot} onChange={(e) => setSlot(e.target.value)} style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1' }}>
                  {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div style={{ background: '#F8FAFC', borderRadius: '12px', padding: '12px 14px', border: '1px solid #E2E8F0', fontSize: '14px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span>Tests ({cart.length})</span>
                <span>{taka(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>Home collection</span>
                <span>{collectionType === 'home' ? (collectionFee ? taka(collectionFee) : 'Free') : '–'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #E2E8F0', paddingTop: '8px', fontWeight: 800, fontSize: '16px' }}>
                <span>Total Payable Now</span>
                <span style={{ color: '#0B1B36' }}>{taka(subtotal + collectionFee)}</span>
              </div>
            </div>

            <div style={{ background: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: '12px', padding: '12px 14px', marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#0B1B36', marginBottom: '8px' }}>
                Select Payment Method * (Clears payment &amp; issues Test Receipt + Report ID)
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '10px' }}>
                {(['bKash', 'Nagad', 'Card'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    style={{
                      padding: '8px',
                      borderRadius: '8px',
                      border: paymentMethod === m ? '2px solid #0B1B36' : '1px solid #CBD5E1',
                      background: paymentMethod === m ? '#0B1B36' : '#fff',
                      color: paymentMethod === m ? '#F2CB05' : '#0B1B36',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                placeholder={paymentMethod === 'Card' ? 'Card Last 4 Digits / Txn ID *' : `${paymentMethod} Mobile / Transaction ID *`}
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1', background: '#fff' }}
              />
            </div>

            {maxFasting > 0 && (
              <div style={{ background: '#FEF3C7', color: '#92400E', borderRadius: '10px', padding: '10px 12px', fontSize: '13px', marginTop: '12px' }}>
                <strong>Fasting needed:</strong> no food or sugary drinks for {maxFasting} hours before the sample. Water is fine.
              </div>
            )}

            <p style={{ color: '#64748B', fontSize: '12.5px', marginTop: '10px' }}>Longest report time: {formatHrs(maxReportHours)}.</p>
            {formError && <div style={{ color: '#B91C1C', fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>{formError}</div>}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setModalMode('closed')}>Keep browsing</button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Processing Payment...' : `Pay ${taka(subtotal + collectionFee)} & Confirm`}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* BOOKING CONFIRMED MODAL */}
      {modalMode === 'confirmed' && confirmedData && (
        <div role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, background: 'rgba(6,17,36,0.65)', zIndex: 9999, display: 'grid', placeItems: 'center', padding: '16px' }}>
          <div style={{ background: '#fff', borderRadius: '18px', width: 'min(540px, 100%)', maxHeight: '92vh', overflowY: 'auto', padding: '26px' }}>
            <div style={{ textAlign: 'center', marginBottom: '14px' }}>
              <div style={{ width: '58px', height: '58px', borderRadius: '50%', background: '#DCFCE7', color: '#166534', display: 'grid', placeItems: 'center', fontSize: '28px', margin: '0 auto 10px' }}>✓</div>
              <h3 style={{ margin: '0 0 6px', fontSize: '20px', color: '#0B1B36' }}>Thank you, {confirmedData.name}</h3>
              <span style={{ display: 'inline-block', background: '#0B1B36', color: '#F2CB05', fontWeight: 800, padding: '4px 16px', borderRadius: '999px', fontSize: '13px' }}>
                {confirmedData.id}
              </span>
              <p style={{ color: '#64748B', fontSize: '14px', marginTop: '10px' }}>
                {confirmedData.type === 'home' ? 'Our collector will come to you' : 'Visit the hospital lab'} on<br />
                <strong style={{ color: '#0B1B36' }}>{confirmedData.when}</strong>
              </p>
            </div>

            <ul style={{ paddingLeft: '20px', margin: '10px 0', fontSize: '14px' }}>
              {confirmedData.items.map((item, i) => <li key={i}>{item}</li>)}
            </ul>

            <div style={{ background: '#DCFCE7', border: '1px solid #86EFAC', borderRadius: '12px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 800, marginBottom: '10px' }}>
              <span style={{ color: '#166534' }}>Paid ({confirmedData.paymentMethod})</span>
              <span style={{ color: '#166534' }}>{taka(confirmedData.total)}</span>
            </div>

            <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '12px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div>
                <small style={{ display: 'block', color: '#64748B', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>Report ID (Use to search result)</small>
                <b style={{ fontSize: '17px', color: '#0B1B36' }}>{confirmedData.reportId}</b>
              </div>
              <Link to={`/reports?invoice=${encodeURIComponent(confirmedData.reportId)}&phone=${encodeURIComponent(confirmedData.phone)}`} className="btn btn-outline" style={{ fontSize: '12px', padding: '6px 12px' }}>
                Search Result →
              </Link>
            </div>

            {confirmedData.fasting > 0 && (
              <div style={{ background: '#FEF3C7', color: '#92400E', borderRadius: '10px', padding: '10px 12px', fontSize: '13px', marginTop: '12px' }}>
                <strong>Remember:</strong> fast for {confirmedData.fasting} hours before the sample. Water is fine.
              </div>
            )}

            <p style={{ color: '#64748B', fontSize: '12.5px', marginTop: '10px' }}>
              {confirmedData.type === 'home' ? `Address: ${confirmedData.addr}. ` : ''}
              Test Receipt notification has been sent to your Patient Portal. Use Report ID <b>{confirmedData.reportId}</b> to search your lab result.
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowReceiptModal(true)}>View Test Receipt</button>
              <Link to="/patient-portal" className="btn btn-ghost">Patient Portal</Link>
              <button type="button" className="btn btn-primary" onClick={() => setModalMode('closed')}>Done</button>
            </div>
          </div>
        </div>
      )}

      {/* TEST RECEIPT POPUP */}
      {showReceiptModal && confirmedData && (
        <div onClick={() => setShowReceiptModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(13,27,54,0.65)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', overflowY: 'auto' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '720px' }}>
            <LabTestReceipt
              report={{
                id: user?.id || confirmedData.id,
                invoiceNo: confirmedData.reportId,
                patientName: confirmedData.name,
                patientAge: '34 Yrs',
                patientGender: 'Male',
                phone: confirmedData.phone,
                doctor: 'Lab & Diagnostic Center',
                department: 'Diagnostics & Pathology',
                testName: confirmedData.items.join(', '),
                date: confirmedData.isoDate,
                status: 'Processing',
                results: [],
                summary: `Paid via ${confirmedData.paymentMethod}`,
                pathologist: 'Dr. Shabnam Rahman'
              }}
              customTests={confirmedData.customTests}
              onClose={() => setShowReceiptModal(false)}
            />
          </div>
        </div>
      )}
    </main>
  );
};
