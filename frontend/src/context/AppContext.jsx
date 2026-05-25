import React, { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../services/api';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  updateProfile 
} from 'firebase/auth';
import { auth, googleProvider } from '../utils/firebase';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Theme state
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  // Toast state
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Handle dark mode DOM sync
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Toast helper
  const triggerToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 4000);
  };

  // Sync token to localStorage and listen for Firebase Authentication state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const email = firebaseUser.email?.trim().toLowerCase();
        
        // Strict domain verification rule checks (COMMENTED OUT FOR TESTING)
        // if (email && email.endsWith('@christuniversity.in')) {
        if (email) {
          const userInfo = {
            id: firebaseUser.uid,
            name: firebaseUser.displayName || email.split('@')[0].toUpperCase(),
            email: email,
            photoURL: firebaseUser.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(email)}`
          };
          
          let backendToken = localStorage.getItem('token');
          const isGoogleUser = firebaseUser.providerData.some(p => p.providerId === 'google.com');

          // If no token exists, or if it is a long Firebase ID token instead of a FastAPI JWT, attempt to refresh/sync
          if (!backendToken || backendToken.length > 500) {
            if (isGoogleUser) {
              try {
                const res = await api.auth.login(email, firebaseUser.uid);
                backendToken = res.access_token;
              } catch (err) {
                try {
                  const name = firebaseUser.displayName || email.split('@')[0].toUpperCase();
                  await api.auth.register(name, email, firebaseUser.uid);
                  const res = await api.auth.login(email, firebaseUser.uid);
                  backendToken = res.access_token;
                } catch (regErr) {
                  console.error("Failed to automatically synchronize Google user with backend database on reload", regErr);
                  backendToken = null;
                }
              }
            } else {
              backendToken = null;
            }
          }
          
          if (backendToken) {
            setToken(backendToken);
            setUser(userInfo);
            localStorage.setItem('token', backendToken);
            localStorage.setItem('user', JSON.stringify(userInfo));
          } else {
            // Force logout if we can't secure a valid backend access token
            await signOut(auth);
            setToken(null);
            setUser(null);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        } else {
          // Force signOut if invalid email detected
          await signOut(auth);
          setToken(null);
          setUser(null);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      } else {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    });

    return unsubscribe;
  }, []);

  // Fetch course list and set active course dynamically from Backend REST API
  useEffect(() => {
    if (token && user && !isSandbox) {
      fetchCourses();
    }
  }, [token, user]);

  // Fetch student roster and attendance history dynamically when course changes
  useEffect(() => {
    if (currentCourse && !isSandbox) {
      fetchStudents(currentCourse.id);
      fetchAttendanceHistory(currentCourse.id);
    } else if (!currentCourse) {
      setStudents([]);
      setAttendanceHistory([]);
    }
  }, [currentCourse]);

  const login = async (email, password) => {
    const trimmedEmail = email.trim().toLowerCase();
    
    // Strict domain validation check (COMMENTED OUT FOR TESTING)
    /*
    if (!trimmedEmail.endsWith('@christuniversity.in')) {
      triggerToast('Access Denied: Only institutional accounts ending with @christuniversity.in are authorized.', 'error');
      return false;
    }
    */

    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
      const firebaseUser = userCredential.user;
      
      // Authenticate with FastAPI Backend and retrieve a valid JWT
      let backendToken;
      try {
        const res = await api.auth.login(trimmedEmail, password);
        backendToken = res.access_token;
      } catch (err) {
        // If login fails because user is registered in Firebase but missing from backend database, auto-register
        try {
          const name = firebaseUser.displayName || trimmedEmail.split('@')[0].toUpperCase();
          await api.auth.register(name, trimmedEmail, password);
          const res = await api.auth.login(trimmedEmail, password);
          backendToken = res.access_token;
        } catch (regErr) {
          throw new Error("Firebase authenticated successfully, but local backend database synchronization failed: " + (regErr.message || regErr));
        }
      }
      
      const userInfo = {
        id: firebaseUser.uid,
        name: firebaseUser.displayName || trimmedEmail.split('@')[0].toUpperCase(),
        email: trimmedEmail,
        photoURL: firebaseUser.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(trimmedEmail)}`
      };

      setToken(backendToken);
      setUser(userInfo);
      localStorage.setItem('token', backendToken);
      localStorage.setItem('user', JSON.stringify(userInfo));
      
      triggerToast('Logged in successfully!', 'success');
      return true;
    } catch (error) {
      console.error(error);
      let errorMsg = error.message;
      if (error.code === 'auth/invalid-credential') {
        errorMsg = "Invalid credentials. Please verify your email and password.";
      } else if (error.code === 'auth/user-not-found') {
        errorMsg = "No registered user found with this institutional email.";
      }
      triggerToast(errorMsg || 'Login failed. Check your credentials.', 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const firebaseUser = result.user;
      const email = firebaseUser.email?.trim().toLowerCase();

      // Strict Christ University Domain Verification (COMMENTED OUT FOR TESTING)
      /*
      if (!email || !email.endsWith('@christuniversity.in')) {
        await signOut(auth);
        triggerToast("Access Denied: Please sign in with your official @christuniversity.in Google account.", "error");
        return false;
      }
      */

      // Sync Google user on FastAPI Backend with deterministic password based on UID
      let backendToken;
      try {
        const res = await api.auth.login(email, firebaseUser.uid);
        backendToken = res.access_token;
      } catch (err) {
        // If not yet registered on backend database, auto-register on the fly
        try {
          const name = firebaseUser.displayName || email.split('@')[0].toUpperCase();
          await api.auth.register(name, email, firebaseUser.uid);
          const res = await api.auth.login(email, firebaseUser.uid);
          backendToken = res.access_token;
        } catch (regErr) {
          let cleanErrMsg = regErr.message || regErr;
          if (cleanErrMsg.includes('UniqueViolation') || cleanErrMsg.includes('already exists') || cleanErrMsg.includes('already registered') || cleanErrMsg.includes('duplicate key')) {
            cleanErrMsg = "This institutional email is already registered with a standard email/password account. Please log in using your password on the login screen instead.";
          }
          throw new Error(cleanErrMsg);
        }
      }

      const userInfo = {
        id: firebaseUser.uid,
        name: firebaseUser.displayName || email.split('@')[0].toUpperCase(),
        email: email,
        photoURL: firebaseUser.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(email)}`
      };

      setToken(backendToken);
      setUser(userInfo);
      localStorage.setItem('token', backendToken);
      localStorage.setItem('user', JSON.stringify(userInfo));

      triggerToast('Signed in via Google successfully!', 'success');
      return true;
    } catch (error) {
      console.error(error);
      let errorMsg = error.message;
      if (error.code === 'auth/popup-closed-by-user') {
        errorMsg = "Google Sign-In prompt was dismissed before completion.";
      }
      triggerToast(errorMsg || 'Google authentication failed.', 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    const trimmedEmail = email.trim().toLowerCase();

    // Strict domain validation check (COMMENTED OUT FOR TESTING)
    /*
    if (!trimmedEmail.endsWith('@christuniversity.in')) {
      triggerToast('Access Denied: Registrations are restricted to @christuniversity.in accounts.', 'error');
      return false;
    }
    */

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      // Synchronize display name
      await updateProfile(userCredential.user, { displayName: name });
      
      // Synchronize creation on FastAPI backend database
      try {
        await api.auth.register(name, trimmedEmail, password);
      } catch (backendErr) {
        console.error("Backend database registration sync failed, but Firebase account was registered", backendErr);
      }
      
      triggerToast('Registration successful! Please login.', 'success');
      return true;
    } catch (error) {
      console.error(error);
      let errorMsg = error.message;
      if (error.code === 'auth/email-already-in-use') {
        errorMsg = "This institutional email is already registered.";
      } else if (error.code === 'auth/weak-password') {
        errorMsg = "Password must be at least 6 characters.";
      }
      triggerToast(errorMsg || 'Registration failed.', 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const isSandbox = false; // Disable sandbox completely to route all actions to the actual backend REST API!

  const logout = async () => {
    try {
      await signOut(auth);
      setToken(null);
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      triggerToast('Logged out successfully.', 'info');
    } catch (error) {
      console.error(error);
      triggerToast('Failed to sign out cleanly.', 'error');
    }
  };

  const fetchCourses = async () => {
    if (isSandbox) return;
    try {
      const data = await api.courses.list();
      setCourses(data);
      if (data.length > 0 && !currentCourse) {
        setCurrentCourse(data[0]);
      }
    } catch (error) {
      triggerToast('Failed to fetch courses.', 'error');
    }
  };

  const createCourse = async (name) => {
    setLoading(true);
    if (isSandbox) {
      const mockCourse = { id: Math.floor(Math.random() * 1000) + 200, name, professor_id: 1 };
      setCourses((prev) => [...prev, mockCourse]);
      setCurrentCourse(mockCourse);
      triggerToast(`Course "${name}" created (Sandbox Mode)!`, 'success');
      setLoading(false);
      return true;
    }
    try {
      const newCourse = await api.courses.create(name);
      setCourses((prev) => [...prev, newCourse]);
      setCurrentCourse(newCourse);
      triggerToast(`Course "${name}" created!`, 'success');
      return true;
    } catch (error) {
      triggerToast(error.message || 'Failed to create course.', 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async (courseId) => {
    if (isSandbox) return;
    try {
      const data = await api.students.list(courseId);
      setStudents(data);
    } catch (error) {
      // Graceful error handling
    }
  };

  const fetchAttendanceHistory = async (courseId) => {
    if (isSandbox) return;
    try {
      const data = await api.attendance.history(courseId);
      setAttendanceHistory(data);
    } catch (error) {
      // Graceful error handling
    }
  };

  const enrollStudent = async (name, rollNumber, photoFile) => {
    if (!currentCourse) {
      triggerToast('Please select or create a course first!', 'warning');
      return false;
    }
    setLoading(true);
    if (isSandbox) {
      const mockStudent = { id: Math.floor(Math.random() * 1000) + 200, name, roll_number: rollNumber, course_id: currentCourse.id };
      setStudents((prev) => [...prev, mockStudent]);
      triggerToast(`Student ${name} enrolled (Sandbox Mode)!`, 'success');
      setLoading(false);
      return true;
    }
    try {
      const newStudent = await api.students.enroll(name, rollNumber, currentCourse.id, photoFile);
      setStudents((prev) => [...prev, newStudent]);
      triggerToast(`Student ${name} enrolled successfully!`, 'success');
      return true;
    } catch (error) {
      triggerToast(error.message || 'Enrollment failed. Face may not be detected.', 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteStudent = async (studentId) => {
    setLoading(true);
    if (isSandbox) {
      setStudents((prev) => prev.filter((s) => s.id !== studentId));
      triggerToast('Student deleted (Sandbox Mode)', 'success');
      setLoading(false);
      return true;
    }
    try {
      await api.students.delete(studentId);
      setStudents((prev) => prev.filter((s) => s.id !== studentId));
      triggerToast('Student deleted successfully', 'success');
      return true;
    } catch (error) {
      triggerToast(error.message || 'Failed to delete student.', 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const switchTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Modern offline-mode generator to seed state with high-quality presentation data
  const seedDemoData = () => {
    const demoCourses = [
      { id: 101, name: 'CS-401 Artificial Intelligence', professor_id: 1 },
      { id: 102, name: 'CS-402 Computer Vision', professor_id: 1 },
      { id: 103, name: 'CS-302 Software Engineering', professor_id: 1 },
    ];
    setCourses(demoCourses);
    setCurrentCourse(demoCourses[0]);

    const demoStudents = [
      { id: 1, name: 'Sarah Jenkins', roll_number: 'CS202601', course_id: 101 },
      { id: 2, name: 'Alex Rivera', roll_number: 'CS202602', course_id: 101 },
      { id: 3, name: 'Priya Sharma', roll_number: 'CS202603', course_id: 101 },
      { id: 4, name: 'Michael Chen', roll_number: 'CS202604', course_id: 101 },
      { id: 5, name: 'Emily Watson', roll_number: 'CS202605', course_id: 101 },
      { id: 6, name: 'David Kim', roll_number: 'CS202606', course_id: 101 },
      { id: 7, name: 'Aisha Patel', roll_number: 'CS202607', course_id: 101 },
      { id: 8, name: 'James O\'Connor', roll_number: 'CS202608', course_id: 101 },
    ];
    setStudents(demoStudents);

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const twoDaysAgo = new Date(Date.now() - 172800000).toISOString().split('T')[0];

    const demoAttendance = [
      { id: 1, student_id: 1, course_id: 101, date: today, status: 'present', confidence_score: 0.92 },
      { id: 2, student_id: 2, course_id: 101, date: today, status: 'present', confidence_score: 0.88 },
      { id: 3, student_id: 3, course_id: 101, date: today, status: 'absent', confidence_score: null },
      { id: 4, student_id: 4, course_id: 101, date: today, status: 'present', confidence_score: 0.95 },
      { id: 5, student_id: 5, course_id: 101, date: today, status: 'present', confidence_score: 0.81 },
      { id: 6, student_id: 6, course_id: 101, date: today, status: 'absent', confidence_score: null },
      { id: 7, student_id: 7, course_id: 101, date: today, status: 'present', confidence_score: 0.89 },
      { id: 8, student_id: 8, course_id: 101, date: today, status: 'present', confidence_score: 0.91 },

      // Yesterday
      ...demoStudents.map((s, idx) => ({
        id: 10 + idx,
        student_id: s.id,
        course_id: 101,
        date: yesterday,
        status: idx % 4 === 0 ? 'absent' : 'present',
        confidence_score: idx % 4 === 0 ? null : 0.85 + (idx % 10) * 0.01,
      })),

      // Two days ago
      ...demoStudents.map((s, idx) => ({
        id: 20 + idx,
        student_id: s.id,
        course_id: 101,
        date: twoDaysAgo,
        status: idx % 6 === 0 ? 'absent' : 'present',
        confidence_score: idx % 6 === 0 ? null : 0.87 + (idx % 10) * 0.01,
      })),
    ];
    setAttendanceHistory(demoAttendance);
    triggerToast('Demo data loaded successfully for testing!', 'success');
  };

  return (
    <AppContext.Provider
      value={{
        token,
        setToken,
        user,
        loading,
        setLoading,
        courses,
        currentCourse,
        setCurrentCourse,
        students,
        setStudents,
        attendanceHistory,
        setAttendanceHistory,
        theme,
        switchTheme,
        toast,
        triggerToast,
        login,
        loginWithGoogle,
        register,
        logout,
        fetchCourses,
        createCourse,
        fetchStudents,
        enrollStudent,
        deleteStudent,
        fetchAttendanceHistory,
        seedDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
