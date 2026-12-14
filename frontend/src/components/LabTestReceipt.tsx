import React, { useMemo } from 'react';
import logoImg from '../../image/logo1.png';
import { ReportItem } from '../services/api';

interface LabTestReceiptProps {
  report: ReportItem;
  customTests?: { name: string; price: number }[];
  onClose?: () => void;
}

const formatNiceDate = (iso: string) => {
  const p = (iso || '').split('-');
  if (p.length !== 3) return iso;
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${p[2]} ${m[parseInt(p[1], 10) - 1] || p[1]} ${p[0]}`;
};

const tk = (n: number) => `৳ ${(Number(n) || 0).toLocaleString('en-US')}`;

export const LabTestReceipt: React.FC<LabTestReceiptProps> = ({ report, customTests, onClose }) => {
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

  // Use customTests if provided (e.g. from ServicesPage test booking), else derive from report.testName
  const testItems = customTests && customTests.length > 0
    ? customTests
    : (report.testName || 'Diagnostic Panel')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .map((name, idx) => ({
          name,
          price: idx === 0 ? 1200 : 400
        }));

  const subtotal = testItems.reduce((sum, t) => sum + t.price, 0);
  const discount = 0;
  const total = subtotal - discount;
  const paid = total;
  const due = 0;
  const ageText = report.patientAge ? report.patientAge.replace(/yrs?/i, 'years').trim() : '30 years';

  return (
    <div className="pt-lt-modal" role="dialog" aria-modal="true" aria-label="Lab Test Receipt">
      <style>{`
        .pt-lt-modal {
          background: #ffffff;
          border-radius: 20px;
          width: 100%;
          max-width: 720px;
          max-height: 94vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-shadow: 0 24px 60px rgba(13, 27, 54, 0.35);
          margin: 0 auto;
        }
        .pt-lt-mbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 16px 14px 22px;
          border-bottom: 1px solid #e3e7ef;
          background: #fff;
        }
        .pt-lt-mbar h3 { font-size: 15.5px; font-weight: 700; color: #0B1B36; margin: 0; }
        .pt-lt-mbar p { font-size: 12px; color: #64748B; margin: 2px 0 0; }
        .pt-lt-mx {
          width: 34px; height: 34px; border-radius: 50%; border: 0;
          background: #f1f3f8; color: #14213d; display: grid; place-items: center; cursor: pointer;
        }
        .pt-lt-mx:hover { background: #e2e6ef; }
        .pt-lt-scroll { overflow: auto; background: #f3f5f9; padding: 22px 16px; flex: 1; }
        .pt-lt-receipt {
          position: relative;
          background: #ffffff;
          width: 100%;
          max-width: 640px;
          margin: 0 auto;
          aspect-ratio: 4 / 5;
          display: flex;
          flex-direction: column;
          border: 1px solid #d7dfe9;
          box-shadow: 0 4px 18px rgba(13, 27, 54, 0.08);
          overflow: hidden;
          padding-bottom: 14px;
        }
        .pt-lt-in { position: relative; z-index: 1; padding: 6px 28px 4px; flex: 1; display: flex; flex-direction: column; gap: 12px; }
        .pt-lt-rh { display: flex; align-items: center; gap: 14px; padding: 12px 0 10px; border-bottom: 2px solid #0B1B36; }
        .pt-lt-rh img { height: 46px; background: #0B1B36; padding: 6px 8px; border-radius: 10px; }
        .pt-lt-rh h2 { margin: 0; font-size: 1.35rem; color: #0B1B36; font-family: Outfit, sans-serif; }
        .pt-lt-rh .tag { font-size: 0.74rem; color: #C5A000; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }
        .pt-lt-rh .ct { margin-top: 2px; font-size: 0.74rem; color: #475569; }
        .pt-lt-title { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
        .pt-lt-badge { margin: 0; font-size: 0.92rem; font-weight: 800; letter-spacing: 2px; background: #0B1B36; color: #F2CB05; padding: 6px 14px; border-radius: 6px; font-family: Outfit, sans-serif; }
        .pt-lt-meta { display: flex; gap: 18px; font-size: 0.82rem; }
        .pt-lt-meta div { text-align: right; }
        .pt-lt-meta small { display: block; font-size: 0.62rem; letter-spacing: 1px; color: #64748B; text-transform: uppercase; font-weight: 700; }
        .pt-lt-meta b { color: #0B1B36; }
        .pt-lt-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .pt-lt-box { border: 1px solid #E2E8F0; border-radius: 10px; padding: 10px 12px; background: #ffffff; }
        .pt-lt-box h4 { margin: 0 0 6px; font-size: 0.66rem; letter-spacing: 1.2px; text-transform: uppercase; color: #0B1B36; display: flex; align-items: center; gap: 6px; }
        .pt-lt-box h4::after { content: ""; flex: 1; height: 1px; background: #E2E8F0; }
        .pt-lt-row { display: flex; justify-content: space-between; gap: 8px; padding: 3.5px 0; font-size: 0.84rem; border-bottom: 1px dashed #E2E8F0; }
        .pt-lt-row:last-child { border-bottom: 0; }
        .pt-lt-row span { color: #64748B; }
        .pt-lt-row b { color: #0F172A; }
        .pt-lt-gender { display: flex; gap: 12px; justify-content: flex-end; }
        .pt-lt-gender i { font-style: normal; display: inline-flex; align-items: center; gap: 5px; font-weight: 600; color: #0F172A; }
        .pt-lt-gender i::before { content: ""; width: 13px; height: 13px; border: 1.5px solid #0B1B36; border-radius: 3px; display: inline-block; }
        .pt-lt-gender i.on::before { background: #0B1B36 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3.5 8.5l3 3 6-7' fill='none' stroke='%23F2CB05' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/11px no-repeat; }
        .pt-lt-bc { display: flex; align-items: center; gap: 12px; margin-top: 8px; }
        .pt-lt-bc svg { height: 42px; width: 150px; }
        .pt-lt-bc small { display: block; font-size: 0.62rem; letter-spacing: 1px; color: #64748B; font-weight: 700; text-transform: uppercase; }
        .pt-lt-bc b { font-size: 0.9rem; letter-spacing: 0.5px; color: #0B1B36; }
        .pt-lt-tests table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
        .pt-lt-tests th { text-align: left; font-size: 0.64rem; letter-spacing: 1px; text-transform: uppercase; color: #64748B; padding: 0 0 4px; }
        .pt-lt-tests th:first-child, .pt-lt-tests td:first-child { width: 38px; color: #64748B; }
        .pt-lt-tests th:last-child, .pt-lt-tests td:last-child { text-align: right; }
        .pt-lt-tests td { padding: 4.5px 0; border-top: 1px dashed #E2E8F0; color: #0F172A; }
        .pt-lt-tests td.n { font-weight: 600; }
        .pt-lt-tests tr.sub td { border-top: 1.5px solid #0B1B36; font-weight: 600; padding-top: 6px; }
        .pt-lt-tests tr.tot td { border-top: 1.5px solid #0B1B36; font-weight: 800; font-size: 0.94rem; padding-top: 6px; color: #0B1B36; }
        .pt-lt-tests td.lbl { text-align: right; color: #64748B; padding-right: 12px; }
        .pt-lt-info { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
        .pt-lt-info div { background: #F4F6FA; border-radius: 8px; padding: 8px 10px; }
        .pt-lt-info small { display: block; font-size: 0.6rem; letter-spacing: 1px; color: #64748B; font-weight: 700; text-transform: uppercase; }
        .pt-lt-info b { font-size: 0.84rem; color: #0B1B36; }
        .pt-lt-pay2 { display: grid; grid-template-columns: 1fr 230px; gap: 12px; align-items: stretch; }
        .pt-lt-note { font-size: 0.72rem; color: #64748B; align-self: center; }
        .pt-lt-note b { color: #0B1B36; }
        .pt-lt-sum { border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; justify-content: center; gap: 5px; background: linear-gradient(150deg, #0B1B36, #061124); color: #fff; }
        .pt-lt-sum div { display: flex; justify-content: space-between; font-size: 0.86rem; }
        .pt-lt-sum .due { border-top: 1px solid rgba(255,255,255,0.28); padding-top: 6px; font-size: 1.02rem; font-weight: 800; color: #F2CB05; }
        .pt-lt-ft { display: flex; justify-content: space-between; align-items: flex-end; margin-top: auto; padding-top: 8px; }
        .pt-lt-sig { text-align: center; font-size: 0.74rem; color: #64748B; min-width: 155px; }
        .pt-lt-sig div { border-top: 1.5px solid #0B1B36; padding-top: 4px; }
        .pt-lt-bar { border-top: 1px solid #E2E8F0; padding-top: 7px; text-align: center; font-size: 0.7rem; color: #64748B; }
        .pt-lt-stamp { display: inline-block; border: 2px solid #16A34A; color: #16A34A; font-weight: 800; letter-spacing: 2px; font-size: 0.76rem; padding: 1px 10px; border-radius: 6px; margin-left: 8px; }
        .pt-lt-actions { display: flex; gap: 10px; justify-content: flex-end; align-items: center; padding: 14px 20px; border-top: 1px solid #e3e7ef; background: #fff; }
        .pt-lt-ghost { background: transparent; border: 0; color: #6b7690; font-weight: 600; font-size: 13.5px; padding: 10px 16px; border-radius: 10px; cursor: pointer; }
        .pt-lt-ghost:hover { background: #f1f3f8; color: #14213d; }
        .pt-lt-print { display: inline-flex; align-items: center; gap: 8px; border: 0; background: #0d1b36; color: #fff; font-weight: 700; font-size: 13.5px; padding: 11px 20px; border-radius: 10px; cursor: pointer; }
        .pt-lt-print:hover { background: #16294f; }
        @media (max-width: 640px) { .pt-lt-cols, .pt-lt-pay2, .pt-lt-info { grid-template-columns: 1fr; } .pt-lt-in { padding: 0 16px; } .pt-lt-receipt { aspect-ratio: auto; } }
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
          .pt-lt-modal, .pt-lt-scroll { position: static !important; background: none !important; padding: 0 !important; box-shadow: none !important; max-height: none !important; overflow: visible !important; display: block !important; border-radius: 0 !important; }
          .pt-lt-mbar, .pt-lt-actions { display: none !important; }
          .pt-lt-receipt, .pt-lt-receipt * { visibility: visible !important; }
          .pt-lt-receipt {
            position: fixed !important;
            left: 0 !important;
            right: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 640px !important;
            margin: 0 auto !important;
            box-shadow: none !important;
            border: 1px solid #d7dfe9 !important;
            border-radius: 0 !important;
            aspect-ratio: auto !important;
          }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

      <div className="pt-lt-mbar">
        <div>
          <h3>Lab Test Receipt</h3>
          <p>{report.invoiceNo} · {report.testName}</p>
        </div>
        {onClose && (
          <button type="button" className="pt-lt-mx" onClick={onClose} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>

      <div className="pt-lt-scroll">
      <article className="pt-lt-receipt">
        <div className="pt-lt-in">
          <header className="pt-lt-rh">
            <img src={logoImg} alt="Abraham Healthcare Logo" />
            <div>
              <h2>Abraham Healthcare</h2>
              <div className="tag">Diagnostic &amp; Pathology Centre</div>
              <div className="ct">Plot 14, Block C, Gulshan-2, Dhaka 1212 &nbsp;|&nbsp; +880 999 123 456</div>
            </div>
          </header>

          <div className="pt-lt-title">
            <div className="pt-lt-badge">LAB TEST RECEIPT</div>
            <div className="pt-lt-meta">
              <div><small>Invoice No.</small><b>{report.invoiceNo}</b></div>
              <div><small>Date</small><b>{formatNiceDate(report.date)}</b></div>
              <div><small>Status</small><b>{report.status}</b></div>
            </div>
          </div>

          <div className="pt-lt-cols">
            <div className="pt-lt-box">
              <h4>Patient</h4>
              <div className="pt-lt-row"><span>Name</span><b>{report.patientName}</b></div>
              <div className="pt-lt-row"><span>Age</span><b>{ageText}</b></div>
              <div className="pt-lt-row">
                <span>Gender</span>
                <div className="pt-lt-gender">
                  <i className={report.patientGender === 'Male' ? 'on' : ''}>Male</i>
                  <i className={report.patientGender === 'Female' ? 'on' : ''}>Female</i>
                </div>
              </div>
              <div className="pt-lt-row"><span>Phone</span><b>{report.phone}</b></div>
            </div>

            <div className="pt-lt-box">
              <h4>Sample</h4>
              <div className="pt-lt-row"><span>Referred By</span><b>{report.doctor || 'Consultant Physician'}</b></div>
              <div className="pt-lt-bc">
                <svg viewBox="0 0 170 46" preserveAspectRatio="none" aria-hidden="true">
                  {barcodeBars.map((b, idx) => (
                    <rect key={idx} x={b.x} y={0} width={b.w} height={46} fill="#0B1B36" />
                  ))}
                </svg>
                <div><small>Sample / Patient ID</small><b>{report.id}</b></div>
              </div>
            </div>
          </div>

          <div className="pt-lt-box pt-lt-tests">
            <h4>Tests Ordered</h4>
            <table>
              <thead><tr><th>SL</th><th>Test Name</th><th>Amount</th></tr></thead>
              <tbody>
                {testItems.map((t, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td className="n">{t.name}</td>
                    <td>{tk(t.price)}</td>
                  </tr>
                ))}
                <tr className="sub"><td /><td className="lbl">Subtotal</td><td>{tk(subtotal)}</td></tr>
                <tr className="tot"><td /><td className="lbl">Total Amount</td><td>{tk(total)}</td></tr>
              </tbody>
            </table>
          </div>

          <div className="pt-lt-info">
            <div><small>Department</small><b>{report.department || 'Pathology'}</b></div>
            <div><small>Sample Date</small><b>{formatNiceDate(report.date)}</b></div>
            <div><small>Report Status</small><b>{report.status}</b></div>
          </div>

          <div className="pt-lt-pay2">
            <div className="pt-lt-note">
              <b>Please note:</b> Bring this receipt to collect your report. For fasting tests, do not eat for 8 to 10 hours before sample collection.
            </div>
            <div className="pt-lt-sum">
              <div><span>Total Amount</span><b>{tk(total)}</b></div>
              <div><span>Paid Amount</span><b>{tk(paid)}</b></div>
              <div className="due"><span>Due Amount</span><b>{tk(due)}</b></div>
            </div>
          </div>

          <div className="pt-lt-ft">
            <div />
            <div className="pt-lt-sig"><div>Authorised Signature</div></div>
          </div>

          <div className="pt-lt-bar">
            This is a computer generated receipt &middot; Abraham Healthcare
            <span className="pt-lt-stamp">PAID</span>
          </div>
        </div>
      </article>
      </div>

      <div className="pt-lt-actions">
        {onClose && (
          <button type="button" onClick={onClose} className="pt-lt-ghost">
            Close
          </button>
        )}
        <button type="button" onClick={() => window.print()} className="pt-lt-print">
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
