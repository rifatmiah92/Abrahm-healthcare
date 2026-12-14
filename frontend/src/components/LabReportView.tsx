import React, { useMemo } from 'react';
import logoImg from '../../image/logo1.png';
import { ReportItem } from '../services/api';

interface LabReportViewProps {
  report: ReportItem;
  onClose?: () => void;
}

const formatNiceDate = (iso: string) => {
  const p = (iso || '').split('-');
  if (p.length !== 3) return iso;
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${p[2]} ${m[parseInt(p[1], 10) - 1] || p[1]} ${p[0]}`;
};

export const LabReportView: React.FC<LabReportViewProps> = ({ report, onClose }) => {
  const barcodeBars = useMemo(() => {
    const str = report.id || report.invoiceNo || '0';
    let s = 0;
    for (let i = 0; i < str.length; i++) s = (s * 31 + str.charCodeAt(i)) >>> 0;
    const rects: { x: number; w: number }[] = [];
    let x = 0;
    let k = 0;
    while (x < 170) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const bw = 1 + ((s >>> 24) % 3);
      const gap = 1 + ((s >>> 16) & 1);
      if (k % 2 === 0) rects.push({ x, w: bw });
      x += bw + (k % 2 ? gap : 0);
      k++;
    }
    return rects;
  }, [report.id, report.invoiceNo]);

  const results = report.results || [];
  const outsideCount = results.filter((r) => r.status === 'High' || r.status === 'Low').length;
  const ageText = report.patientAge ? report.patientAge.replace(/yrs?/i, 'years').trim() : '34 years';

  return (
    <div className="pt-lr-modal" role="dialog" aria-modal="true" aria-label="Laboratory Report">
      <style>{`
        .pt-lr-modal {
          background: #ffffff;
          border-radius: 20px;
          width: 100%;
          max-width: 860px;
          max-height: 94vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-shadow: 0 24px 60px rgba(13, 27, 54, 0.35);
          margin: 0 auto;
        }
        .pt-lr-mbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 16px 14px 22px;
          border-bottom: 1px solid #e3e7ef;
          background: #fff;
        }
        .pt-lr-mbar h3 { font-size: 15.5px; font-weight: 700; color: #0B1B36; margin: 0; }
        .pt-lr-mbar p { font-size: 12px; color: #64748B; margin: 2px 0 0; }
        .pt-lr-mx {
          width: 34px; height: 34px; border-radius: 50%; border: 0;
          background: #f1f3f8; color: #14213d; display: grid; place-items: center; cursor: pointer;
        }
        .pt-lr-mx:hover { background: #e2e6ef; }
        .pt-lr-scroll { overflow: auto; background: #f3f5f9; padding: 22px 16px; flex: 1; }
        .pt-lr-receipt {
          position: relative;
          background: #ffffff;
          width: 100%;
          max-width: 794px;
          min-height: 960px;
          margin: 0 auto;
          border: 1px solid #d7dfe9;
          box-shadow: 0 4px 18px rgba(13, 27, 54, 0.08);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          padding-bottom: 18px;
        }
        .pt-lr-in { position: relative; z-index: 1; padding: 10px 30px 6px; flex: 1; display: flex; flex-direction: column; }
        .pt-lr-rh { display: flex; align-items: center; gap: 14px; padding: 12px 0 10px; border-bottom: 2px solid #0B1B36; }
        .pt-lr-rh img { height: 46px; background: #0B1B36; padding: 6px 8px; border-radius: 10px; }
        .pt-lr-rh h2 { margin: 0; font-size: 1.35rem; color: #0B1B36; font-family: Outfit, sans-serif; }
        .pt-lr-rh .tag { font-size: 0.74rem; color: #C5A000; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }
        .pt-lr-rh .ct { margin-top: 2px; font-size: 0.74rem; color: #475569; }
        .pt-lr-title { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin: 10px 0; }
        .pt-lr-badge { margin: 0; font-size: 0.92rem; font-weight: 800; letter-spacing: 2px; background: #0B1B36; color: #F2CB05; padding: 6px 14px; border-radius: 6px; font-family: Outfit, sans-serif; }
        .pt-lr-meta { display: flex; gap: 18px; font-size: 0.82rem; }
        .pt-lr-meta div { text-align: right; }
        .pt-lr-meta small { display: block; font-size: 0.62rem; letter-spacing: 1px; color: #64748B; text-transform: uppercase; font-weight: 700; }
        .pt-lr-meta b { color: #0B1B36; }
        .pt-lr-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .pt-lr-box { border: 1px solid #E2E8F0; border-radius: 10px; padding: 10px 12px; background: #ffffff; }
        .pt-lr-box h4 { margin: 0 0 6px; font-size: 0.66rem; letter-spacing: 1.2px; text-transform: uppercase; color: #0B1B36; display: flex; align-items: center; gap: 6px; }
        .pt-lr-box h4::after { content: ""; flex: 1; height: 1px; background: #E2E8F0; }
        .pt-lr-row { display: flex; justify-content: space-between; gap: 8px; padding: 3px 0; font-size: 0.82rem; border-bottom: 1px dashed #E2E8F0; }
        .pt-lr-row:last-child { border-bottom: 0; }
        .pt-lr-row span { color: #64748B; }
        .pt-lr-row b { color: #0F172A; }
        .pt-lr-gender { display: flex; gap: 12px; justify-content: flex-end; }
        .pt-lr-gender i { font-style: normal; display: inline-flex; align-items: center; gap: 5px; font-weight: 600; color: #0F172A; }
        .pt-lr-gender i::before { content: ""; width: 13px; height: 13px; border: 1.5px solid #0B1B36; border-radius: 3px; display: inline-block; }
        .pt-lr-gender i.on::before { background: #0B1B36 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3.5 8.5l3 3 6-7' fill='none' stroke='%23F2CB05' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/11px no-repeat; }
        .pt-lr-bc { display: flex; align-items: center; gap: 12px; margin-top: 6px; }
        .pt-lr-bc svg { height: 36px; width: 150px; }
        .pt-lr-bc small { display: block; font-size: 0.6rem; letter-spacing: 1px; color: #64748B; font-weight: 700; text-transform: uppercase; }
        .pt-lr-bc b { font-size: 0.86rem; color: #0B1B36; }
        .pt-lr-rt { margin-top: 10px; padding: 8px 10px; }
        .pt-lr-rt table { width: 100%; border-collapse: collapse; font-size: 0.82rem; }
        .pt-lr-rt th { background: #F4F6FA; color: #0B1B36; padding: 6px; font-size: 0.64rem; letter-spacing: 0.8px; text-transform: uppercase; text-align: left; }
        .pt-lr-rt td { padding: 5px 6px; border-top: 1px dashed #E2E8F0; color: #0F172A; }
        .pt-lr-rt td:nth-child(2), .pt-lr-rt th:nth-child(2) { text-align: center; }
        .pt-lr-rt td:nth-child(3), .pt-lr-rt th:nth-child(3) { text-align: center; width: 44px; }
        .pt-lr-rt tr.sec td { background: #F4F6FA; color: #0B1B36; font-weight: 800; letter-spacing: 1px; font-size: 0.7rem; text-transform: uppercase; border-top: 1.5px solid #0B1B36; padding: 6px; }
        .pt-lr-rt td.v { font-weight: 800; font-size: 0.9rem; }
        .pt-lr-rt td.v.H { color: #DC2626; }
        .pt-lr-rt td.v.L { color: #C27A00; }
        .pt-lr-fl { display: inline-block; min-width: 20px; border-radius: 4px; padding: 0 5px; font-weight: 800; font-size: 0.68rem; color: #fff; }
        .pt-lr-fl.H { background: #DC2626; }
        .pt-lr-fl.L { background: #E3A008; }
        .pt-lr-sumb { margin-top: 10px; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 0.78rem; color: #64748B; }
        .pt-lr-sumb b { color: #0B1B36; }
        .pt-lr-lg2 { display: flex; gap: 12px; font-size: 0.72rem; }
        .pt-lr-sigs { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: auto; padding-top: 32px; }
        .pt-lr-sigs div { border-top: 1.5px solid #0B1B36; padding-top: 4px; text-align: center; font-size: 0.74rem; color: #64748B; }
        .pt-lr-sigs b { display: block; color: #0B1B36; font-size: 0.82rem; }
        .pt-lr-note { margin-top: 12px; font-size: 0.74rem; color: #64748B; }
        .pt-lr-bar { margin-top: 10px; border-top: 1px solid #E2E8F0; padding-top: 8px; text-align: center; font-size: 0.7rem; color: #64748B; }
        .pt-lr-actions { display: flex; gap: 10px; justify-content: flex-end; align-items: center; padding: 14px 20px; border-top: 1px solid #e3e7ef; background: #fff; }
        .pt-lr-ghost { background: transparent; border: 0; color: #6b7690; font-weight: 600; font-size: 13.5px; padding: 10px 16px; border-radius: 10px; cursor: pointer; }
        .pt-lr-ghost:hover { background: #f1f3f8; color: #14213d; }
        .pt-lr-print { display: inline-flex; align-items: center; gap: 8px; border: 0; background: #0d1b36; color: #fff; font-weight: 700; font-size: 13.5px; padding: 11px 20px; border-radius: 10px; cursor: pointer; }
        .pt-lr-print:hover { background: #16294f; }
        @media (max-width: 640px) { .pt-lr-cols, .pt-lr-sigs { grid-template-columns: 1fr; } .pt-lr-in { padding: 8px 16px; } }
        @page { size: A4; margin: 5mm; }
        @media print {
          html, body {
            width: 100% !important;
            height: 99vh !important;
            max-height: 99vh !important;
            overflow: hidden !important;
            background: #ffffff !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          body * { visibility: hidden !important; }
          .pt-lr-modal, .pt-lr-scroll { position: static !important; background: none !important; padding: 0 !important; box-shadow: none !important; max-height: none !important; overflow: visible !important; display: block !important; border-radius: 0 !important; }
          .pt-lr-mbar, .pt-lr-actions { display: none !important; }
          .pt-lr-receipt, .pt-lr-receipt * { visibility: visible !important; }
          .pt-lr-receipt {
            position: fixed !important;
            left: 0 !important;
            right: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: none !important;
            height: 98vh !important;
            min-height: 98vh !important;
            max-height: 98vh !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: 1px solid #d7dfe9 !important;
            border-radius: 0 !important;
          }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

      <div className="pt-lr-mbar">
        <div>
          <h3>Laboratory Report</h3>
          <p>{report.invoiceNo} · {report.testName}</p>
        </div>
        {onClose && (
          <button type="button" className="pt-lr-mx" onClick={onClose} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>

      <div className="pt-lr-scroll">
      <article className="pt-lr-receipt">
        <div className="pt-lr-in">
          <header className="pt-lr-rh">
            <img src={logoImg} alt="Abraham Healthcare Logo" />
            <div>
              <h2>Abraham Healthcare</h2>
              <div className="tag">Diagnostic &amp; Pathology Centre</div>
              <div className="ct">Plot 14, Block C, Gulshan-2, Dhaka 1212 &nbsp;|&nbsp; +880 999 123 456</div>
            </div>
          </header>

          <div className="pt-lr-title">
            <div className="pt-lr-badge">LABORATORY REPORT</div>
            <div className="pt-lr-meta">
              <div><small>Report No.</small><b>{report.invoiceNo}</b></div>
              <div><small>Reported On</small><b>{formatNiceDate(report.date)}</b></div>
            </div>
          </div>

          <div className="pt-lr-cols">
            <div className="pt-lr-box">
              <h4>Patient</h4>
              <div className="pt-lr-row"><span>Name</span><b>{report.patientName}</b></div>
              <div className="pt-lr-row"><span>Age</span><b>{ageText}</b></div>
              <div className="pt-lr-row">
                <span>Gender</span>
                <div className="pt-lr-gender">
                  <i className={report.patientGender === 'Male' ? 'on' : ''}>Male</i>
                  <i className={report.patientGender === 'Female' ? 'on' : ''}>Female</i>
                </div>
              </div>
              <div className="pt-lr-row"><span>Patient ID</span><b>{report.id}</b></div>
            </div>

            <div className="pt-lr-box">
              <h4>Sample</h4>
              <div className="pt-lr-row"><span>Referred By</span><b>{report.doctor || 'Consultant Physician'}</b></div>
              <div className="pt-lr-row"><span>Department</span><b>{report.department}</b></div>
              <div className="pt-lr-bc">
                <svg viewBox="0 0 170 46" preserveAspectRatio="none" aria-hidden="true">
                  {barcodeBars.map((b, i) => (
                    <rect key={i} x={b.x} y={0} width={b.w} height={46} fill="#0B1B36" />
                  ))}
                </svg>
                <div><small>Sample ID</small><b>{report.id}</b></div>
              </div>
            </div>
          </div>

          <div className="pt-lr-box pt-lr-rt">
            <table>
              <thead>
                <tr><th>Test</th><th>Result</th><th>Flag</th><th>Unit</th><th>Reference Range</th></tr>
              </thead>
              <tbody>
                <tr className="sec"><td colSpan={5}>{report.testName}</td></tr>
                {results.length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign: 'center', color: '#64748B', padding: '14px' }}>{report.summary}</td></tr>
                ) : (
                  results.map((r, idx) => {
                    const fl = r.status === 'High' ? 'H' : r.status === 'Low' ? 'L' : '';
                    return (
                      <tr key={idx}>
                        <td>{r.parameter}</td>
                        <td className={`v ${fl}`}>{r.value}</td>
                        <td>{fl ? <span className={`pt-lr-fl ${fl}`}>{fl}</span> : null}</td>
                        <td style={{ color: '#64748B' }}>{r.unit}</td>
                        <td style={{ color: '#64748B' }}>{r.range}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="pt-lr-sumb">
            <span><b>{outsideCount}</b> of {results.length} results are outside the reference range.</span>
            <span className="pt-lr-lg2">
              <span><span className="pt-lr-fl H">H</span> High</span>
              <span><span className="pt-lr-fl L">L</span> Low</span>
            </span>
          </div>

          <div className="pt-lr-sigs">
            <div><b>Md. Karim Uddin</b>Medical Technologist</div>
            <div><b>{report.pathologist}</b>Consultant Pathologist</div>
          </div>

          <div className="pt-lr-note">
            <b>Note:</b> {report.summary}
          </div>
          <div className="pt-lr-bar">This is a computer generated report &middot; Abraham Healthcare</div>
        </div>
      </article>
      </div>

      <div className="pt-lr-actions">
        {onClose && (
          <button type="button" onClick={onClose} className="pt-lr-ghost">
            Close
          </button>
        )}
        <button type="button" onClick={() => window.print()} className="pt-lr-print">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          Print / Save as PDF
        </button>
      </div>
    </div>
  );
};
