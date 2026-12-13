import React from 'react';
import { Link } from 'react-router-dom';

export const Reports: React.FC = () => {
  return (
    <section id="reports">
      <div className="wrap">
        <div className="reports-band reveal">
          <div>
            <h3>Access Your Medical Reports Online</h3>
            <p>Download your lab test results, radiology reports, and medical history with secure authentication.</p>
          </div>
          <Link to="/reports" className="btn btn-primary">
            View Patient Portal
          </Link>
        </div>
      </div>
    </section>
  );
};
