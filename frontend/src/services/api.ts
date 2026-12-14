export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'patient' | 'doctor' | 'staff' | 'admin';
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: User;
  error?: string;
}

export interface Doctor {
  id: string;
  name: string;
  spec: string;
  dept: string;
  degrees: string;
  exp: string;
  image: string;
  chamber: string;
  fee: string;
  rating: string;
  availableDays?: string[];
  timeSlot?: string;
}

export interface Appointment {
  id: string;
  serialNo: number;
  patientName: string;
  patientAge?: string;
  patientGender?: string;
  phone: string;
  email: string;
  department: string;
  doctorName: string;
  date: string;
  time: string;
  notes: string;
  status: 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export interface ReportItem {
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

export interface HospitalProfile {
  name: string;
  tagline: string;
  phone: string;
  emergencyPhone: string;
  address: string;
  email: string;
}

export interface WardItem {
  id: string;
  name: string;
  floor: string;
  total: number;
  occupied: number;
  incharge: string;
}

export interface PrescriptionItem {
  id: string;
  patientName: string;
  patientId?: string;
  patientPhone?: string;
  patientAge?: string;
  patientSex?: string;
  doctorName: string;
  doctorDept?: string;
  complaints: string[];
  vitals: { bp?: string; pulse?: string; temp?: string; weight?: string; spo2?: string };
  diagnosis: string[];
  allergies?: string;
  investigations: string[];
  meds: { medicine: string; frequency: string; dose?: string; days?: string }[];
  advice: string[];
  followUp?: string;
  date: string;
}

const API_BASE = (import.meta as any).env?.VITE_API_URL || '/api';
const DEMO_PATIENTS_KEY = 'abraham_demo_patients_v1';

const DEFAULT_DEMO_PATIENT: User & { password: string } = {
  id: 'USR-PATIENT-01',
  name: 'Tanvir Rahman',
  email: 'patient@abraham.com',
  phone: '01711223344',
  role: 'patient',
  password: 'patient123'
};

async function safeJson(res: Response): Promise<any | null> {
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('application/json')) return null;
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function getDemoPatients(): (User & { password: string })[] {
  try {
    const raw = localStorage.getItem(DEMO_PATIENTS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return [DEFAULT_DEMO_PATIENT, ...(Array.isArray(list) ? list : [])];
  } catch {
    return [DEFAULT_DEMO_PATIENT];
  }
}

export const apiService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await safeJson(res);
      if (data) return data;
    } catch {
      // Fall through to demo auth when backend is offline
    }

    const match = getDemoPatients().find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (match) {
      const { password: _, ...safeUser } = match;
      return { success: true, token: `demo-patient-${safeUser.id}`, user: safeUser };
    }
    return { success: false, error: 'Backend API offline. Use Demo Patient login or register in demo mode.' };
  },

  async register(name: string, email: string, phone: string, password: string): Promise<AuthResponse> {
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password })
      });
      const data = await safeJson(res);
      if (data) return data;
    } catch {
      // Fall through to local demo registration when backend is offline
    }

    const existing = getDemoPatients().find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (existing) {
      return { success: false, error: 'An account with this email already exists.' };
    }
    const newPatient: User & { password: string } = {
      id: `PT-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      role: 'patient',
      password
    };
    try {
      const raw = localStorage.getItem(DEMO_PATIENTS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      localStorage.setItem(DEMO_PATIENTS_KEY, JSON.stringify([...(Array.isArray(list) ? list : []), newPatient]));
    } catch {
      // ignore storage quota errors
    }
    const { password: _, ...safeUser } = newPatient;
    return { success: true, token: `demo-patient-${safeUser.id}`, user: safeUser };
  },

  async getMe(token: string): Promise<AuthResponse> {
    if (token.startsWith('demo-patient-')) {
      const id = token.replace('demo-patient-', '');
      const found = getDemoPatients().find((u) => u.id === id);
      if (found) {
        const { password: _, ...safeUser } = found;
        return { success: true, user: safeUser };
      }
    }
    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await safeJson(res);
      if (data) return data;
      return { success: false, error: 'Invalid session.' };
    } catch {
      return { success: false, error: 'Invalid session.' };
    }
  },

  async getDoctors(): Promise<Doctor[]> {
    try {
      const res = await fetch(`${API_BASE}/doctors`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        return data.doctors;
      }
    } catch (e) {
      console.warn('Backend API offline, using local doctor data', e);
    }
    return [];
  },

  async createAppointment(appointment: Omit<Appointment, 'id' | 'serialNo' | 'status' | 'createdAt'>): Promise<Appointment> {
    try {
      const res = await fetch(`${API_BASE}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointment)
      });
      if (res.ok) {
        const data = await res.json();
        return data.appointment;
      }
    } catch (e) {
      console.warn('Backend API error, fallback local appointment creation', e);
    }

    const serialNo = Math.floor(Math.random() * 15) + 10;
    return {
      ...appointment,
      id: `APT-${Date.now().toString().slice(-5)}`,
      serialNo,
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };
  },

  async getMyAppointments(token: string): Promise<Appointment[]> {
    try {
      const res = await fetch(`${API_BASE}/appointments/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        return data.appointments || [];
      }
    } catch (e) {
      console.warn('Could not fetch patient appointments', e);
    }
    return [];
  },

  async getMyReports(token: string): Promise<ReportItem[]> {
    try {
      const res = await fetch(`${API_BASE}/reports/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        return data.reports || [];
      }
    } catch (e) {
      console.warn('Could not fetch patient reports', e);
    }
    return [];
  },

  async searchReports(invoice: string, phone: string): Promise<ReportItem[]> {
    try {
      const query = new URLSearchParams();
      if (invoice) query.append('invoice', invoice);
      if (phone) query.append('phone', phone);

      const res = await fetch(`${API_BASE}/reports/search?${query.toString()}`);
      if (res.ok) {
        const data = await res.json();
        return data.reports;
      }
    } catch (e) {
      console.warn('Backend API error', e);
    }
    return [];
  },

  async bookLabReport(payload: {
    invoiceNo: string;
    patientName: string;
    patientAge?: string;
    patientGender?: string;
    phone: string;
    testName: string;
    date?: string;
    summary?: string;
  }): Promise<ReportItem | null> {
    try {
      const res = await fetch(`${API_BASE}/reports/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        return data.report || null;
      }
    } catch (e) {
      console.warn('Could not sync booked lab report to backend', e);
    }
    return null;
  },

  async submitContact(msg: { name: string; phone: string; email?: string; subject?: string; message: string }): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(msg)
      });
      return res.ok;
    } catch (e) {
      console.warn('Backend API offline', e);
      return true;
    }
  },

  async getSettings(): Promise<HospitalProfile | null> {
    try {
      const res = await fetch(`${API_BASE}/settings`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        return data.profile || null;
      }
    } catch (e) {
      console.warn('Could not fetch hospital settings', e);
    }
    return null;
  },

  async getWards(): Promise<WardItem[]> {
    try {
      const res = await fetch(`${API_BASE}/wards`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        return data.wards || [];
      }
    } catch (e) {
      console.warn('Could not fetch wards', e);
    }
    return [];
  },

  async getMyPrescriptions(token: string): Promise<PrescriptionItem[]> {
    try {
      const res = await fetch(`${API_BASE}/prescriptions/my`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store'
      });
      if (res.ok) {
        const data = await res.json();
        return data.prescriptions || [];
      }
    } catch (e) {
      console.warn('Could not fetch prescriptions', e);
    }
    return [];
  }
};
