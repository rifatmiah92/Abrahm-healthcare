import React from 'react';
import logoImg from '../../image/logo1.png';

export interface AppointmentReceiptProps {
  receiptNo: string;
  serialNo: number;
  patientName: string;
  patientAge?: string;
  patientGender?: string;
  phone: string;
  email?: string;
  doctorName: string;
  department: string;
  chamber?: string;
  date: string;
  time: string;
  notes?: string;
  consultationFee?: number;
  registrationFee?: number;
  paidAmount?: number;
  onBookAnother?: () => void;
}

const formatDateNice = (isoDate: string) => {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthIdx = parseInt(parts[1], 10) - 1;
  return `${parts[2]} ${months[monthIdx] || parts[1]} ${parts[0]}`;
};

const formatTk = (amount: number) => `৳ ${amount.toLocaleString('en-US')}`;

export const AppointmentReceipt: React.FC<AppointmentReceiptProps> = ({
  receiptNo,
  serialNo,
  patientName,
  patientAge,
  patientGender,
  phone,
  email,
  doctorName,
  department,
  chamber,
  date,
  time,
  notes,
  consultationFee = 1500,
  registrationFee = 200,
  paidAmount = 0,
  onBookAnother
}) => {
  const totalAmount = consultationFee + registrationFee;
  const clampedPaid = Math.min(paidAmount, totalAmount);
  const dueAmount = totalAmount - clampedPaid;
  const isPaid = dueAmount === 0;

  const symptomChips = (notes || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="ah-receipt-wrapper">
      <style>{`
        .ah-receipt-wrapper { max-width: 680px; margin: 0 auto; }
        .ah-receipt {
          position: relative;
          background: #ffffff;
          width: 100%;
          aspect-ratio: 4 / 5;
          display: flex;
          flex-direction: column;
          border-radius: 12px;
          box-shadow: 0 14px 36px rgba(11, 27, 54, 0.12);
          border: none;
          overflow: hidden;
          padding-bottom: 16px;
        }
        .ah-receipt section { padding: 0; }
        .ah-in { position: relative; z-index: 1; padding: 6px 30px 4px; flex: 1; display: flex; flex-direction: column; gap: 16px; }
        .ah-rh {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 0 12px;
          border-bottom: 2px solid #0B1B36;
        }
        .ah-rh img { height: 44px; width: auto; object-fit: contain; background: #0B1B36; padding: 5px 7px; border-radius: 8px; }
        .ah-rh h2 { margin: 0; font-size: 1.3rem; color: #0B1B36; font-family: Outfit, sans-serif; letter-spacing: -0.3px; }
        .ah-rh .tag { font-size: 0.72rem; color: #C5A000; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; }
        .ah-rh .ct { margin-top: 2px; font-size: 0.72rem; color: #475569; }
        .ah-title {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          margin: 4px 0 2px;
        }
        .ah-title-badge {
          margin: 0;
          font-size: 0.9rem;
          font-weight: 800;
          letter-spacing: 1.8px;
          background: #0B1B36;
          color: #F2CB05;
          padding: 6px 14px;
          border-radius: 6px;
          font-family: Outfit, sans-serif;
        }
        .ah-meta { display: flex; gap: 16px; font-size: 0.82rem; }
        .ah-meta div { text-align: right; }
        .ah-meta small { display: block; font-size: 0.62rem; letter-spacing: 1px; color: #64748B; text-transform: uppercase; font-weight: 700; }
        .ah-meta b { font-size: 0.9rem; color: #0B1B36; }
        .ah-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .ah-box {
          border: 1px solid #E2E8F0;
          border-radius: 10px;
          padding: 13px 15px;
          background: #ffffff;
        }
        .ah-box h4 {
          margin: 0 0 8px;
          font-size: 0.68rem;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          color: #0B1B36;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .ah-box h4::after { content: ""; flex: 1; height: 1px; background: #E2E8F0; }
        .ah-row {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding: 5px 0;
          font-size: 0.86rem;
          border-bottom: 1px dashed #E2E8F0;
        }
        .ah-row:last-child { border-bottom: 0; }
        .ah-row span { color: #64748B; }
        .ah-row b { text-align: right; color: #0F172A; }
        .ah-gender { display: flex; gap: 14px; justify-content: flex-end; }
        .ah-gender i { font-style: normal; display: inline-flex; align-items: center; gap: 6px; font-weight: 600; color: #0F172A; }
        .ah-gender i::before { content: ""; width: 14px; height: 14px; border: 1.5px solid #0B1B36; border-radius: 3px; display: inline-block; }
        .ah-gender i.on::before { background: #0B1B36 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3.5 8.5l3 3 6-7' fill='none' stroke='%23F2CB05' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/12px no-repeat; }
        .ah-dr { font-size: 1rem; font-weight: 800; color: #0B1B36; font-family: Outfit, sans-serif; }
        .ah-dr small { display: block; font-size: 0.78rem; font-weight: 600; color: #C5A000; margin-top: 1px; }
        .ah-when { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px; }
        .ah-when div { background: #F4F6FA; border-radius: 8px; padding: 7px 10px; }
        .ah-when small { display: block; font-size: 0.62rem; letter-spacing: 1px; color: #64748B; font-weight: 700; text-transform: uppercase; }
        .ah-when b { font-size: 0.86rem; color: #0B1B36; }
        .ah-sym { margin-top: 0; }
        .ah-chips { display: flex; flex-wrap: wrap; gap: 7px; }
        .ah-chips span {
          background: rgba(242, 203, 5, 0.14);
          color: #0B1B36;
          font-weight: 600;
          font-size: 0.82rem;
          border-radius: 999px;
          padding: 4px 12px;
        }
        .ah-pay { margin-top: 0; display: grid; grid-template-columns: 1fr 235px; gap: 14px; align-items: stretch; }
        .ah-pay table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
        .ah-pay th { text-align: left; font-size: 0.66rem; letter-spacing: 1px; text-transform: uppercase; color: #64748B; padding: 0 0 5px; }
        .ah-pay th:last-child, .ah-pay td:last-child { text-align: right; }
        .ah-pay td { padding: 6px 0; border-top: 1px dashed #E2E8F0; color: #0F172A; }
        .ah-pay tr.tot td { border-top: 1.5px solid #0B1B36; font-weight: 800; font-size: 0.94rem; padding-top: 8px; color: #0B1B36; }
        .ah-sum {
          border-radius: 10px;
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 7px;
          background: linear-gradient(150deg, #0B1B36 0%, #061124 100%);
          color: #ffffff;
        }
        .ah-sum div { display: flex; justify-content: space-between; font-size: 0.85rem; }
        .ah-sum .due { border-top: 1px solid rgba(255, 255, 255, 0.25); padding-top: 5px; font-size: 1rem; font-weight: 800; color: #F2CB05; }
        .ah-ft { display: flex; justify-content: space-between; align-items: flex-end; gap: 14px; margin-top: auto; padding-top: 14px; }
        .ah-note { font-size: 0.72rem; color: #64748B; max-width: 440px; }
        .ah-note b { color: #0B1B36; }
        .ah-sig { text-align: center; font-size: 0.72rem; color: #64748B; min-width: 150px; }
        .ah-sig div { border-top: 1.5px solid #0B1B36; padding-top: 3px; }
        .ah-bar { margin-top: 4px; border-top: 1px solid #E2E8F0; padding-top: 8px; text-align: center; font-size: 0.7rem; color: #64748B; }
        .ah-stamp {
          display: inline-block;
          border: 2px solid #16A34A;
          color: #16A34A;
          font-weight: 800;
          letter-spacing: 2px;
          font-size: 0.76rem;
          padding: 1px 10px;
          border-radius: 6px;
          margin-left: 8px;
        }
        .ah-stamp.due { border-color: #DC2626; color: #DC2626; }
        .ah-actions { display: flex; gap: 12px; justify-content: center; margin-top: 22px; flex-wrap: wrap; }
        @media (max-width: 680px) {
          .ah-in { padding: 0 18px; }
          .ah-cols, .ah-pay { grid-template-columns: 1fr; }
          .ah-ft { flex-direction: column; align-items: stretch; }
        }
        @page { size: A4; margin: 8mm; }
        @media print {
          html, body, #root {
            height: 275mm !important;
            max-height: 275mm !important;
            overflow: hidden !important;
            background: #ffffff !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          body * { visibility: hidden !important; }
          .ah-receipt, .ah-receipt * { visibility: visible !important; }
          .ah-receipt {
            position: fixed !important;
            left: 50% !important;
            top: 0 !important;
            transform: translateX(-50%) !important;
            width: 680px !important;
            max-width: 100% !important;
            max-height: 270mm !important;
            aspect-ratio: 4 / 5 !important;
            margin: 0 !important;
            padding-bottom: 10px !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
      `}</style>

      <article className="ah-receipt">
        <div className="ah-in">
          <header className="ah-rh">
            <img src={logoImg} alt="Abraham Healthcare Logo" />
            <div>
              <h2>ABRAHAM HEALTHCARE</h2>
              <div className="tag">Smart Hospital &amp; Diagnostic Center</div>
              <div className="ct">Plot 14, Block C, Gulshan-2, Dhaka 1212 &nbsp;|&nbsp; Helpdesk: +880 999 123 456</div>
            </div>
          </header>

          <div className="ah-title">
            <div className="ah-title-badge">APPOINTMENT RECEIPT</div>
            <div className="ah-meta">
              <div><small>Receipt No.</small><b>{receiptNo}</b></div>
              <div><small>Serial</small><b>#{String(serialNo).padStart(2, '0')}</b></div>
              <div><small>Date</small><b>{formatDateNice(date)}</b></div>
            </div>
          </div>

          <div className="ah-cols">
            <div className="ah-box">
              <h4>Patient</h4>
              <div className="ah-row"><span>Name</span><b>{patientName}</b></div>
              {patientAge && <div className="ah-row"><span>Age</span><b>{patientAge} years</b></div>}
              {patientGender && (
                <div className="ah-row">
                  <span>Gender</span>
                  <div className="ah-gender">
                    <i className={patientGender === 'Male' ? 'on' : ''}>Male</i>
                    <i className={patientGender === 'Female' ? 'on' : ''}>Female</i>
                  </div>
                </div>
              )}
              <div className="ah-row"><span>Phone</span><b>{phone}</b></div>
              <div className="ah-row"><span>Email</span><b>{email || 'N/A'}</b></div>
            </div>

            <div className="ah-box">
              <h4>Doctor</h4>
              <div className="ah-dr">
                <span>{doctorName}</span>
                <small>{department}{chamber ? ` • ${chamber}` : ''}</small>
              </div>
              <div className="ah-when">
                <div><small>Date</small><b>{formatDateNice(date)}</b></div>
                <div><small>Time Slot</small><b>{time}</b></div>
              </div>
            </div>
          </div>

          <div className="ah-box ah-sym">
            <h4>Symptoms / Notes</h4>
            <div className="ah-chips">
              {(symptomChips.length > 0 ? symptomChips : ['General Consultation']).map((chip, idx) => (
                <span key={idx}>{chip}</span>
              ))}
            </div>
          </div>

          <div className="ah-pay">
            <div className="ah-box">
              <h4>Payment Details</h4>
              <table>
                <thead>
                  <tr><th>Description</th><th>Amount</th></tr>
                </thead>
                <tbody>
                  <tr><td>Consultation Fee</td><td>{formatTk(consultationFee)}</td></tr>
                  <tr><td>Registration Fee</td><td>{formatTk(registrationFee)}</td></tr>
                  <tr className="tot"><td>Total Amount</td><td>{formatTk(totalAmount)}</td></tr>
                </tbody>
              </table>
            </div>

            <div className="ah-sum">
              <div><span>Total Amount</span><b>{formatTk(totalAmount)}</b></div>
              <div><span>Paid Amount</span><b>{formatTk(clampedPaid)}</b></div>
              <div className="due"><span>Due at Desk</span><b>{formatTk(dueAmount)}</b></div>
            </div>
          </div>

          <div className="ah-ft">
            <div className="ah-note">
              <b>Please note:</b> Bring this receipt on the day of your appointment and arrive 15 minutes early at {chamber || 'the reception desk'}.
            </div>
            <div className="ah-sig"><div>Authorised Signature</div></div>
          </div>

          <div className="ah-bar">
            This is a computer generated receipt &middot; Abraham Healthcare
            <span className={`ah-stamp ${isPaid ? '' : 'due'}`}>{isPaid ? 'PAID' : 'PAY AT DESK'}</span>
          </div>
        </div>
      </article>

      <div className="ah-actions">
        <button type="button" onClick={() => window.print()} className="btn btn-primary">
          Print / Save PDF
        </button>
        {onBookAnother && (
          <button type="button" onClick={onBookAnother} className="btn btn-ghost">
            Book Another Appointment
          </button>
        )}
      </div>
    </div>
  );
};
