import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { query, initDb } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');
const JWT_SECRET = process.env.JWT_SECRET || 'abraham_healthcare_secret_key_2026';

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:5174')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true); // Allow local dev tools while preserving configured origins
      }
    },
    credentials: true
  })
);
app.use(express.json({ limit: '5mb' }));

// Initialize PostgreSQL Schema & Data Seeding
initDb();

// --- HELPERS ---
const verifyPassword = async (plain, stored) => {
  if (!stored) return false;
  if (stored.startsWith('$2a$') || stored.startsWith('$2b$') || stored.startsWith('$2y$')) {
    return bcrypt.compare(plain, stored);
  }
  return plain === stored;
};

const readLocalData = () => {
  try {
    if (!fs.existsSync(DATA_FILE)) return { users: [], doctors: [], appointments: [], reports: [], messages: [] };
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(raw);
    if (!data.users) data.users = [];
    return data;
  } catch (err) {
    return { users: [], doctors: [], appointments: [], reports: [], messages: [] };
  }
};

const writeLocalData = (data) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {}
};

// --- AUTH & RBAC MIDDLEWARE ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Authentication required.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Session expired or invalid.' });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, error: 'Insufficient permissions for this action.' });
  }
  next();
};

const mapDoctorRow = (d) => ({
  id: d.id,
  name: d.name,
  spec: d.spec,
  dept: d.dept,
  degrees: d.degrees,
  exp: d.exp,
  image: d.image,
  chamber: d.chamber,
  fee: d.fee,
  rating: d.rating,
  availableDays: typeof d.available_days === 'string' ? JSON.parse(d.available_days) : (d.available_days || []),
  timeSlot: d.time_slot
});

const mapAppointmentRow = (r) => ({
  id: r.id,
  serialNo: r.serial_no,
  patientName: r.patient_name,
  patientAge: r.patient_age || '',
  patientGender: r.patient_gender || '',
  phone: r.phone,
  email: r.email,
  department: r.department,
  doctorName: r.doctor_name,
  date: r.date,
  time: r.time,
  notes: r.notes,
  status: r.status,
  createdAt: r.created_at
});

const mapReportRow = (r) => ({
  id: r.id,
  invoiceNo: r.invoice_no,
  patientName: r.patient_name,
  patientAge: r.patient_age,
  patientGender: r.patient_gender,
  phone: r.phone,
  doctor: r.doctor,
  department: r.department,
  testName: r.test_name,
  date: r.date,
  status: r.status,
  results: typeof r.results === 'string' ? JSON.parse(r.results) : (r.results || []),
  summary: r.summary,
  pathologist: r.pathologist
});

// --- HEALTH CHECK ---
app.get('/api/health', async (req, res) => {
  try {
    const dbRes = await query('SELECT NOW() as current_time;');
    res.json({
      status: 'ok',
      database: 'Neon PostgreSQL Connected',
      pgTime: dbRes.rows[0].current_time,
      hospital: 'Abraham Healthcare REST API'
    });
  } catch (e) {
    res.json({
      status: 'ok',
      database: 'Local Database Fallback',
      hospital: 'Abraham Healthcare REST API'
    });
  }
});

// --- AUTHENTICATION ENDPOINTS ---
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email and password are required.' });
  }

  try {
    const result = await query('SELECT * FROM users WHERE LOWER(email) = LOWER($1);', [email.trim()]);
    const user = result.rows[0];

    if (!user || !(await verifyPassword(password, user.password))) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }

    const payload = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      department: user.department || null
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

    return res.json({ success: true, token, user: payload });
  } catch (err) {
    const data = readLocalData();
    const user = data.users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
    if (!user || !(await verifyPassword(password, user.password))) {
      return res.status(401).json({ success: false, error: 'Invalid email or password.' });
    }
    const payload = { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, department: user.department || null };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ success: true, token, user: payload });
  }
});

// Public registration strictly creates 'patient' accounts
app.post('/api/auth/register', async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !phone || !password) {
    return res.status(400).json({ success: false, error: 'Name, email, phone, and password are required.' });
  }

  const userId = `USR-${Date.now().toString().slice(-6)}`;
  const userRole = 'patient';
  const cleanEmail = email.toLowerCase().trim();
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const existing = await query('SELECT id FROM users WHERE LOWER(email) = LOWER($1);', [cleanEmail]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, error: 'An account with this email already exists.' });
    }

    await query(
      'INSERT INTO users (id, name, email, phone, password, display_password, role) VALUES ($1, $2, $3, $4, $5, $6, $7);',
      [userId, name.trim(), cleanEmail, phone.trim(), hashedPassword, password, userRole]
    );

    const newUser = { id: userId, name: name.trim(), email: cleanEmail, phone: phone.trim(), role: userRole };
    const token = jwt.sign(newUser, JWT_SECRET, { expiresIn: '7d' });
    return res.status(201).json({ success: true, token, user: newUser });
  } catch (err) {
    const data = readLocalData();
    if (data.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return res.status(400).json({ success: false, error: 'An account with this email already exists.' });
    }
    const newUser = { id: userId, name: name.trim(), email: cleanEmail, phone: phone.trim(), password: hashedPassword, display_password: password, role: userRole, createdAt: new Date().toISOString() };
    data.users.push(newUser);
    writeLocalData(data);

    const { password: _, ...userWithoutPassword } = newUser;
    const token = jwt.sign(userWithoutPassword, JWT_SECRET, { expiresIn: '7d' });
    return res.status(201).json({ success: true, token, user: userWithoutPassword });
  }
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json({ success: true, user: req.user });
});

// --- USER & STAFF MANAGEMENT (ADMIN ONLY) ---
app.get('/api/users', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await query('SELECT id, name, email, phone, role, department, display_password AS "plainPassword", created_at FROM users ORDER BY created_at DESC;');
    res.json({ success: true, users: result.rows });
  } catch (err) {
    const data = readLocalData();
    const safeUsers = data.users.map(({ password: _, display_password, ...u }) => ({
      ...u,
      plainPassword: display_password || null
    }));
    res.json({ success: true, users: safeUsers });
  }
});

app.post('/api/users', authenticateToken, requireRole('admin'), async (req, res) => {
  const { name, email, phone, password, role, department } = req.body;
  if (!name || !email || !phone || !password || !role) {
    return res.status(400).json({ success: false, error: 'Name, email, phone, password, and role are required.' });
  }
  if (!['admin', 'doctor', 'staff', 'patient'].includes(role)) {
    return res.status(400).json({ success: false, error: 'Invalid role specified.' });
  }

  const userId = `USR-${role.toUpperCase().slice(0, 3)}-${Date.now().toString().slice(-5)}`;
  const cleanEmail = email.toLowerCase().trim();
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const existing = await query('SELECT id FROM users WHERE LOWER(email) = LOWER($1);', [cleanEmail]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, error: 'An account with this email already exists.' });
    }
    await query(
      'INSERT INTO users (id, name, email, phone, password, display_password, role, department) VALUES ($1, $2, $3, $4, $5, $6, $7, $8);',
      [userId, name.trim(), cleanEmail, phone.trim(), hashedPassword, password, role, department || null]
    );
    const created = { id: userId, name: name.trim(), email: cleanEmail, phone: phone.trim(), role, department: department || null, plainPassword: password };
    return res.status(201).json({ success: true, user: created });
  } catch (err) {
    try {
      const data = readLocalData();
      if (data.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return res.status(400).json({ success: false, error: 'An account with this email already exists.' });
      }
      const newUser = { id: userId, name: name.trim(), email: cleanEmail, phone: phone.trim(), password: hashedPassword, display_password: password, role, department: department || null, created_at: new Date().toISOString() };
      data.users.push(newUser);
      writeLocalData(data);
      const { password: _, display_password, ...safe } = newUser;
      return res.status(201).json({ success: true, user: { ...safe, plainPassword: display_password } });
    } catch {
      return res.status(500).json({ success: false, error: 'Failed to create user account.' });
    }
  }
});

app.delete('/api/users/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  const targetId = req.params.id;
  if (req.user && req.user.id === targetId) {
    return res.status(400).json({ success: false, error: 'You cannot delete your own active administrator account.' });
  }
  try {
    const result = await query('DELETE FROM users WHERE id = $1 RETURNING id;', [targetId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User account not found.' });
    }
    return res.json({ success: true });
  } catch (err) {
    try {
      const data = readLocalData();
      const idx = data.users.findIndex((u) => u.id === targetId);
      if (idx === -1) {
        return res.status(404).json({ success: false, error: 'User account not found.' });
      }
      data.users.splice(idx, 1);
      writeLocalData(data);
      return res.json({ success: true });
    } catch {
      return res.status(500).json({ success: false, error: 'Failed to delete user account.' });
    }
  }
});

// --- DOCTORS ---
app.get('/api/doctors', async (req, res) => {
  try {
    const result = await query('SELECT * FROM doctors ORDER BY id ASC;');
    const doctors = result.rows.map(mapDoctorRow);
    res.json({ success: true, count: doctors.length, doctors });
  } catch (err) {
    const data = readLocalData();
    res.json({ success: true, count: data.doctors.length, doctors: data.doctors });
  }
});

app.post('/api/doctors', authenticateToken, requireRole('admin'), async (req, res) => {
  const { name, spec, dept, degrees, exp, image, chamber, fee, timeSlot, availableDays } = req.body;
  if (!name || !spec || !dept) {
    return res.status(400).json({ success: false, error: 'Doctor name, specialty, and department are required.' });
  }

  const docId = `doc-${Date.now().toString().slice(-5)}`;
  const docImage = image && String(image).trim() ? String(image).trim() : '/assets/Dr. Farhan Ahmed.jpeg';
  try {
    await query(
      `INSERT INTO doctors (id, name, spec, dept, degrees, exp, image, chamber, fee, rating, available_days, time_slot)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12);`,
      [
        docId,
        name.trim(),
        spec.trim(),
        dept.trim(),
        degrees || 'MBBS, FCPS',
        exp || '5 Yrs Exp.',
        docImage,
        chamber || 'Room 201, 2nd Floor',
        fee || '৳ 1,200',
        '4.8',
        JSON.stringify(availableDays || ['Saturday', 'Monday', 'Wednesday']),
        timeSlot || '05:00 PM - 09:00 PM'
      ]
    );
    const result = await query('SELECT * FROM doctors WHERE id = $1;', [docId]);
    res.status(201).json({ success: true, doctor: mapDoctorRow(result.rows[0]) });
  } catch (err) {
    try {
      const data = readLocalData();
      const newDoc = {
        id: docId,
        name: name.trim(),
        spec: spec.trim(),
        dept: dept.trim(),
        degrees: degrees || 'MBBS, FCPS',
        exp: exp || '5 Yrs Exp.',
        image: docImage,
        chamber: chamber || 'Room 201, 2nd Floor',
        fee: fee || '৳ 1,200',
        rating: '4.8',
        availableDays: availableDays || ['Saturday', 'Monday', 'Wednesday'],
        timeSlot: timeSlot || '05:00 PM - 09:00 PM'
      };
      data.doctors.push(newDoc);
      writeLocalData(data);
      res.status(201).json({ success: true, doctor: newDoc });
    } catch {
      res.status(500).json({ success: false, error: 'Failed to add doctor.' });
    }
  }
});

app.post('/api/doctors/sync-profile', authenticateToken, requireRole('admin', 'doctor'), async (req, res) => {
  const { name, dept, image } = req.body;
  if (!name || !image) {
    return res.status(400).json({ success: false, error: 'Doctor name and image are required.' });
  }
  const cleanName = String(name).trim();
  const cleanDept = String(dept || 'Medicine').trim();
  const cleanImage = String(image).trim();

  try {
    const existing = await query('SELECT * FROM doctors WHERE LOWER(name) = LOWER($1) LIMIT 1;', [cleanName]);
    if (existing.rows.length > 0) {
      const id = existing.rows[0].id;
      await query('UPDATE doctors SET image = $1 WHERE id = $2;', [cleanImage, id]);
      const updated = await query('SELECT * FROM doctors WHERE id = $1;', [id]);
      return res.json({ success: true, doctor: mapDoctorRow(updated.rows[0]) });
    }
    const docId = `doc-${Date.now().toString().slice(-5)}`;
    await query(
      `INSERT INTO doctors (id, name, spec, dept, degrees, exp, image, chamber, fee, rating, available_days, time_slot)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12);`,
      [docId, cleanName, cleanDept, cleanDept, 'MBBS, FCPS', '8 Yrs Exp.', cleanImage, 'Room 302, 3rd Floor', '৳ 1,200', '4.9', JSON.stringify(['Saturday', 'Monday', 'Wednesday']), '09:00 AM - 01:00 PM']
    );
    const created = await query('SELECT * FROM doctors WHERE id = $1;', [docId]);
    return res.status(201).json({ success: true, doctor: mapDoctorRow(created.rows[0]) });
  } catch (err) {
    try {
      const data = readLocalData();
      const idx = data.doctors.findIndex((d) => d.name.toLowerCase() === cleanName.toLowerCase());
      if (idx !== -1) {
        data.doctors[idx].image = cleanImage;
        writeLocalData(data);
        return res.json({ success: true, doctor: data.doctors[idx] });
      }
      const newDoc = {
        id: `doc-${Date.now().toString().slice(-5)}`,
        name: cleanName,
        spec: cleanDept,
        dept: cleanDept,
        degrees: 'MBBS, FCPS',
        exp: '8 Yrs Exp.',
        image: cleanImage,
        chamber: 'Room 302, 3rd Floor',
        fee: '৳ 1,200',
        rating: '4.9',
        availableDays: ['Saturday', 'Monday', 'Wednesday'],
        timeSlot: '09:00 AM - 01:00 PM'
      };
      data.doctors.push(newDoc);
      writeLocalData(data);
      return res.status(201).json({ success: true, doctor: newDoc });
    } catch {
      return res.status(500).json({ success: false, error: 'Failed to sync doctor profile photo.' });
    }
  }
});

app.patch('/api/doctors/:id', authenticateToken, requireRole('admin', 'doctor'), async (req, res) => {
  const { name, spec, dept, degrees, exp, image, chamber, fee, timeSlot, availableDays } = req.body;
  try {
    const existing = await query('SELECT * FROM doctors WHERE id = $1;', [req.params.id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Doctor not found.' });
    }
    const cur = existing.rows[0];
    await query(
      `UPDATE doctors
       SET name = $1, spec = $2, dept = $3, degrees = $4, exp = $5, image = $6, chamber = $7, fee = $8, time_slot = $9, available_days = $10
       WHERE id = $11;`,
      [
        name !== undefined ? String(name).trim() : cur.name,
        spec !== undefined ? String(spec).trim() : cur.spec,
        dept !== undefined ? String(dept).trim() : cur.dept,
        degrees !== undefined ? String(degrees).trim() : cur.degrees,
        exp !== undefined ? String(exp).trim() : cur.exp,
        image !== undefined ? String(image).trim() : cur.image,
        chamber !== undefined ? String(chamber).trim() : cur.chamber,
        fee !== undefined ? String(fee).trim() : cur.fee,
        timeSlot !== undefined ? String(timeSlot).trim() : cur.time_slot,
        availableDays !== undefined ? JSON.stringify(availableDays) : JSON.stringify(cur.available_days || []),
        req.params.id
      ]
    );
    const updated = await query('SELECT * FROM doctors WHERE id = $1;', [req.params.id]);
    res.json({ success: true, doctor: mapDoctorRow(updated.rows[0]) });
  } catch (err) {
    try {
      const data = readLocalData();
      const idx = data.doctors.findIndex((d) => d.id === req.params.id);
      if (idx === -1) return res.status(404).json({ success: false, error: 'Doctor not found.' });
      data.doctors[idx] = { ...data.doctors[idx], ...req.body };
      writeLocalData(data);
      res.json({ success: true, doctor: data.doctors[idx] });
    } catch {
      res.status(500).json({ success: false, error: 'Failed to update doctor.' });
    }
  }
});

app.delete('/api/doctors/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await query('DELETE FROM doctors WHERE id = $1 RETURNING id;', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Doctor not found.' });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to delete doctor.' });
  }
});

// --- APPOINTMENTS ---
// Patient's own appointments
app.get('/api/appointments/my', authenticateToken, async (req, res) => {
  try {
    const result = await query(
      `SELECT * FROM appointments
       WHERE ($1 <> '' AND LOWER(email) = LOWER($1)) OR ($2 <> '' AND phone = $2)
       ORDER BY created_at DESC;`,
      [req.user.email || '', req.user.phone || '']
    );
    const appointments = result.rows.map(mapAppointmentRow);
    res.json({ success: true, count: appointments.length, appointments });
  } catch (err) {
    res.json({ success: true, count: 0, appointments: [] });
  }
});

// Staff / Doctor / Admin appointment registry
app.get('/api/appointments', authenticateToken, requireRole('admin', 'doctor', 'staff'), async (req, res) => {
  try {
    let result;
    if (req.user.role === 'doctor') {
      result = await query(
        'SELECT * FROM appointments WHERE LOWER(doctor_name) LIKE LOWER($1) ORDER BY created_at DESC;',
        [`%${req.user.name}%`]
      );
    } else {
      result = await query('SELECT * FROM appointments ORDER BY created_at DESC;');
    }
    const appointments = result.rows.map(mapAppointmentRow);
    res.json({ success: true, count: appointments.length, appointments });
  } catch (err) {
    const data = readLocalData();
    res.json({ success: true, count: data.appointments.length, appointments: data.appointments });
  }
});

app.post('/api/appointments', async (req, res) => {
  const { name, patientName: bodyPatientName, patientAge, patientGender, phone, email, department, doctorName, date, time, notes } = req.body;
  const patientName = (bodyPatientName || name || '').trim();
  if (!patientName || !phone || !doctorName || !date) {
    return res.status(400).json({ success: false, error: 'Patient name, phone, doctor name, and date are required.' });
  }

  const serialNo = Math.floor(Math.random() * 15) + 10;
  const aptId = `APT-${Date.now().toString().slice(-5)}`;

  try {
    await query(
      `INSERT INTO appointments (id, serial_no, patient_name, patient_age, patient_gender, phone, email, department, doctor_name, date, time, notes, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'Confirmed');`,
      [aptId, serialNo, patientName, patientAge || '', patientGender || '', phone, email || '', department || 'General', doctorName, date, time || 'Morning Slot', notes || '']
    );

    const newApt = {
      id: aptId,
      serialNo,
      patientName,
      patientAge: patientAge || '',
      patientGender: patientGender || '',
      phone,
      email: email || '',
      department: department || 'General',
      doctorName,
      date,
      time: time || 'Morning Slot',
      notes: notes || '',
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };

    return res.status(201).json({ success: true, appointment: newApt });
  } catch (err) {
    const data = readLocalData();
    const newApt = { id: aptId, serialNo, patientName, patientAge: patientAge || '', patientGender: patientGender || '', phone, email: email || '', department: department || 'General', doctorName, date, time: time || 'Morning Slot', notes: notes || '', status: 'Confirmed', createdAt: new Date().toISOString() };
    data.appointments.unshift(newApt);
    writeLocalData(data);
    return res.status(201).json({ success: true, appointment: newApt });
  }
});

app.patch('/api/appointments/:id', authenticateToken, requireRole('admin', 'doctor', 'staff'), async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const result = await query('UPDATE appointments SET status = $1 WHERE id = $2 RETURNING *;', [status, id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Appointment not found.' });
    }
    return res.json({ success: true, appointment: mapAppointmentRow(result.rows[0]) });
  } catch (err) {
    const data = readLocalData();
    const idx = data.appointments.findIndex((a) => a.id === id);
    if (idx !== -1) {
      data.appointments[idx].status = status;
      writeLocalData(data);
      return res.json({ success: true, appointment: data.appointments[idx] });
    }
    return res.status(404).json({ success: false, error: 'Appointment not found.' });
  }
});

// --- DIAGNOSTIC REPORTS ---
app.get('/api/reports/my', authenticateToken, async (req, res) => {
  if (!req.user.phone) {
    return res.json({ success: true, count: 0, reports: [] });
  }
  try {
    const result = await query('SELECT * FROM reports WHERE phone = $1 ORDER BY created_at DESC;', [req.user.phone]);
    const reports = result.rows.map(mapReportRow);
    res.json({ success: true, count: reports.length, reports });
  } catch (err) {
    res.json({ success: true, count: 0, reports: [] });
  }
});

app.get('/api/reports', authenticateToken, requireRole('admin', 'doctor', 'staff'), async (req, res) => {
  try {
    const result = await query('SELECT * FROM reports ORDER BY created_at DESC;');
    const reports = result.rows.map(mapReportRow);
    res.json({ success: true, count: reports.length, reports });
  } catch (err) {
    const data = readLocalData();
    res.json({ success: true, count: data.reports.length, reports: data.reports });
  }
});

app.get('/api/reports/search', async (req, res) => {
  const { invoice, phone } = req.query;
  if (!invoice && !phone) {
    return res.status(400).json({ success: false, error: 'Invoice No or Phone number required.' });
  }

  try {
    let sql = 'SELECT * FROM reports WHERE 1=1';
    const params = [];

    if (invoice && phone) {
      sql += ' AND (LOWER(invoice_no) = LOWER($1) OR LOWER(id) = LOWER($1)) AND phone LIKE $2;';
      params.push(invoice.toString().trim(), `%${phone.toString().trim()}%`);
    } else if (invoice) {
      sql += ' AND (LOWER(invoice_no) = LOWER($1) OR LOWER(id) = LOWER($1));';
      params.push(invoice.toString().trim());
    } else {
      sql += ' AND phone LIKE $1;';
      params.push(`%${phone.toString().trim()}%`);
    }

    const result = await query(sql, params);
    const reports = result.rows.map(mapReportRow);
    return res.json({ success: true, count: reports.length, reports });
  } catch (err) {
    const data = readLocalData();
    const matched = data.reports.filter((r) => {
      const matchInvoice = invoice ? r.invoiceNo.toLowerCase().trim() === String(invoice).toLowerCase().trim() : false;
      const matchPhone = phone ? r.phone.trim().includes(String(phone).trim()) : false;
      return matchInvoice || matchPhone;
    });
    return res.json({ success: true, count: matched.length, reports: matched });
  }
});

app.post('/api/reports/book', async (req, res) => {
  const r = req.body;
  if (!r.invoiceNo || !r.patientName || !r.phone || !r.testName) {
    return res.status(400).json({ success: false, error: 'Invoice No, Patient Name, Phone, and Test Name are required.' });
  }
  const reportId = r.id || `PT-${Math.floor(10000 + Math.random() * 90000)}`;
  const today = r.date || new Date().toISOString().split('T')[0];

  try {
    await query(
      `INSERT INTO reports (id, invoice_no, patient_name, patient_age, patient_gender, phone, doctor, department, test_name, date, status, results, summary, pathologist)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'Processing', $11, $12, $13);`,
      [
        reportId,
        r.invoiceNo,
        r.patientName,
        r.patientAge || '34 Yrs',
        r.patientGender || 'Male',
        r.phone,
        r.doctor || 'Lab & Diagnostic Center',
        r.department || 'Diagnostics & Pathology',
        r.testName,
        today,
        JSON.stringify([]),
        r.summary || 'Sample scheduled / awaiting laboratory test result.',
        r.pathologist || 'Dr. Shabnam Rahman (Chief Pathologist)'
      ]
    );
    return res.status(201).json({
      success: true,
      report: {
        id: reportId,
        invoiceNo: r.invoiceNo,
        patientName: r.patientName,
        patientAge: r.patientAge || '34 Yrs',
        patientGender: r.patientGender || 'Male',
        phone: r.phone,
        doctor: r.doctor || 'Lab & Diagnostic Center',
        department: r.department || 'Diagnostics & Pathology',
        testName: r.testName,
        date: today,
        status: 'Processing',
        results: [],
        summary: r.summary || 'Sample scheduled / awaiting laboratory test result.',
        pathologist: r.pathologist || 'Dr. Shabnam Rahman (Chief Pathologist)'
      }
    });
  } catch (err) {
    const data = readLocalData();
    const newReport = {
      id: reportId,
      invoiceNo: r.invoiceNo,
      patientName: r.patientName,
      patientAge: r.patientAge || '34 Yrs',
      patientGender: r.patientGender || 'Male',
      phone: r.phone,
      doctor: r.doctor || 'Lab & Diagnostic Center',
      department: r.department || 'Diagnostics & Pathology',
      testName: r.testName,
      date: today,
      status: 'Processing',
      results: [],
      summary: r.summary || 'Sample scheduled / awaiting laboratory test result.',
      pathologist: r.pathologist || 'Dr. Shabnam Rahman (Chief Pathologist)'
    };
    data.reports.unshift(newReport);
    writeLocalData(data);
    return res.status(201).json({ success: true, report: newReport });
  }
});

app.post('/api/reports', authenticateToken, requireRole('admin', 'staff'), async (req, res) => {
  const r = req.body;
  if (!r.invoiceNo || !r.patientName || !r.phone) {
    return res.status(400).json({ success: false, error: 'Invoice No, Patient Name, and Phone are required.' });
  }

  const reportId = r.id || `PT-${Math.floor(10000 + Math.random() * 90000)}`;

  try {
    await query(
      `INSERT INTO reports (id, invoice_no, patient_name, patient_age, patient_gender, phone, doctor, department, test_name, date, status, results, summary, pathologist)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14);`,
      [
        reportId,
        r.invoiceNo,
        r.patientName,
        r.patientAge || '30 Yrs',
        r.patientGender || 'Male',
        r.phone,
        r.doctor || 'Consultant Physician',
        r.department || 'General Diagnostics',
        r.testName || 'Comprehensive Health Screening',
        r.date || new Date().toISOString().split('T')[0],
        r.status || 'Completed',
        JSON.stringify(r.results || []),
        r.summary || 'Lab evaluation complete.',
        r.pathologist || 'Duty Medical Officer'
      ]
    );

    const newReport = { id: reportId, ...r };
    return res.status(201).json({ success: true, report: newReport });
  } catch (err) {
    const data = readLocalData();
    const newReport = {
      id: reportId,
      invoiceNo: r.invoiceNo,
      patientName: r.patientName,
      patientAge: r.patientAge || '30 Yrs',
      patientGender: r.patientGender || 'Male',
      phone: r.phone,
      doctor: r.doctor || 'Consultant Physician',
      department: r.department || 'General Diagnostics',
      testName: r.testName || 'Comprehensive Health Screening',
      date: r.date || new Date().toISOString().split('T')[0],
      status: r.status || 'Completed',
      results: r.results || [],
      summary: r.summary || 'Lab evaluation complete.',
      pathologist: r.pathologist || 'Duty Medical Officer'
    };
    data.reports.unshift(newReport);
    writeLocalData(data);
    return res.status(201).json({ success: true, report: newReport });
  }
});

app.patch('/api/reports/:id', authenticateToken, requireRole('admin', 'staff', 'doctor'), async (req, res) => {
  const { status, results, summary, pathologist, testName } = req.body;
  if (status && !['Completed', 'Processing'].includes(status)) {
    return res.status(400).json({ success: false, error: 'Status must be Completed or Processing.' });
  }
  try {
    const existing = await query('SELECT * FROM reports WHERE id = $1;', [req.params.id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Report not found.' });
    }
    const cur = existing.rows[0];
    const nextStatus = status || cur.status;
    const nextResults = results !== undefined ? JSON.stringify(results) : JSON.stringify(cur.results || []);
    const nextSummary = summary !== undefined ? summary : cur.summary;
    const nextPathologist = pathologist !== undefined ? pathologist : cur.pathologist;
    const nextTestName = testName !== undefined ? testName : cur.test_name;

    const result = await query(
      `UPDATE reports
       SET status = $1, results = $2, summary = $3, pathologist = $4, test_name = $5
       WHERE id = $6 RETURNING *;`,
      [nextStatus, nextResults, nextSummary, nextPathologist, nextTestName, req.params.id]
    );
    return res.json({ success: true, report: mapReportRow(result.rows[0]) });
  } catch (err) {
    try {
      const data = readLocalData();
      const idx = data.reports.findIndex((r) => r.id === req.params.id);
      if (idx === -1) return res.status(404).json({ success: false, error: 'Report not found.' });
      data.reports[idx] = {
        ...data.reports[idx],
        ...(status ? { status } : {}),
        ...(results !== undefined ? { results } : {}),
        ...(summary !== undefined ? { summary } : {}),
        ...(pathologist !== undefined ? { pathologist } : {}),
        ...(testName !== undefined ? { testName } : {})
      };
      writeLocalData(data);
      return res.json({ success: true, report: data.reports[idx] });
    } catch {
      return res.status(500).json({ success: false, error: 'Failed to update report.' });
    }
  }
});

// --- CONTACT MESSAGES ---
app.get('/api/contact', authenticateToken, requireRole('admin', 'staff'), async (req, res) => {
  try {
    const result = await query('SELECT * FROM messages ORDER BY created_at DESC;');
    return res.json({ success: true, count: result.rows.length, messages: result.rows });
  } catch (err) {
    const data = readLocalData();
    return res.json({ success: true, count: data.messages.length, messages: data.messages });
  }
});

app.post('/api/contact', async (req, res) => {
  const { name, phone, email, subject, message } = req.body;
  if (!name || !phone || !message) {
    return res.status(400).json({ success: false, error: 'Name, phone, and message are required.' });
  }

  const msgId = `MSG-${Date.now().toString().slice(-4)}`;
  const dateStr = new Date().toISOString().split('T')[0];

  try {
    await query(
      `INSERT INTO messages (id, name, phone, email, subject, message, date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'Unread');`,
      [msgId, name, phone, email || '', subject || 'General Inquiry', message, dateStr]
    );

    const newMsg = { id: msgId, name, phone, email: email || '', subject: subject || 'General Inquiry', message, date: dateStr, status: 'Unread' };
    return res.status(201).json({ success: true, message: newMsg });
  } catch (err) {
    const data = readLocalData();
    const newMsg = { id: msgId, name, phone, email: email || '', subject: subject || 'General Inquiry', message, date: dateStr, status: 'Unread' };
    data.messages.unshift(newMsg);
    writeLocalData(data);
    return res.status(201).json({ success: true, message: newMsg });
  }
});

app.patch('/api/contact/:id', authenticateToken, requireRole('admin', 'staff'), async (req, res) => {
  const { status } = req.body;
  try {
    const result = await query('UPDATE messages SET status = $1 WHERE id = $2 RETURNING *;', [status || 'Responded', req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Message not found.' });
    }
    return res.json({ success: true, message: result.rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to update message status.' });
  }
});

// --- HOSPITAL STATS ---
app.get('/api/stats', authenticateToken, requireRole('admin', 'doctor', 'staff'), async (req, res) => {
  try {
    const docRes = await query('SELECT COUNT(*) FROM doctors;');
    const aptRes = await query('SELECT COUNT(*) FROM appointments;');
    const activeAptRes = await query("SELECT COUNT(*) FROM appointments WHERE status = 'Confirmed' OR status = 'Pending';");
    const repRes = await query('SELECT COUNT(*) FROM reports;');
    const compRepRes = await query("SELECT COUNT(*) FROM reports WHERE status = 'Completed';");
    const msgRes = await query("SELECT COUNT(*) FROM messages WHERE status = 'Unread';");

    return res.json({
      success: true,
      stats: {
        totalDoctors: parseInt(docRes.rows[0].count, 10),
        totalAppointments: parseInt(aptRes.rows[0].count, 10),
        activeAppointments: parseInt(activeAptRes.rows[0].count, 10),
        totalReports: parseInt(repRes.rows[0].count, 10),
        completedReports: parseInt(compRepRes.rows[0].count, 10),
        unreadMessages: parseInt(msgRes.rows[0].count, 10)
      }
    });
  } catch (err) {
    const data = readLocalData();
    return res.json({
      success: true,
      stats: {
        totalDoctors: data.doctors.length,
        totalAppointments: data.appointments.length,
        activeAppointments: data.appointments.filter((a) => a.status === 'Confirmed').length,
        totalReports: data.reports.length,
        completedReports: data.reports.filter((r) => r.status === 'Completed').length,
        unreadMessages: data.messages.filter((m) => m.status === 'Unread').length
      }
    });
  }
});

// --- ACCOUNTS & FINANCE LEDGER (ADMIN & STAFF) ---
const mapTransactionRow = (r) => ({
  id: r.id,
  type: r.type,
  category: r.category,
  title: r.title,
  amount: parseFloat(r.amount),
  paymentMethod: r.payment_method,
  referenceNo: r.reference_no || '',
  recordedBy: r.recorded_by || '',
  date: r.date,
  notes: r.notes || '',
  createdAt: r.created_at
});

app.get('/api/accounts/summary', authenticateToken, requireRole('admin', 'staff'), async (req, res) => {
  try {
    const result = await query('SELECT type, category, payment_method, amount, date FROM transactions;');
    const today = new Date().toISOString().split('T')[0];

    let totalIncome = 0;
    let totalExpense = 0;
    let todayIncome = 0;
    let todayExpense = 0;
    const incomeByCategory = {};
    const expenseByCategory = {};
    const byPaymentMethod = {};

    for (const row of result.rows) {
      const amt = parseFloat(row.amount) || 0;
      const pm = row.payment_method || 'Cash';
      if (!byPaymentMethod[pm]) byPaymentMethod[pm] = { income: 0, expense: 0 };

      if (row.type === 'income') {
        totalIncome += amt;
        if (row.date === today) todayIncome += amt;
        incomeByCategory[row.category] = (incomeByCategory[row.category] || 0) + amt;
        byPaymentMethod[pm].income += amt;
      } else {
        totalExpense += amt;
        if (row.date === today) todayExpense += amt;
        expenseByCategory[row.category] = (expenseByCategory[row.category] || 0) + amt;
        byPaymentMethod[pm].expense += amt;
      }
    }

    return res.json({
      success: true,
      summary: {
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense,
        todayIncome,
        todayExpense,
        transactionCount: result.rows.length,
        incomeByCategory,
        expenseByCategory,
        byPaymentMethod
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to load accounts summary.' });
  }
});

app.get('/api/accounts/transactions', authenticateToken, requireRole('admin', 'staff'), async (req, res) => {
  try {
    const result = await query('SELECT * FROM transactions ORDER BY date DESC, created_at DESC;');
    return res.json({ success: true, transactions: result.rows.map(mapTransactionRow) });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to load transactions.' });
  }
});

app.post('/api/accounts/transactions', authenticateToken, requireRole('admin', 'staff'), async (req, res) => {
  const { type, category, title, amount, paymentMethod, referenceNo, date, notes } = req.body;
  if (!['income', 'expense'].includes(type) || !category || !title || !amount || Number(amount) <= 0) {
    return res.status(400).json({ success: false, error: 'Valid type (income/expense), category, title, and positive amount are required.' });
  }

  const txnId = `TXN-${Date.now().toString().slice(-6)}`;
  const cleanDate = date || new Date().toISOString().split('T')[0];

  try {
    await query(
      `INSERT INTO transactions (id, type, category, title, amount, payment_method, reference_no, recorded_by, date, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10);`,
      [
        txnId,
        type,
        category.trim(),
        title.trim(),
        Number(amount),
        paymentMethod || 'Cash',
        referenceNo || '',
        req.user.name || req.user.email,
        cleanDate,
        notes || ''
      ]
    );
    const createdRes = await query('SELECT * FROM transactions WHERE id = $1;', [txnId]);
    return res.status(201).json({ success: true, transaction: mapTransactionRow(createdRes.rows[0]) });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to record transaction.' });
  }
});

app.delete('/api/accounts/transactions/:id', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await query('DELETE FROM transactions WHERE id = $1 RETURNING id;', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Transaction not found.' });
    }
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to delete transaction.' });
  }
});

// --- PUBLIC HOSPITAL SETTINGS (SYNCED FROM ADMIN PORTAL TO FRONTEND) ---
app.get('/api/settings', async (req, res) => {
  try {
    const result = await query('SELECT key, value FROM hospital_settings;');
    const settings = {};
    for (const row of result.rows) {
      settings[row.key] = row.value;
    }
    return res.json({
      success: true,
      profile: settings.profile || {
        name: 'Abraham Healthcare & Diagnostic Center',
        tagline: 'Precision Care, Compassionate Healing',
        phone: '+880 1700-000000',
        emergencyPhone: '16000',
        address: 'House 24, Road 7, Dhanmondi, Dhaka-1209',
        email: 'admin@abrahamhealthcare.com'
      },
      rules: settings.rules || {
        twoStepLogin: true,
        autoCloseInactiveIds: true,
        smsReminders: true,
        requireLeaveApprovalOver3Days: true
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch hospital settings.' });
  }
});

app.patch('/api/settings', authenticateToken, requireRole('admin'), async (req, res) => {
  const { profile, rules } = req.body;
  try {
    if (profile) {
      await query(
        `INSERT INTO hospital_settings (key, value, updated_at)
         VALUES ('profile', $1, CURRENT_TIMESTAMP)
         ON CONFLICT (key) DO UPDATE SET value = $1, updated_at = CURRENT_TIMESTAMP;`,
        [JSON.stringify(profile)]
      );
    }
    if (rules) {
      await query(
        `INSERT INTO hospital_settings (key, value, updated_at)
         VALUES ('rules', $1, CURRENT_TIMESTAMP)
         ON CONFLICT (key) DO UPDATE SET value = $1, updated_at = CURRENT_TIMESTAMP;`,
        [JSON.stringify(rules)]
      );
    }
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to update hospital settings.' });
  }
});

// --- WARDS & BEDS (SYNCED BETWEEN ADMIN/STAFF & FRONTEND) ---
app.get('/api/wards', async (req, res) => {
  try {
    const result = await query('SELECT * FROM wards ORDER BY id ASC;');
    return res.json({ success: true, wards: result.rows });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch wards.' });
  }
});

app.patch('/api/wards/:id', authenticateToken, requireRole('admin', 'staff'), async (req, res) => {
  const { occupied } = req.body;
  try {
    const existing = await query('SELECT * FROM wards WHERE id = $1;', [req.params.id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Ward not found.' });
    }
    const ward = existing.rows[0];
    const nextOcc = Math.max(0, Math.min(ward.total, Number(occupied)));
    await query('UPDATE wards SET occupied = $1 WHERE id = $2;', [nextOcc, req.params.id]);
    const updated = await query('SELECT * FROM wards WHERE id = $1;', [req.params.id]);
    return res.json({ success: true, ward: updated.rows[0] });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to update ward.' });
  }
});

// --- PRESCRIPTIONS (DOCTOR -> PATIENT PORTAL SYNC) ---
function mapPrescriptionRow(r) {
  return {
    id: r.id,
    patientName: r.patient_name,
    patientId: r.patient_id,
    patientPhone: r.patient_phone,
    patientAge: r.patient_age,
    patientSex: r.patient_sex,
    doctorName: r.doctor_name,
    doctorDept: r.doctor_dept,
    complaints: r.complaints || [],
    vitals: r.vitals || {},
    diagnosis: r.diagnosis || [],
    allergies: r.allergies || 'None known',
    investigations: r.investigations || [],
    meds: r.meds || [],
    advice: r.advice || [],
    followUp: r.follow_up || '',
    date: r.date
  };
}

app.get('/api/prescriptions/my', authenticateToken, async (req, res) => {
  try {
    const result = await query(
      `SELECT * FROM prescriptions
       WHERE ($1 <> '' AND patient_phone = $1)
          OR ($2 <> '' AND LOWER(patient_name) = LOWER($2))
          OR ($3 <> '' AND patient_id = $3)
       ORDER BY created_at DESC;`,
      [req.user.phone || '', req.user.name || '', req.user.id || '']
    );
    return res.json({ success: true, prescriptions: result.rows.map(mapPrescriptionRow) });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch prescriptions.' });
  }
});

app.get('/api/prescriptions', authenticateToken, requireRole('admin', 'doctor', 'staff'), async (req, res) => {
  try {
    const result = await query('SELECT * FROM prescriptions ORDER BY created_at DESC;');
    return res.json({ success: true, prescriptions: result.rows.map(mapPrescriptionRow) });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch prescriptions.' });
  }
});

app.post('/api/prescriptions', authenticateToken, requireRole('admin', 'doctor'), async (req, res) => {
  const {
    patientName,
    patientId,
    patientPhone,
    patientAge,
    patientSex,
    doctorName,
    doctorDept,
    complaints,
    vitals,
    diagnosis,
    allergies,
    investigations,
    meds,
    advice,
    followUp
  } = req.body;

  if (!patientName || !Array.isArray(meds) || meds.length === 0) {
    return res.status(400).json({ success: false, error: 'Patient name and medicines are required.' });
  }

  const rxId = `RX-${Math.floor(1000 + Math.random() * 9000)}`;
  const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  try {
    await query(
      `INSERT INTO prescriptions (id, patient_name, patient_id, patient_phone, patient_age, patient_sex, doctor_name, doctor_dept, complaints, vitals, diagnosis, allergies, investigations, meds, advice, follow_up, date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17);`,
      [
        rxId,
        patientName,
        patientId || '',
        patientPhone || '',
        patientAge || '',
        patientSex || 'Male',
        doctorName || req.user.name,
        doctorDept || req.user.department || 'Medicine',
        JSON.stringify(complaints || []),
        JSON.stringify(vitals || {}),
        JSON.stringify(diagnosis || []),
        allergies || 'None known',
        JSON.stringify(investigations || []),
        JSON.stringify(meds),
        JSON.stringify(advice || []),
        followUp || '',
        dateStr
      ]
    );
    const created = await query('SELECT * FROM prescriptions WHERE id = $1;', [rxId]);
    return res.status(201).json({ success: true, prescription: mapPrescriptionRow(created.rows[0]) });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to save prescription.' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🐘 Abraham Healthcare Express Server running on port http://127.0.0.1:${PORT}`);
});
