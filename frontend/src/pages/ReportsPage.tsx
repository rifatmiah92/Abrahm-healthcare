import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { apiService } from '../services/api';
import { LabTestReceipt } from '../components/LabTestReceipt';
import { LabReportView } from '../components/LabReportView';
import diagReportsImg from '../../image/Digital Diagnostic Reports.jpeg';

interface ReportItem {
  id: string;
  invoiceNo: string;
  patientName: string;
  patientAge: string;
  patientGender: string;
  phone: string;
  doctor: string;
  department: string;
  testName: string;
  date: string;
  status: 'Completed' | 'Processing';
  results: { parameter: string; value: string; unit: string; range: string; status: 'Normal' | 'High' | 'Low' }[];
  summary: string;
  pathologist: string;
}

export const ReportsPage: React.FC = () => {
  const location = useLocation();
  const [invoiceInput, setInvoiceInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [matchedReports, setMatchedReports] = useState<ReportItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const [receiptReport, setReceiptReport] = useState<ReportItem | null>(null);
  const [downloadNotification, setDownloadNotification] = useState<string | null>(null);

  // Secure Mock Database of Diagnostic Reports
  const reportsDatabase: ReportItem[] = [
    {
      id: 'PT-88421',
      invoiceNo: 'INV-99201',
      patientName: 'Mohammad Rahim',
      patientAge: '38 Yrs',
      patientGender: 'Male',
      phone: '01712345678',
      doctor: 'Dr. Imtiaz Karim (Cardiology)',
      department: 'Pathology & Biochemistry',
      testName: 'Complete Blood Count (CBC) & Lipid Profile',
      date: '2026-07-24',
      status: 'Completed',
      results: [
        { parameter: 'Hemoglobin', value: '14.2', unit: 'g/dL', range: '13.5 - 17.5', status: 'Normal' },
        { parameter: 'Total WBC Count', value: '7,800', unit: '/cu mm', range: '4,000 - 11,000', status: 'Normal' },
        { parameter: 'Platelet Count', value: '250,000', unit: '/cu mm', range: '150,000 - 450,000', status: 'Normal' },
        { parameter: 'Total Cholesterol', value: '215', unit: 'mg/dL', range: '< 200', status: 'High' },
        { parameter: 'Fasting Blood Glucose', value: '98', unit: 'mg/dL', range: '70 - 100', status: 'Normal' }
      ],
      summary: 'Overall blood panel is normal. Total Cholesterol is slightly elevated. Mild dietary adjustments recommended.',
      pathologist: 'Dr. Shabnam Rahman (Chief Pathologist)'
    },
    {
      id: 'PT-88422',
      invoiceNo: 'INV-99202',
      patientName: 'Nasrin Sultana',
      patientAge: '29 Yrs',
      patientGender: 'Female',
      phone: '01898765432',
      doctor: 'Dr. Sharmin Akter (Gynecology)',
      department: 'Radiology & Imaging',
      testName: '4D Pregnancy Ultrasound Scan',
      date: '2026-07-24',
      status: 'Completed',
      results: [
        { parameter: 'Fetal Heart Rate', value: '148', unit: 'bpm', range: '120 - 160', status: 'Normal' },
        { parameter: 'Amniotic Fluid Index', value: '14.5', unit: 'cm', range: '8.0 - 18.0', status: 'Normal' },
        { parameter: 'Gestational Age', value: '28 Weeks', unit: 'wks', range: '28 Weeks 2 Days', status: 'Normal' }
      ],
      summary: 'Normal single live intrauterine fetus at 28 weeks gestation. Fetal cardiac movement normal.',
      pathologist: 'Dr. Nusrat Jahan (Radiologist)'
    },
    {
      id: 'PT-88423',
      invoiceNo: 'INV-99203',
      patientName: 'Tariqul Islam',
      patientAge: '52 Yrs',
      patientGender: 'Male',
      phone: '01911223344',
      doctor: 'Dr. Tanvir (Neurology)',
      department: 'Cardiology Diagnostics',
      testName: '12-Lead Digital ECG & Echo Scan',
      date: '2026-07-25',
      status: 'Processing',
      results: [],
      summary: 'Sample received in laboratory. Automated analyzer processing underway. Expected report completion: Today at 6:00 PM.',
      pathologist: 'Dr. Kamal Hasan (Consultant)'
    },
    {
      id: 'PT-88424',
      invoiceNo: 'INV-99204',
      patientName: 'Farhana Akter',
      patientAge: '41 Yrs',
      patientGender: 'Female',
      phone: '01655443322',
      doctor: 'Dr. Ayesha Siddiqua (Pediatrics)',
      department: 'Endocrinology Lab',
      testName: 'Thyroid Profile (T3, T4, TSH)',
      date: '2026-07-23',
      status: 'Completed',
      results: [
        { parameter: 'Serum T3', value: '1.2', unit: 'ng/mL', range: '0.8 - 2.0', status: 'Normal' },
        { parameter: 'Serum T4', value: '8.5', unit: 'µg/dL', range: '5.1 - 14.1', status: 'Normal' },
        { parameter: 'Serum TSH', value: '2.4', unit: 'µIU/mL', range: '0.4 - 4.2', status: 'Normal' }
      ],
      summary: 'Euthyroid thyroid function profile. All hormone levels within normal physiological range.',
      pathologist: 'Dr. Shabnam Rahman (Chief Pathologist)'
    }
  ];

  const runLookup = async (rawInvoice: string, rawPhone: string) => {
    const cleanInvoice = rawInvoice.trim().toUpperCase();
    const cleanPhone = rawPhone.trim();

    if (!cleanInvoice || !cleanPhone) {
      setErrorMessage('Please enter BOTH your Invoice No. (or Patient ID) AND your registered Phone Number.');
      setMatchedReports([]);
      setHasSearched(true);
      return;
    }

    try {
      const apiResults = await apiService.searchReports(cleanInvoice, cleanPhone);
      if (apiResults && apiResults.length > 0) {
        setMatchedReports(apiResults);
        setErrorMessage(null);
        setHasSearched(true);
        return;
      }
    } catch (e) {
      console.warn('API error, falling back to local database search', e);
    }

    let bookedReports: ReportItem[] = [];
    try {
      const raw = localStorage.getItem('ah_booked_reports');
      if (raw) bookedReports = JSON.parse(raw);
    } catch {
      bookedReports = [];
    }

    const combined = [...bookedReports, ...reportsDatabase];
    const found = combined.filter(
      (r) =>
        (r.invoiceNo.toUpperCase() === cleanInvoice || r.id.toUpperCase() === cleanInvoice) &&
        r.phone === cleanPhone
    );

    if (found.length > 0) {
      setMatchedReports(found);
      setErrorMessage(null);
    } else {
      setMatchedReports([]);
      setErrorMessage('No matching report found. Please verify that both Invoice No. and registered Mobile Number match your cash receipt.');
    }
    setHasSearched(true);
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const inv = params.get('invoice');
    const ph = params.get('phone');
    if (inv && ph) {
      setInvoiceInput(inv);
      setPhoneInput(ph);
      runLookup(inv, ph);
    }
  }, [location.search]);

  // Handle Private Lookup (Queries REST API backend with local fallback)
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await runLookup(invoiceInput, phoneInput);
  };

  const fillDemoCredentials = (invoice: string, phone: string) => {
    setInvoiceInput(invoice);
    setPhoneInput(phone);
    setErrorMessage(null);
  };

  const handleClear = () => {
    setInvoiceInput('');
    setPhoneInput('');
    setMatchedReports([]);
    setHasSearched(false);
    setErrorMessage(null);
  };

  const handleDownload = (report: ReportItem) => {
    setDownloadNotification(`Downloading official PDF report for ${report.testName} (${report.invoiceNo})...`);
    setTimeout(() => {
      setDownloadNotification(null);
    }, 4000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="reports-page-container">

      {/* HEADER BANNER */}
      <section className="reports-header-banner" style={{ background: 'linear-gradient(145deg, var(--navy-950) 0%, var(--navy-900) 100%)', padding: '72px 0 64px', color: '#ffffff', position: 'relative', overflow: 'hidden' }}>
        <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px', alignItems: 'center' }}>
          <div>
            <span className="eyebrow" style={{ color: 'var(--gold)' }}>
              Encrypted Patient Diagnostic Portal
            </span>
            <h1 style={{ color: '#ffffff', fontSize: 'clamp(34px, 4.3vw, 48px)', marginTop: '10px', lineHeight: 1.12 }}>
              Private &amp; Secure <span style={{ color: 'var(--gold)' }}>Diagnostic Reports</span>
            </h1>
            <p className="lead" style={{ color: 'rgba(255,255,255,0.74)', fontSize: '16px', marginTop: '16px', lineHeight: '1.65', maxWidth: '520px' }}>
              Enter your Invoice Number (or Patient ID) along with your registered Mobile Phone Number to decrypt, view, and print your official lab results and Test Receipt.
            </p>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '24px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)', padding: '9px 14px', borderRadius: '12px', fontSize: '12.5px', fontWeight: 600 }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F2CB05" strokeWidth="2.2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                Invoice + Phone Verified
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)', padding: '9px 14px', borderRadius: '12px', fontSize: '12.5px', fontWeight: 600 }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#F2CB05" strokeWidth="2.2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/></svg>
                1-Page A4 PDF Print
              </div>
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(242, 203, 5, 0.28)', borderRadius: '24px', padding: '20px', boxShadow: '0 24px 60px rgba(0,0,0,0.35)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', fontWeight: 700, color: '#ffffff' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 10px #22c55e' }} />
                Pathology Analyzer Synced
              </span>
              <span style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--gold)', background: 'rgba(242,203,5,0.14)', padding: '4px 10px', borderRadius: '999px' }}>
                24/7 Lab Access
              </span>
            </div>
            <div style={{ borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.12)' }}>
              <img src={diagReportsImg} alt="Digital Diagnostic Reports" style={{ width: '100%', height: '220px', objectFit: 'cover', display: 'block' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '14px' }}>
              <div style={{ background: 'rgba(255,255,255,0.07)', borderRadius: '10px', padding: '10px 12px', fontSize: '12px' }}>
                <span style={{ color: 'rgba(255,255,255,0.6)', display: 'block' }}>Sample Report</span>
                <b style={{ color: '#ffffff' }}>CBC &amp; Lipid • Ready</b>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.07)', borderRadius: '10px', padding: '10px 12px', fontSize: '12px' }}>
                <span style={{ color: 'rgba(255,255,255,0.6)', display: 'block' }}>Instant Output</span>
                <b style={{ color: 'var(--gold)' }}>Report &amp; Test Receipt</b>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NOTIFICATION TOAST */}
      {downloadNotification && (
        <div className="download-toast">
          <span className="toast-icon">📄</span>
          <span>{downloadNotification}</span>
        </div>
      )}

      {/* SECURE LOOKUP FORM SECTION */}
      <section style={{ padding: '70px 0', background: 'var(--paper-dim)' }}>
        <div className="wrap">
          <div className="reports-search-card" style={{ maxWidth: '680px', margin: '0 auto', background: '#ffffff', padding: '38px 36px', borderRadius: '24px', boxShadow: 'var(--shadow)', border: '1px solid var(--line)' }}>
            
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <span className="eyebrow" style={{ justifyContent: 'center' }}>Verification</span>
              <h3 style={{ fontSize: '24px', color: 'var(--navy-900)', marginTop: '6px' }}>
                Access Patient Records
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--ink-soft)', marginTop: '4px' }}>
                Matching patient records will be decrypted and displayed below.
              </p>
            </div>

            <form onSubmit={handleSearch}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px', marginBottom: '22px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--navy-900)' }}>
                    Invoice No. or Patient ID *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. INV-99201 or PT-88421"
                    value={invoiceInput}
                    onChange={(e) => setInvoiceInput(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      borderRadius: '14px',
                      border: '1.5px solid var(--line)',
                      background: 'var(--paper-dim)',
                      fontSize: '14.5px',
                      outline: 'none'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--navy-900)' }}>
                    Registered Mobile Number *
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 01712345678"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      borderRadius: '14px',
                      border: '1.5px solid var(--line)',
                      background: 'var(--paper-dim)',
                      fontSize: '14.5px',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '15px', fontSize: '15.5px', fontWeight: 700 }}>
                Verify &amp; Access My Report
              </button>
            </form>

            {/* QUICK DEMO CREDENTIAL HINTS */}
            <div style={{ marginTop: '26px', paddingTop: '20px', borderTop: '1px solid var(--line)', textAlign: 'center' }}>
              <span style={{ fontSize: '12.5px', color: 'var(--ink-soft)', fontWeight: 600, display: 'block', marginBottom: '10px' }}>
                Quick Test Credentials (Click to auto-fill):
              </span>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="demo-chip"
                  onClick={() => fillDemoCredentials('INV-99201', '01712345678')}
                  style={{ background: 'var(--paper-dim)', border: '1px solid var(--line)', padding: '8px 14px', borderRadius: '20px', fontSize: '12.5px', cursor: 'pointer', fontWeight: 600, color: 'var(--navy-900)' }}
                >
                  INV-99201 + 01712345678
                </button>
                <button
                  type="button"
                  className="demo-chip"
                  onClick={() => fillDemoCredentials('INV-99202', '01898765432')}
                  style={{ background: 'var(--paper-dim)', border: '1px solid var(--line)', padding: '8px 14px', borderRadius: '20px', fontSize: '12.5px', cursor: 'pointer', fontWeight: 600, color: 'var(--navy-900)' }}
                >
                  INV-99202 + 01898765432
                </button>
                <button
                  type="button"
                  className="demo-chip"
                  onClick={() => fillDemoCredentials('INV-99203', '01911223344')}
                  style={{ background: 'var(--paper-dim)', border: '1px solid var(--line)', padding: '8px 14px', borderRadius: '20px', fontSize: '12.5px', cursor: 'pointer', fontWeight: 600, color: 'var(--navy-900)' }}
                >
                  INV-99203 + 01911223344
                </button>
              </div>
            </div>
          </div>

          {/* SEARCH RESULT DISPLAY */}
          {hasSearched && (
            <div style={{ maxWidth: '680px', margin: '36px auto 0' }}>
              {errorMessage ? (
                <div style={{ background: '#F8D7DA', border: '1px solid #F5C6CB', color: '#721C24', padding: '20px 24px', borderRadius: '18px', textAlign: 'center' }}>
                  <b style={{ display: 'block', fontSize: '15.5px', marginBottom: '4px' }}>Authentication Failed</b>
                  <span style={{ fontSize: '14px' }}>{errorMessage}</span>
                </div>
              ) : (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3 style={{ color: 'var(--navy-900)', fontSize: '22px' }}>Your Private Diagnostic Report</h3>
                    <button onClick={handleClear} className="btn btn-ghost btn-sm">
                      Lock &amp; Clear
                    </button>
                  </div>

                  <div className="reports-grid">
                    {matchedReports.map((report) => (
                      <div key={report.invoiceNo} className="report-card" style={{ background: '#ffffff', borderRadius: '20px', padding: '28px', border: '1px solid var(--line)', boxShadow: 'var(--shadow)' }}>
                        <div className="report-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
                          <div>
                            <span className="invoice-tag mono" style={{ background: 'var(--navy-900)', color: 'var(--gold)', fontSize: '12px', fontWeight: 700, padding: '4px 10px', borderRadius: '6px', display: 'inline-block', marginBottom: '10px' }}>{report.invoiceNo}</span>
                            <h4 className="report-title" style={{ fontSize: '20px', color: 'var(--navy-900)', margin: '0 0 10px' }}>{report.testName}</h4>
                            <div className="report-meta" style={{ display: 'grid', gap: '4px', fontSize: '13.5px', color: 'var(--ink-soft)' }}>
                              <span><b>Patient Name:</b> {report.patientName} ({report.patientAge}, {report.patientGender})</span>
                              <span><b>Department:</b> {report.department}</span>
                              <span><b>Test Date:</b> {report.date}</span>
                            </div>
                          </div>

                          <div className="report-status-badge">
                            {report.status === 'Completed' ? (
                              <span className="badge-ready" style={{ background: 'rgba(40, 167, 69, 0.12)', color: '#28a745', fontWeight: 700, padding: '6px 14px', borderRadius: '20px', fontSize: '12.5px' }}>✓ Ready for Download</span>
                            ) : (
                              <span className="badge-processing" style={{ background: 'rgba(242, 203, 5, 0.15)', color: 'var(--gold-deep)', fontWeight: 700, padding: '6px 14px', borderRadius: '20px', fontSize: '12.5px' }}>In Lab Processing</span>
                            )}
                          </div>
                        </div>

                        <div className="report-card-actions" style={{ display: 'flex', gap: '12px', marginTop: '24px', paddingTop: '18px', borderTop: '1px solid var(--line)', flexWrap: 'wrap' }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => setSelectedReport(report)}>
                            View Full Report
                          </button>
                          <button className="btn btn-ghost btn-sm" onClick={() => setReceiptReport(report)}>
                            Test Receipt
                          </button>
                          {report.status === 'Completed' ? (
                            <button className="btn btn-primary btn-sm" onClick={() => handleDownload(report)}>
                              Download Official PDF
                            </button>
                          ) : (
                            <span className="status-note" style={{ fontSize: '13px', color: 'var(--gold-deep)', fontWeight: 600, alignSelf: 'center' }}>Report will be ready by 6:00 PM</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* LAB TEST RECEIPT MODAL */}
      {receiptReport && (
        <div onClick={() => setReceiptReport(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(13,15,20,0.75)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', overflowY: 'auto' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '700px' }}>
            <LabTestReceipt report={receiptReport} onClose={() => setReceiptReport(null)} />
          </div>
        </div>
      )}

      {/* INTERACTIVE LABORATORY REPORT MODAL */}
      {selectedReport && (
        <div className="modal-backdrop" onClick={() => setSelectedReport(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(13,27,54,0.58)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backdropFilter: 'blur(4px)' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '860px' }}>
            <LabReportView report={selectedReport} onClose={() => setSelectedReport(null)} />
          </div>
        </div>
      )}

      {/* SIMPLE HELP / FAQ SECTION */}
      <section style={{ background: 'var(--paper)', padding: '70px 0 90px' }}>
        <div className="wrap">
          <div className="section-head reveal show">
            <div className="eyebrow" style={{ justifyContent: 'center' }}>
              Patient Guidance
            </div>
            <h2>Privacy &amp; Security Rules</h2>
            <p>Simple rules to ensure your diagnostic medical records remain strictly confidential.</p>
          </div>

          <div className="faq-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginTop: '40px' }}>
            <div className="faq-card" style={{ background: '#ffffff', borderRadius: '18px', padding: '28px 24px', border: '1px solid var(--line)', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
              <h4 style={{ fontSize: '17px', color: 'var(--navy-900)', marginBottom: '8px' }}>Why is mobile number required?</h4>
              <p style={{ fontSize: '13.5px', color: 'var(--ink-soft)', lineHeight: '1.6', margin: 0 }}>Requiring both Invoice No. and registered Mobile Phone Number ensures that only you or your authorized family members can access your medical records.</p>
            </div>
            <div className="faq-card" style={{ background: '#ffffff', borderRadius: '18px', padding: '28px 24px', border: '1px solid var(--line)', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
              <h4 style={{ fontSize: '17px', color: 'var(--navy-900)', marginBottom: '8px' }}>Where is my Invoice Number?</h4>
              <p style={{ fontSize: '13.5px', color: 'var(--ink-soft)', lineHeight: '1.6', margin: 0 }}>Your Invoice Number (e.g., INV-99201) is printed at the top-right corner of your diagnostic cash receipt and sent via SMS after sample collection.</p>
            </div>
            <div className="faq-card" style={{ background: '#ffffff', borderRadius: '18px', padding: '28px 24px', border: '1px solid var(--line)', boxShadow: '0 4px 16px rgba(0,0,0,0.03)' }}>
              <h4 style={{ fontSize: '17px', color: 'var(--navy-900)', marginBottom: '8px' }}>Can I collect physical copies?</h4>
              <p style={{ fontSize: '13.5px', color: 'var(--ink-soft)', lineHeight: '1.6', margin: 0 }}>Yes! You can collect physical sealed copies anytime from our 24/7 Diagnostic Front Desk at Gulshan-2, Dhaka by showing your Invoice receipt.</p>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
};
