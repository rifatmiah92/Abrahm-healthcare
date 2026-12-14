import pg from 'pg';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;

export const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

// Helper for single query execution
export const query = (text, params) => pool.query(text, params);

// Initialize Tables and Seed Initial Data
export async function initDb() {
  if (!connectionString) {
    console.warn('⚠️ DATABASE_URL is not set in backend/.env. Falling back to local JSON storage.');
    return;
  }

  try {
    console.log('⚡ Connecting to Neon PostgreSQL Cloud Database...');

    // 1. USERS TABLE (supports patient, doctor, staff, admin)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        phone VARCHAR(30) NOT NULL,
        password VARCHAR(200) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'patient',
        department VARCHAR(100),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Ensure department & display_password columns exist on older schemas, and doctors.image supports base64/URLs
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS department VARCHAR(100);`);
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS display_password TEXT;`);
    await pool.query(`ALTER TABLE doctors ALTER COLUMN image TYPE TEXT;`);
    await pool.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS patient_age VARCHAR(20);`);
    await pool.query(`ALTER TABLE appointments ADD COLUMN IF NOT EXISTS patient_gender VARCHAR(20);`);

    // 2. DOCTORS TABLE
    await pool.query(`
      CREATE TABLE IF NOT EXISTS doctors (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        spec VARCHAR(100) NOT NULL,
        dept VARCHAR(100) NOT NULL,
        degrees VARCHAR(200),
        exp VARCHAR(50),
        image VARCHAR(255),
        chamber VARCHAR(100),
        fee VARCHAR(50),
        rating VARCHAR(10),
        available_days JSONB,
        time_slot VARCHAR(100)
      );
    `);

    // 3. APPOINTMENTS TABLE
    await pool.query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id VARCHAR(50) PRIMARY KEY,
        serial_no INT NOT NULL,
        patient_name VARCHAR(100) NOT NULL,
        phone VARCHAR(30) NOT NULL,
        email VARCHAR(100),
        department VARCHAR(100) NOT NULL,
        doctor_name VARCHAR(100) NOT NULL,
        date VARCHAR(30) NOT NULL,
        time VARCHAR(100) NOT NULL,
        notes TEXT,
        status VARCHAR(20) NOT NULL DEFAULT 'Confirmed',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 4. REPORTS TABLE
    await pool.query(`
      CREATE TABLE IF NOT EXISTS reports (
        id VARCHAR(50) PRIMARY KEY,
        invoice_no VARCHAR(50) UNIQUE NOT NULL,
        patient_name VARCHAR(100) NOT NULL,
        patient_age VARCHAR(30),
        patient_gender VARCHAR(20),
        phone VARCHAR(30) NOT NULL,
        doctor VARCHAR(100),
        department VARCHAR(100),
        test_name VARCHAR(150) NOT NULL,
        date VARCHAR(30) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'Completed',
        results JSONB,
        summary TEXT,
        pathologist VARCHAR(100),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 5. MESSAGES TABLE
    await pool.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(30) NOT NULL,
        email VARCHAR(100),
        subject VARCHAR(150),
        message TEXT NOT NULL,
        date VARCHAR(30) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'Unread',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 6. ACCOUNTS / TRANSACTIONS LEDGER TABLE
    await pool.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id VARCHAR(50) PRIMARY KEY,
        type VARCHAR(20) NOT NULL,
        category VARCHAR(100) NOT NULL,
        title VARCHAR(200) NOT NULL,
        amount NUMERIC(12, 2) NOT NULL,
        payment_method VARCHAR(40) NOT NULL DEFAULT 'Cash',
        reference_no VARCHAR(80),
        recorded_by VARCHAR(100),
        date VARCHAR(30) NOT NULL,
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 7. HOSPITAL SETTINGS TABLE (profile & rules synced to Frontend)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS hospital_settings (
        key VARCHAR(50) PRIMARY KEY,
        value JSONB NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 8. WARDS & BEDS TABLE (synced between Admin/Staff & Frontend)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS wards (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        floor VARCHAR(60) NOT NULL,
        total INT NOT NULL,
        occupied INT NOT NULL DEFAULT 0,
        incharge VARCHAR(100) NOT NULL
      );
    `);

    // 9. PRESCRIPTIONS TABLE (written by Doctors, viewed/printed by Patients)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS prescriptions (
        id VARCHAR(50) PRIMARY KEY,
        patient_name VARCHAR(100) NOT NULL,
        patient_id VARCHAR(50),
        patient_phone VARCHAR(30),
        patient_age VARCHAR(20),
        patient_sex VARCHAR(20),
        doctor_name VARCHAR(100) NOT NULL,
        doctor_dept VARCHAR(100),
        complaints JSONB,
        vitals JSONB,
        diagnosis JSONB,
        allergies VARCHAR(150),
        investigations JSONB,
        meds JSONB,
        advice JSONB,
        follow_up TEXT,
        date VARCHAR(30) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('✅ Neon PostgreSQL database tables verified.');

    // --- SEED DEMO ACCOUNTS (ADMIN, DOCTOR, STAFF, PATIENT) ---
    const demoUsers = [
      ['USR-ADMIN-01', 'Hospital Administrator', 'admin@abraham.com', '01700000000', await bcrypt.hash('admin123', 10), 'admin123', 'admin', 'Administration'],
      ['USR-DOCTOR-01', 'Dr. Farhan Ahmed', 'farhan@abraham.com', '01722334455', await bcrypt.hash('doctor123', 10), 'doctor123', 'doctor', 'Cardiology'],
      ['USR-STAFF-01', 'Rezaul Islam', 'staff@abraham.com', '01733445566', await bcrypt.hash('staff123', 10), 'staff123', 'staff', 'Reception & Diagnostics'],
      ['USR-PATIENT-01', 'Tanvir Rahman', 'patient@abraham.com', '0171122344', await bcrypt.hash('patient123', 10), 'patient123', 'patient', null]
    ];

    for (const u of demoUsers) {
      await pool.query(
        `INSERT INTO users (id, name, email, phone, password, display_password, role, department)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (email) DO UPDATE SET display_password = COALESCE(users.display_password, EXCLUDED.display_password);`,
        u
      );
    }

    // --- SEED INITIAL DOCTORS IF EMPTY ---
    const docCheck = await pool.query('SELECT COUNT(*) FROM doctors;');
    if (parseInt(docCheck.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding doctor directory into Neon PostgreSQL...');
      const doctorsList = [
        ['doc-1', 'Dr. Farhan Ahmed', 'Cardiology', 'Cardiology', 'MBBS, FCPS (Cardiology), FACC', '12 Yrs Exp.', '/assets/Dr. Farhan Ahmed.jpeg', 'Room 302, 3rd Floor', '৳ 1,500', '4.9', JSON.stringify(['Saturday', 'Sunday', 'Tuesday', 'Thursday']), '06:00 PM - 09:00 PM'],
        ['doc-2', 'Dr. Nusrat Jahan', 'Pediatrics', 'Pediatrics', 'MBBS, DCH, FCPS (Pediatrics)', '8 Yrs Exp.', '/assets/Dr. Nusrat Jahan.jpeg', 'Room 205, 2nd Floor', '৳ 1,200', '4.8', JSON.stringify(['Daily except Friday']), '04:00 PM - 08:00 PM'],
        ['doc-3', 'Dr. Kamal Hasan', 'Orthopedics', 'Orthopedics', 'MBBS, MS (Orthopedics), Fellow Trauma (UK)', '15 Yrs Exp.', '/assets/Dr. Kamal Hasan.jpeg', 'Room 410, 4th Floor', '৳ 1,600', '4.9', JSON.stringify(['Monday', 'Wednesday', 'Saturday']), '05:00 PM - 09:00 PM'],
        ['doc-4', 'Dr. Sharmin Akter', 'Neurology', 'Neurology', 'MBBS, MD (Neurology), Fellow Stroke', '10 Yrs Exp.', '/assets/Dr. Sharmin Akter.jpeg', 'Room 308, 3rd Floor', '৳ 1,500', '4.9', JSON.stringify(['Sunday', 'Tuesday', 'Thursday']), '06:00 PM - 09:30 PM'],
        ['doc-5', 'Dr. Tanvir Rahman', 'Diagnostics & Imaging', 'Diagnostics', 'MBBS, M.Phil (Radiology & Imaging)', '14 Yrs Exp.', '/assets/Dr. Tanvir.jpeg', 'Room 102, Ground Floor', '৳ 1,000', '4.7', JSON.stringify(['Daily 24/7']), '10:00 AM - 02:00 PM'],
        ['doc-6', 'Dr. Ayesha Siddiqua', 'Gynecology & Obstetrics', 'Gynecology', 'MBBS, FCPS (OBGYN), MS', '11 Yrs Exp.', '/assets/Dr. Ayesha Siddiqua.jpeg', 'Room 214, 2nd Floor', '৳ 1,400', '4.9', JSON.stringify(['Saturday', 'Monday', 'Wednesday']), '05:30 PM - 09:00 PM']
      ];

      for (const d of doctorsList) {
        await pool.query(
          `INSERT INTO doctors (id, name, spec, dept, degrees, exp, image, chamber, fee, rating, available_days, time_slot)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
           ON CONFLICT (id) DO NOTHING;`,
          d
        );
      }
    }

    // --- SEED INITIAL REPORTS IF EMPTY ---
    const reportCheck = await pool.query('SELECT COUNT(*) FROM reports;');
    if (parseInt(reportCheck.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding diagnostic lab reports into Neon PostgreSQL...');
      const sampleResults1 = JSON.stringify([
        { parameter: 'Hemoglobin', value: '14.2', unit: 'g/dL', range: '13.5 - 17.5', status: 'Normal' },
        { parameter: 'Total WBC Count', value: '7,800', unit: '/cu mm', range: '4,000 - 11,000', status: 'Normal' },
        { parameter: 'Platelet Count', value: '250,000', unit: '/cu mm', range: '150,000 - 450,000', status: 'Normal' },
        { parameter: 'Total Cholesterol', value: '215', unit: 'mg/dL', range: '< 200', status: 'High' }
      ]);

      await pool.query(
        `INSERT INTO reports (id, invoice_no, patient_name, patient_age, patient_gender, phone, doctor, department, test_name, date, status, results, summary, pathologist)
         VALUES
         ('PT-88421', 'INV-99201', 'Mohammad Rahim', '38 Yrs', 'Male', '01712345678', 'Dr. Imtiaz Karim (Cardiology)', 'Pathology & Biochemistry', 'Complete Blood Count (CBC) & Lipid Profile', '2026-07-24', 'Completed', $1, 'Overall blood panel is normal. Total Cholesterol is slightly elevated.', 'Dr. Shabnam Rahman (Chief Pathologist)')
         ON CONFLICT (id) DO NOTHING;`,
        [sampleResults1]
      );
    }

    // --- SEED INITIAL ACCOUNTS TRANSACTIONS IF EMPTY ---
    const txnCheck = await pool.query('SELECT COUNT(*) FROM transactions;');
    if (parseInt(txnCheck.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding hospital accounts ledger into Neon PostgreSQL...');
      const today = new Date().toISOString().split('T')[0];
      const seedTxns = [
        ['TXN-1001', 'income', 'Doctor Consultation', 'OPD Consultation Fees (Cardiology & Pediatrics)', 18500, 'Cash', 'OPD-BATCH-01', 'Rezaul Islam', today, '12 patient serials collected at front desk'],
        ['TXN-1002', 'income', 'Lab & Diagnostics', 'CBC, Lipid Profile & 1.5T MRI Billing', 24200, 'bKash', 'LT-004582', 'Rezaul Islam', today, 'Diagnostic wing daily collection'],
        ['TXN-1003', 'income', 'Pharmacy & Medicine', 'In-House Pharmacy Counter Sales', 11400, 'Card', 'PHM-3301', 'Hospital Administrator', today, 'Prescription & OTC medicine counter'],
        ['TXN-1004', 'expense', 'Lab Reagents & Supplies', 'Automated Hematology Analyzer Reagents', 8200, 'Bank Transfer', 'VCH-204', 'Hospital Administrator', today, 'Monthly pathology lab reagent restock'],
        ['TXN-1005', 'expense', 'Staff & Doctor Payout', 'Duty Medical Officer & Nursing Shift Allowance', 14500, 'Cash', 'PAY-118', 'Hospital Administrator', today, 'Evening & night shift duty payout'],
        ['TXN-1006', 'expense', 'Utilities & Maintenance', 'Generator Fuel & ICU Backup Maintenance', 4800, 'Cash', 'VCH-205', 'Rezaul Islam', today, '24/7 power backup servicing']
      ];
      for (const t of seedTxns) {
        await pool.query(
          `INSERT INTO transactions (id, type, category, title, amount, payment_method, reference_no, recorded_by, date, notes)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (id) DO NOTHING;`,
          t
        );
      }
    }

    // --- SEED HOSPITAL SETTINGS IF EMPTY ---
    await pool.query(
      `INSERT INTO hospital_settings (key, value)
       VALUES ('profile', $1)
       ON CONFLICT (key) DO NOTHING;`,
      [JSON.stringify({
        name: 'Abraham Healthcare & Diagnostic Center',
        tagline: 'Precision Care, Compassionate Healing',
        phone: '+880 1700-000000',
        emergencyPhone: '16000',
        address: 'House 24, Road 7, Dhanmondi, Dhaka-1209',
        email: 'admin@abrahamhealthcare.com'
      })]
    );
    await pool.query(
      `INSERT INTO hospital_settings (key, value)
       VALUES ('rules', $1)
       ON CONFLICT (key) DO NOTHING;`,
      [JSON.stringify({
        twoStepLogin: true,
        autoCloseInactiveIds: true,
        smsReminders: true,
        requireLeaveApprovalOver3Days: true
      })]
    );

    // --- SEED WARDS IF EMPTY ---
    const wardCheck = await pool.query('SELECT COUNT(*) FROM wards;');
    if (parseInt(wardCheck.rows[0].count, 10) === 0) {
      const seedWards = [
        ['W-01', 'General Ward 1 (Male)', '2nd Floor', 40, 32, 'Sr. Ayesha Begum'],
        ['W-02', 'General Ward 2 (Female)', '2nd Floor', 40, 29, 'Sr. Nasima Khatun'],
        ['W-03', 'Cabin Block (Deluxe & AC)', '4th Floor', 28, 24, 'Sr. Farzana Yasmin'],
        ['W-04', 'ICU (Intensive Care)', '3rd Floor', 14, 13, 'Dr. Kamrul Hasan'],
        ['W-05', 'CCU (Coronary Care)', '3rd Floor', 12, 10, 'Dr. Farhana Rahman'],
        ['W-06', 'NICU (Neonatal Care)', '3rd Floor', 10, 7, 'Dr. Nusrat Jahan'],
        ['W-07', 'Emergency Observation', 'Ground Floor', 16, 11, 'Dr. Rafiqul Islam']
      ];
      for (const w of seedWards) {
        await pool.query(
          `INSERT INTO wards (id, name, floor, total, occupied, incharge)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (id) DO NOTHING;`,
          w
        );
      }
    }

    // --- SEED SAMPLE PRESCRIPTIONS IF EMPTY ---
    const rxCheck = await pool.query('SELECT COUNT(*) FROM prescriptions;');
    if (parseInt(rxCheck.rows[0].count, 10) === 0) {
      await pool.query(
        `INSERT INTO prescriptions (id, patient_name, patient_id, patient_phone, patient_age, patient_sex, doctor_name, doctor_dept, complaints, vitals, diagnosis, allergies, investigations, meds, advice, follow_up, date)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
         ON CONFLICT (id) DO NOTHING;`,
        [
          'RX-0412',
          'Tanvir Rahman',
          'USR-PATIENT-01',
          '01711223344',
          '38',
          'Male',
          'Dr. Farhan Ahmed',
          'Cardiology',
          JSON.stringify(['Frequent urination, 2 weeks', 'Mild tingling in both feet', 'Fatigue']),
          JSON.stringify({ bp: '138/88 mmHg', pulse: '76 /min', temp: '98.4 °F', weight: '72 kg', spo2: '98 %' }),
          JSON.stringify(['Type 2 diabetes mellitus', 'Hypertension, stage 1']),
          'Penicillin',
          JSON.stringify(['HbA1c', 'Fasting and 2-hr ABF blood sugar', 'Serum creatinine', 'Lipid profile']),
          JSON.stringify([
            { medicine: 'Tab. Metformin 500 mg', frequency: '1 + 0 + 1', dose: 'After meal', days: '30 days' },
            { medicine: 'Tab. Amlodipine 5 mg', frequency: '0 + 0 + 1', dose: 'At night', days: '30 days' },
            { medicine: 'Tab. Atorvastatin 10 mg', frequency: '0 + 0 + 1', dose: 'After dinner', days: '30 days' },
            { medicine: 'Cap. Omeprazole 20 mg', frequency: '1 + 0 + 0', dose: '30 min before breakfast', days: '14 days' }
          ]),
          JSON.stringify([
            'Avoid sugar, sweets and sugary drinks. Take small, frequent meals.',
            'Walk for 30 minutes daily.',
            'Reduce salt in food.'
          ]),
          'After 2 weeks, with all test reports.',
          '13 Dec 2026'
        ]
      );
    }

    console.log('🚀 Neon PostgreSQL Database fully connected and operational.');
  } catch (err) {
    console.error('❌ Error initializing Neon PostgreSQL database:', err);
  }
}
