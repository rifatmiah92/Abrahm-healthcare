import React, { useState } from 'react';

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
  const [invoiceInput, setInvoiceInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [matchedReports, setMatchedReports] = useState<ReportItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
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

  // Handle Private Lookup (Requires both Invoice/ID AND Phone number matching)
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInvoice = invoiceInput.trim().toUpperCase();
    const cleanPhone = phoneInput.trim();

    if (!cleanInvoice || !cleanPhone) {
      setErrorMessage('Please enter BOTH your Invoice No. (or Patient ID) AND your registered Phone Number.');
      setMatchedReports([]);
      setHasSearched(true);
      return;
    }

    // Match BOTH Invoice/ID AND Phone
    const found = reportsDatabase.filter(
      r =>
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
      <section className="reports-header-banner" style={{ background: 'linear-gradient(145deg, var(--navy-950), var(--navy-900))', padding: '80px 0 60px', color: '#ffffff', position: 'relative', overflow: 'hidden' }}>
        <div className="wrap">
          <div className="reports-banner-content" style={{ textAlign: 'center', maxWidth: '720px', margin: '0 auto' }}>
            <span className="eyebrow" style={{ color: 'var(--gold)', justifyContent: 'center' }}>
              Patient Diagnostic Portal
            </span>
            <h1 style={{ color: '#ffffff', fontSize: 'clamp(34px, 4.5vw, 48px)', marginTop: '10px' }}>
              Private &amp; Secure <span style={{ color: 'var(--gold)' }}>Diagnostic Reports</span>
            </h1>
            <p className="lead" style={{ color: 'rgba(255,255,255,0.7)', fontSize: '16px', marginTop: '16px', lineHeight: '1.6' }}>
              To protect your medical privacy, enter your Invoice Number (or Patient ID) along with your registered Mobile Phone Number to decrypt and download your official lab results.
            </p>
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

      {/* INTERACTIVE REPORT PREVIEW MODAL */}
      {selectedReport && (
        <div className="modal-backdrop" onClick={() => setSelectedReport(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(13,15,20,0.75)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', backdropFilter: 'blur(4px)' }}>
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()} style={{ background: '#ffffff', borderRadius: '24px', width: '100%', maxWidth: '780px', maxHeight: '90vh', overflowY: 'auto', padding: '36px', boxShadow: '0 25px 50px rgba(0,0,0,0.3)', position: 'relative' }}>
            <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--line)', paddingBottom: '18px', marginBottom: '24px' }}>
              <div>
                <span className="eyebrow">Diagnostic Lab Slip</span>
                <h2 style={{ fontSize: '24px', color: 'var(--navy-900)', margin: '4px 0 0' }}>Official Medical Report</h2>
              </div>
              <button className="modal-close-btn" onClick={() => setSelectedReport(null)} style={{ background: 'var(--paper-dim)', border: 'none', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', fontSize: '18px', fontWeight: 700 }}>
                ✕
              </button>
            </div>

            <div className="modal-body-printable">
              {/* HOSPITAL LETTERHEAD */}
              <div className="report-letterhead" style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '20px', borderBottom: '2px solid var(--navy-900)', marginBottom: '24px' }}>
                <div>
                  <h3 style={{ color: 'var(--navy-900)', fontSize: '22px', margin: 0, fontWeight: 800 }}>ABRAHAM HEALTHCARE</h3>
                  <p style={{ fontSize: '12.5px', color: 'var(--ink-soft)', margin: '4px 0 0' }}>
                    Plot 14, Block C, Gulshan-2, Dhaka 1212 | Hotline: +880 999 123 456
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <b className="mono" style={{ fontSize: '15px', color: 'var(--gold-deep)' }}>{selectedReport.invoiceNo}</b>
                  <p style={{ fontSize: '12.5px', color: 'var(--ink-soft)', margin: '4px 0 0' }}>Patient ID: {selectedReport.id}</p>
                </div>
              </div>

              {/* PATIENT & DOCTOR INFO BAR */}
              <div className="report-info-box" style={{ background: 'var(--paper-dim)', borderRadius: '16px', padding: '18px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px', fontSize: '13.5px' }}>
                <div>
                  <p style={{ margin: '3px 0' }}><b>Patient Name:</b> {selectedReport.patientName}</p>
                  <p style={{ margin: '3px 0' }}><b>Age / Gender:</b> {selectedReport.patientAge} / {selectedReport.patientGender}</p>
                  <p style={{ margin: '3px 0' }}><b>Contact Phone:</b> {selectedReport.phone}</p>
                </div>
                <div>
                  <p style={{ margin: '3px 0' }}><b>Referred Doctor:</b> {selectedReport.doctor}</p>
                  <p style={{ margin: '3px 0' }}><b>Department:</b> {selectedReport.department}</p>
                  <p style={{ margin: '3px 0' }}><b>Report Date:</b> {selectedReport.date}</p>
                </div>
              </div>

              {/* TEST RESULTS TABLE */}
              <h4 style={{ fontSize: '17px', color: 'var(--navy-900)', marginTop: '24px', marginBottom: '14px' }}>Test Parameter Breakdown</h4>
              {selectedReport.results.length > 0 ? (
                <table className="report-table" style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '24px', fontSize: '13.5px' }}>
                  <thead>
                    <tr style={{ background: 'var(--navy-900)', color: '#ffffff', textAlign: 'left' }}>
                      <th style={{ padding: '10px 14px', borderRadius: '8px 0 0 8px' }}>Parameter Name</th>
                      <th style={{ padding: '10px 14px' }}>Observed Value</th>
                      <th style={{ padding: '10px 14px' }}>Reference Range</th>
                      <th style={{ padding: '10px 14px', borderRadius: '0 8px 8px 0' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedReport.results.map((res, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--line)' }}>
                        <td style={{ padding: '12px 14px' }}><b>{res.parameter}</b></td>
                        <td style={{ padding: '12px 14px' }}>{res.value} {res.unit}</td>
                        <td style={{ padding: '12px 14px' }}>{res.range} {res.unit}</td>
                        <td style={{ padding: '12px 14px' }}>
                          <span style={{
                            padding: '4px 10px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: 700,
                            background: res.status === 'Normal' ? 'rgba(40, 167, 69, 0.12)' : res.status === 'High' ? 'rgba(220, 53, 69, 0.12)' : 'rgba(0, 123, 255, 0.12)',
                            color: res.status === 'Normal' ? '#28a745' : res.status === 'High' ? '#dc3545' : '#007bff'
                          }}>
                            {res.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ background: 'rgba(242, 203, 5, 0.12)', border: '1px dashed var(--gold-deep)', borderRadius: '14px', padding: '20px', textAlign: 'center', marginBottom: '24px' }}>
                  <p style={{ margin: 0, fontSize: '14px', color: 'var(--navy-900)' }}>Lab sample is currently being analyzed by our automated machines. Final verified values will appear here shortly.</p>
                </div>
              )}

              {/* SUMMARY & IMPRESSION */}
              <div style={{ background: 'var(--paper-dim)', borderRadius: '14px', padding: '18px 20px', marginBottom: '24px' }}>
                <b style={{ display: 'block', fontSize: '14px', color: 'var(--navy-900)', marginBottom: '4px' }}>Clinical Impression &amp; Notes:</b>
                <p style={{ fontSize: '13.5px', color: 'var(--ink-soft)', margin: 0, lineHeight: '1.55' }}>{selectedReport.summary}</p>
              </div>

              {/* SIGNATURE */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: '20px' }}>
                <div>
                  <b style={{ display: 'block', fontSize: '13px', color: 'var(--navy-900)' }}>Report Verified By:</b>
                  <p style={{ fontSize: '13px', color: 'var(--ink-soft)', margin: '2px 0 0' }}>{selectedReport.pathologist}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ border: '1.5px solid #28a745', color: '#28a745', fontSize: '11px', fontWeight: 800, padding: '6px 12px', borderRadius: '6px', letterSpacing: '0.06em' }}>✓ OFFICIAL VERIFIED REPORT</span>
                </div>
              </div>
            </div>

            {/* MODAL FOOTER ACTIONS */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '28px', paddingTop: '18px', borderTop: '1px solid var(--line)', flexWrap: 'wrap' }}>
              <button className="btn btn-ghost" onClick={handlePrint}>
                Print Report
              </button>
              {selectedReport.status === 'Completed' && (
                <button className="btn btn-primary" onClick={() => handleDownload(selectedReport)}>
                  Download PDF Report
                </button>
              )}
              <button className="btn btn-secondary" onClick={() => setSelectedReport(null)}>
                Close Window
              </button>
            </div>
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
