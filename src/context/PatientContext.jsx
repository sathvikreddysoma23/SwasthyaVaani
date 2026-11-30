import React, { createContext, useContext, useEffect, useState } from 'react';
import { MODULES } from '../data/swasthyaData';
import { createTranslator } from '../i18n/translations';

const STORAGE_KEY = 'swasthyavaani_patient_state_v1';
const AUTH_USERS_KEY = 'swasthyavaani_users_v1';
const AUTH_SESSION_KEY = 'swasthyavaani_session_v1';
const MAP_CONFIG_KEY = 'swasthyavaani_hospital_map_v1';

export const DEFAULT_PATIENT_STATE = {
  patientName: 'Ramesh Kumar',
  age: 54,
  token: 'OP-204',
  department: 'General Medicine',
  room: 'Room 204, 2nd Floor',
  doctor: 'Dr. Ananya Rao',
  queueAhead: 3,
  waitMinutes: 12,
  complaint: 'Persistent mild fever and dry cough for 3 days',
  duration: '3 days',
  history: 'Type 2 Diabetes (Metformin 500mg), Mild Hypertension; no known drug allergies',
};

export const ROLE_META = {
  patient: {
    id: 'patient',
    label: 'Patient',
    badge: 'Patient Portal',
    defaultRoute: '/dashboard/patient',
    allowedModules: ['navigation', 'brief', 'translator', 'prescription'],
  },
  doctor: {
    id: 'doctor',
    label: 'Doctor',
    badge: 'Doctor Workspace',
    defaultRoute: '/dashboard/doctor',
    allowedModules: ['brief', 'translator', 'prescription'],
  },
  management: {
    id: 'management',
    label: 'Hospital Management',
    badge: 'Hospital Management · Map Studio',
    defaultRoute: '/dashboard/management',
    allowedModules: ['navigation'],
  },
};

const DEFAULT_MAP_CONFIG = {
  hospitalName: 'Swasthya Multi-Specialty Hospital',
  customMapImage: null,
  customMapFileName: '',
  appliedBy: '',
  appliedAt: '',
  customRoutes: {},
};

const PatientContext = createContext(null);

export function PatientProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved).language || 'en-IN' : 'en-IN';
    } catch {
      return 'en-IN';
    }
  });

  const [patient, setPatient] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...DEFAULT_PATIENT_STATE, ...JSON.parse(saved).patient } : DEFAULT_PATIENT_STATE;
    } catch {
      return DEFAULT_PATIENT_STATE;
    }
  });

  const [registeredUsers, setRegisteredUsers] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_USERS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [hospitalMapConfig, setHospitalMapConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(MAP_CONFIG_KEY);
      return saved ? { ...DEFAULT_MAP_CONFIG, ...JSON.parse(saved) } : DEFAULT_MAP_CONFIG;
    } catch {
      return DEFAULT_MAP_CONFIG;
    }
  });

  const [authModal, setAuthModal] = useState({ open: false, mode: 'login', notice: '' });
  const [emergencyTrigger, setEmergencyTrigger] = useState(null);
  const [panelOpen, setPanelOpen] = useState(true);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language || 'en-IN';
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ language, patient }));
    } catch {
      // ignore storage quota errors
    }
  }, [language, patient]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(registeredUsers));
    } catch {
      // ignore
    }
  }, [registeredUsers]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(AUTH_SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(MAP_CONFIG_KEY, JSON.stringify(hospitalMapConfig));
    } catch {
      // ignore
    }
  }, [hospitalMapConfig]);

  const updatePatient = (patch) => {
    setPatient((prev) => ({ ...prev, ...patch }));
  };

  const resetToDefaultPatient = () => {
    setPatient(DEFAULT_PATIENT_STATE);
    setEmergencyTrigger(null);
  };

  const openAuthModal = (mode = 'login', notice = '') => {
    setAuthModal({ open: true, mode, notice });
  };

  const closeAuthModal = () => {
    setAuthModal((prev) => ({ ...prev, open: false, notice: '' }));
  };

  const signUpUser = ({ role, name, email, password, department, hospitalName, age }) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || '').trim();
    if (!cleanName || !cleanEmail || !password) {
      return { ok: false, error: 'Please fill in name, email, and password.' };
    }
    const existing = registeredUsers.find((u) => u.email === cleanEmail);
    if (existing) {
      return { ok: false, error: 'An account with this email already exists. Please log in.' };
    }
    const newUser = {
      id: `user-${Date.now()}`,
      role: ROLE_META[role] ? role : 'patient',
      name: cleanName,
      email: cleanEmail,
      password,
      department: department || (role === 'doctor' ? 'General Medicine' : ''),
      hospitalName: hospitalName || 'Swasthya Multi-Specialty Hospital',
      age: age ? Number(age) : 54,
    };
    const publicUser = { ...newUser };
    delete publicUser.password;

    setRegisteredUsers((prev) => [...prev, newUser]);
    setCurrentUser(publicUser);
    if (newUser.role === 'patient') {
      updatePatient({ patientName: newUser.name, age: newUser.age });
    } else if (newUser.role === 'doctor') {
      updatePatient({
        doctor: newUser.name.startsWith('Dr.') ? newUser.name : `Dr. ${newUser.name}`,
        department: newUser.department || patient.department,
      });
    } else if (newUser.role === 'management') {
      setHospitalMapConfig((prev) => ({ ...prev, hospitalName: newUser.hospitalName || prev.hospitalName }));
    }
    closeAuthModal();
    return { ok: true, user: publicUser, redirectTo: ROLE_META[newUser.role].defaultRoute };
  };

  const loginUser = ({ email, password, role }) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const match = registeredUsers.find(
      (u) => u.email === cleanEmail && u.password === password && (!role || u.role === role)
    );
    if (!match) {
      return {
        ok: false,
        error: 'Invalid credentials or account type. Check your email, password, and selected role, or sign up first.',
      };
    }
    const publicUser = { ...match };
    delete publicUser.password;
    setCurrentUser(publicUser);
    if (publicUser.role === 'patient') {
      updatePatient({ patientName: publicUser.name, age: publicUser.age || patient.age });
    } else if (publicUser.role === 'doctor') {
      updatePatient({
        doctor: publicUser.name.startsWith('Dr.') ? publicUser.name : `Dr. ${publicUser.name}`,
        department: publicUser.department || patient.department,
      });
    } else if (publicUser.role === 'management') {
      setHospitalMapConfig((prev) => ({ ...prev, hospitalName: publicUser.hospitalName || prev.hospitalName }));
    }
    closeAuthModal();
    return { ok: true, user: publicUser, redirectTo: ROLE_META[publicUser.role].defaultRoute };
  };

  const updateUserProfile = ({ name, department, hospitalName }) => {
    if (!currentUser) return { ok: false };
    const cleanName = String(name || '').trim() || currentUser.name;
    const cleanDept = department !== undefined ? String(department).trim() : currentUser.department;
    const cleanHospital = hospitalName !== undefined ? String(hospitalName).trim() : currentUser.hospitalName;

    const updatedUser = {
      ...currentUser,
      name: cleanName,
      department: cleanDept,
      hospitalName: cleanHospital,
    };

    setCurrentUser(updatedUser);
    setRegisteredUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? { ...u, name: cleanName, department: cleanDept, hospitalName: cleanHospital }
          : u
      )
    );

    if (currentUser.role === 'patient') {
      updatePatient({ patientName: cleanName });
    } else if (currentUser.role === 'doctor') {
      updatePatient({
        doctor: cleanName.startsWith('Dr.') ? cleanName : `Dr. ${cleanName}`,
        department: cleanDept || patient.department,
      });
    } else if (currentUser.role === 'management' && cleanHospital) {
      setHospitalMapConfig((prev) => ({ ...prev, hospitalName: cleanHospital }));
    }

    return { ok: true, user: updatedUser };
  };

  const logoutUser = () => {
    setCurrentUser(null);
    setPatient(DEFAULT_PATIENT_STATE);
    setEmergencyTrigger(null);
  };

  const activeRole = currentUser?.role || 'patient';

  const canAccessModule = (moduleId) => {
    const allowed = ROLE_META[activeRole]?.allowedModules || ROLE_META.patient.allowedModules;
    return allowed.includes(moduleId);
  };

  const getAllowedModules = () => MODULES.filter((m) => canAccessModule(m.id));

  const applyHospitalMap = (patch) => {
    setHospitalMapConfig((prev) => ({
      ...prev,
      ...patch,
      customRoutes: {
        ...(prev.customRoutes || {}),
        ...(patch.customRoutes || {}),
      },
      appliedBy: currentUser?.name || 'Hospital Management',
      appliedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));
  };

  const resetHospitalMap = () => {
    setHospitalMapConfig(DEFAULT_MAP_CONFIG);
  };

  const t = createTranslator(language);

  return (
    <PatientContext.Provider
      value={{
        language,
        setLanguage,
        t,
        patient,
        updatePatient,
        resetToDefaultPatient,
        emergencyTrigger,
        setEmergencyTrigger,
        panelOpen,
        setPanelOpen,
        currentUser,
        activeRole,
        authModal,
        openAuthModal,
        closeAuthModal,
        signUpUser,
        loginUser,
        updateUserProfile,
        logoutUser,
        canAccessModule,
        getAllowedModules,
        hospitalMapConfig,
        applyHospitalMap,
        resetHospitalMap,
      }}
    >
      {children}
    </PatientContext.Provider>
  );
}

export function usePatient() {
  const ctx = useContext(PatientContext);
  if (!ctx) throw new Error('usePatient must be used within PatientProvider');
  return ctx;
}
