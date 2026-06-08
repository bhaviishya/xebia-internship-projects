import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  addDoc
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isDemoMode } from './firebase';

// Helper to format Date to YYYY-MM-DD
export const getTodayDateString = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};

// Seed Data for Demo Mode
const SEED_USERS = [
  {
    uid: 'demo_admin',
    name: 'Sarah Jenkins',
    email: 'admin@epms.com',
    role: 'admin',
    department: 'Operations',
    designation: 'VP of Operations',
    joining_date: '2023-01-15',
    contact: '+1 (555) 019-2834',
    manager_id: null,
    profile_pic_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
  },
  {
    uid: 'demo_manager1',
    name: 'Marcus Chen',
    email: 'marcus@epms.com',
    role: 'manager',
    department: 'Engineering',
    designation: 'Engineering Manager',
    joining_date: '2023-06-10',
    contact: '+1 (555) 014-9988',
    manager_id: 'demo_admin',
    profile_pic_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  },
  {
    uid: 'demo_manager2',
    name: 'Elena Rostova',
    email: 'elena@epms.com',
    role: 'manager',
    department: 'Marketing',
    designation: 'Marketing Director',
    joining_date: '2024-02-01',
    contact: '+1 (555) 017-3344',
    manager_id: 'demo_admin',
    profile_pic_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
  },
  {
    uid: 'demo_emp1',
    name: 'David Miller',
    email: 'david@epms.com',
    role: 'employee',
    department: 'Engineering',
    designation: 'Senior Frontend Developer',
    joining_date: '2024-03-15',
    contact: '+1 (555) 012-4455',
    manager_id: 'demo_manager1',
    profile_pic_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
  },
  {
    uid: 'demo_emp2',
    name: 'Alex Thompson',
    email: 'alex@epms.com',
    role: 'employee',
    department: 'Engineering',
    designation: 'Backend Developer',
    joining_date: '2024-08-20',
    contact: '+1 (555) 018-7711',
    manager_id: 'demo_manager1',
    profile_pic_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80'
  },
  {
    uid: 'demo_emp3',
    name: 'Priya Nair',
    email: 'priya@epms.com',
    role: 'employee',
    department: 'Marketing',
    designation: 'SEO Specialist',
    joining_date: '2025-01-10',
    contact: '+1 (555) 013-6622',
    manager_id: 'demo_manager2',
    profile_pic_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80'
  }
];

const SEED_PROJECTS = [
  {
    id: 'proj_1',
    name: 'Synergy Cloud Platform',
    desc: 'Migration of local core microservices into cloud-native AWS deployments and real-time synchronizations.',
    start_date: '2026-01-01',
    end_date: '2026-08-31',
    status: 'in_progress',
    priority: 'critical',
    manager_id: 'demo_manager1',
    members: ['demo_emp1', 'demo_emp2']
  },
  {
    id: 'proj_2',
    name: 'Marketing Expansion 2026',
    desc: 'Q2 organic growth campaign focusing on tech-lead captures, SEO optimization, and global webinars.',
    start_date: '2026-03-15',
    end_date: '2026-06-30',
    status: 'in_progress',
    priority: 'high',
    manager_id: 'demo_manager2',
    members: ['demo_emp3']
  },
  {
    id: 'proj_3',
    name: 'Design System Audit',
    desc: 'Align components across dashboards with tailwind v4, establishing UI design standard and component files.',
    start_date: '2026-05-10',
    end_date: '2026-07-15',
    status: 'not_started',
    priority: 'medium',
    manager_id: 'demo_manager1',
    members: ['demo_emp1']
  }
];

const SEED_ATTENDANCE = [
  // Elena (Manager 2)
  { id: 'demo_manager2_2026-06-05', employee_id: 'demo_manager2', date: '2026-06-05', check_in: '2026-06-05T09:02:11Z', check_out: '2026-06-05T18:05:43Z', status: 'present' },
  { id: 'demo_manager2_2026-06-08', employee_id: 'demo_manager2', date: '2026-06-08', check_in: '2026-06-08T08:58:32Z', check_out: null, status: 'incomplete' },

  // David (Employee 1)
  { id: 'demo_emp1_2026-06-04', employee_id: 'demo_emp1', date: '2026-06-04', check_in: '2026-06-04T09:05:00Z', check_out: '2026-06-04T17:59:00Z', status: 'present' },
  { id: 'demo_emp1_2026-06-05', employee_id: 'demo_emp1', date: '2026-06-05', check_in: '2026-06-05T09:12:00Z', check_out: '2026-06-05T18:15:00Z', status: 'present' },
  { id: 'demo_emp1_2026-06-06', employee_id: 'demo_emp1', date: '2026-06-06', check_in: null, check_out: null, status: 'absent' }, // Saturday absent / custom log
  { id: 'demo_emp1_2026-06-08', employee_id: 'demo_emp1', date: '2026-06-08', check_in: '2026-06-08T09:01:23Z', check_out: null, status: 'incomplete' },

  // Alex (Employee 2)
  { id: 'demo_emp2_2026-06-05', employee_id: 'demo_emp2', date: '2026-06-05', check_in: '2026-06-05T08:45:00Z', check_out: '2026-06-05T17:30:00Z', status: 'present' },
  { id: 'demo_emp2_2026-06-08', employee_id: 'demo_emp2', date: '2026-06-08', check_in: '2026-06-08T08:48:12Z', check_out: null, status: 'incomplete' },

  // Priya (Employee 3)
  { id: 'demo_emp3_2026-06-05', employee_id: 'demo_emp3', date: '2026-06-05', check_in: '2026-06-05T09:30:00Z', check_out: '2026-06-05T18:00:00Z', status: 'present' }
];

const SEED_REVIEWS = [
  {
    id: 'rev_1',
    employee_id: 'demo_emp1',
    manager_id: 'demo_manager1',
    period: 'Q4 2025',
    technical_skills: 4.5,
    communication: 4,
    teamwork: 4.5,
    problem_solving: 5,
    leadership: 3.5,
    overall_rating: 4.3,
    comments: 'David demonstrates exceptional technical skills, particularly in frontend components structure. Keep up the high level of code execution.',
    created_at: '2025-12-15T10:00:00Z'
  },
  {
    id: 'rev_2',
    employee_id: 'demo_emp1',
    manager_id: 'demo_manager1',
    period: 'Q1 2026',
    technical_skills: 5,
    communication: 4,
    teamwork: 5,
    problem_solving: 5,
    leadership: 4,
    overall_rating: 4.6,
    comments: 'Excellent growth in teamwork and leadership during our Cloud Migration kickoffs. Consistently drafts great design system models.',
    created_at: '2026-03-20T11:30:00Z'
  },
  {
    id: 'rev_3',
    employee_id: 'demo_emp2',
    manager_id: 'demo_manager1',
    period: 'Q1 2026',
    technical_skills: 4,
    communication: 3,
    teamwork: 4,
    problem_solving: 4,
    leadership: 3,
    overall_rating: 3.6,
    comments: 'Alex is a strong backend developer. Communication during standups can be further improved to keep team updates in sync.',
    created_at: '2026-03-21T09:15:00Z'
  }
];

// Helper to initialize local storage mock data
const initLocalStorage = () => {
  if (!localStorage.getItem('epms_users')) {
    localStorage.setItem('epms_users', JSON.stringify(SEED_USERS));
  }
  if (!localStorage.getItem('epms_projects')) {
    localStorage.setItem('epms_projects', JSON.stringify(SEED_PROJECTS));
  }
  if (!localStorage.getItem('epms_attendance')) {
    localStorage.setItem('epms_attendance', JSON.stringify(SEED_ATTENDANCE));
  }
  if (!localStorage.getItem('epms_reviews')) {
    localStorage.setItem('epms_reviews', JSON.stringify(SEED_REVIEWS));
  }
};

if (isDemoMode) {
  initLocalStorage();
}

// ==================== DATABASE SERVICE ====================

// 1. Users CRUD
export const getUserProfile = async (uid) => {
  if (isDemoMode) {
    const users = JSON.parse(localStorage.getItem('epms_users') || '[]');
    return users.find(u => u.uid === uid) || null;
  }
  const docSnap = await getDoc(doc(db, 'users', uid));
  return docSnap.exists() ? docSnap.data() : null;
};

export const getAllUsers = async () => {
  if (isDemoMode) {
    return JSON.parse(localStorage.getItem('epms_users') || '[]');
  }
  const querySnapshot = await getDocs(collection(db, 'users'));
  return querySnapshot.docs.map(doc => doc.data());
};

export const saveUserProfile = async (uid, data) => {
  if (isDemoMode) {
    const users = JSON.parse(localStorage.getItem('epms_users') || '[]');
    const index = users.findIndex(u => u.uid === uid);
    const updatedUser = index !== -1 ? { ...users[index], ...data } : { uid, ...data };
    
    if (index !== -1) {
      users[index] = updatedUser;
    } else {
      users.push(updatedUser);
    }
    localStorage.setItem('epms_users', JSON.stringify(users));
    return updatedUser;
  }
  await setDoc(doc(db, 'users', uid), data, { merge: true });
  return data;
};

export const deleteUserProfile = async (uid) => {
  if (isDemoMode) {
    let users = JSON.parse(localStorage.getItem('epms_users') || '[]');
    users = users.filter(u => u.uid !== uid);
    localStorage.setItem('epms_users', JSON.stringify(users));
    return true;
  }
  await deleteDoc(doc(db, 'users', uid));
  return true;
};

// 2. Projects CRUD
export const getAllProjects = async () => {
  if (isDemoMode) {
    return JSON.parse(localStorage.getItem('epms_projects') || '[]');
  }
  const querySnapshot = await getDocs(collection(db, 'projects'));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const saveProject = async (projectData) => {
  if (isDemoMode) {
    const projects = JSON.parse(localStorage.getItem('epms_projects') || '[]');
    if (projectData.id) {
      const index = projects.findIndex(p => p.id === projectData.id);
      if (index !== -1) {
        projects[index] = projectData;
      }
    } else {
      projectData.id = 'proj_' + Math.random().toString(36).substr(2, 9);
      projects.push(projectData);
    }
    localStorage.setItem('epms_projects', JSON.stringify(projects));
    return projectData;
  }

  if (projectData.id) {
    const projectRef = doc(db, 'projects', projectData.id);
    await updateDoc(projectRef, projectData);
    return projectData;
  } else {
    const docRef = await addDoc(collection(db, 'projects'), projectData);
    return { id: docRef.id, ...projectData };
  }
};

export const deleteProject = async (id) => {
  if (isDemoMode) {
    let projects = JSON.parse(localStorage.getItem('epms_projects') || '[]');
    projects = projects.filter(p => p.id !== id);
    localStorage.setItem('epms_projects', JSON.stringify(projects));
    return true;
  }
  await deleteDoc(doc(db, 'projects', id));
  return true;
};

// 3. Attendance CRUD
export const getEmployeeAttendance = async (employeeId) => {
  if (isDemoMode) {
    const attendance = JSON.parse(localStorage.getItem('epms_attendance') || '[]');
    return attendance.filter(a => a.employee_id === employeeId);
  }
  const q = query(collection(db, 'attendance'), where('employee_id', '==', employeeId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const getAllAttendance = async () => {
  if (isDemoMode) {
    return JSON.parse(localStorage.getItem('epms_attendance') || '[]');
  }
  const querySnapshot = await getDocs(collection(db, 'attendance'));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const checkInEmployee = async (employeeId) => {
  const dateStr = getTodayDateString();
  const id = `${employeeId}_${dateStr}`;
  const nowStr = new Date().toISOString();
  
  const record = {
    id,
    employee_id: employeeId,
    date: dateStr,
    check_in: nowStr,
    check_out: null,
    status: 'incomplete'
  };

  if (isDemoMode) {
    const attendance = JSON.parse(localStorage.getItem('epms_attendance') || '[]');
    const index = attendance.findIndex(a => a.id === id);
    if (index === -1) {
      attendance.push(record);
      localStorage.setItem('epms_attendance', JSON.stringify(attendance));
    }
    return record;
  }

  await setDoc(doc(db, 'attendance', id), record);
  return record;
};

export const checkOutEmployee = async (employeeId) => {
  const dateStr = getTodayDateString();
  const id = `${employeeId}_${dateStr}`;
  const nowStr = new Date().toISOString();

  if (isDemoMode) {
    const attendance = JSON.parse(localStorage.getItem('epms_attendance') || '[]');
    const index = attendance.findIndex(a => a.id === id);
    if (index !== -1) {
      attendance[index].check_out = nowStr;
      attendance[index].status = 'present';
      localStorage.setItem('epms_attendance', JSON.stringify(attendance));
      return attendance[index];
    }
    return null;
  }

  const attendanceRef = doc(db, 'attendance', id);
  const docSnap = await getDoc(attendanceRef);
  if (docSnap.exists()) {
    const updated = {
      check_out: nowStr,
      status: 'present'
    };
    await updateDoc(attendanceRef, updated);
    return { ...docSnap.data(), ...updated };
  }
  return null;
};

// 4. Performance Reviews
export const getAllReviews = async () => {
  if (isDemoMode) {
    return JSON.parse(localStorage.getItem('epms_reviews') || '[]');
  }
  const querySnapshot = await getDocs(collection(db, 'reviews'));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const getEmployeeReviews = async (employeeId) => {
  if (isDemoMode) {
    const reviews = JSON.parse(localStorage.getItem('epms_reviews') || '[]');
    return reviews.filter(r => r.employee_id === employeeId);
  }
  const q = query(collection(db, 'reviews'), where('employee_id', '==', employeeId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const createReview = async (reviewData) => {
  if (isDemoMode) {
    const reviews = JSON.parse(localStorage.getItem('epms_reviews') || '[]');
    reviewData.id = 'rev_' + Math.random().toString(36).substr(2, 9);
    reviewData.created_at = new Date().toISOString();
    reviews.push(reviewData);
    localStorage.setItem('epms_reviews', JSON.stringify(reviews));
    return reviewData;
  }
  reviewData.created_at = new Date().toISOString();
  const docRef = await addDoc(collection(db, 'reviews'), reviewData);
  return { id: docRef.id, ...reviewData };
};

// 5. Profile Picture Upload Helper
export const uploadProfilePicture = async (uid, file) => {
  if (isDemoMode) {
    // Generate a temporary object URL representing the uploaded file in demo mode
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const url = reader.result;
        // Also update user profile picture in localStorage
        const users = JSON.parse(localStorage.getItem('epms_users') || '[]');
        const index = users.findIndex(u => u.uid === uid);
        if (index !== -1) {
          users[index].profile_pic_url = url;
          localStorage.setItem('epms_users', JSON.stringify(users));
        }
        resolve(url);
      };
      reader.readAsDataURL(file);
    });
  }

  const storageRef = ref(storage, `profiles/${uid}/${file.name}`);
  await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(storageRef);
  
  // Save download URL to user profile
  await updateDoc(doc(db, 'users', uid), { profile_pic_url: downloadURL });
  
  return downloadURL;
};
