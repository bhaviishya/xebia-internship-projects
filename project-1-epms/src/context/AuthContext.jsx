import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  onAuthStateChanged,
  updatePassword
} from 'firebase/auth';
import { auth, isDemoMode } from '../config/firebase';
import { getUserProfile, saveUserProfile } from '../config/dbService';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper to sanitize and normalize user role
  const normalizeUser = (user) => {
    if (!user) return null;
    return {
      ...user,
      role: (user.role || 'employee').trim().toLowerCase()
    };
  };

  // Initialize Auth state
  useEffect(() => {
    const initializeAuth = async () => {
      if (isDemoMode) {
        // Demo Mode: Check sessionStorage for a logged-in user
        const savedUserJson = sessionStorage.getItem('epms_current_user');
        if (savedUserJson) {
          try {
            const savedUser = JSON.parse(savedUserJson);
            // Fetch FRESH profile details from localStorage database
            const freshProfile = await getUserProfile(savedUser.uid);
            console.log(`[AuthContext] Demo Mode Initialized. UID: ${savedUser.uid} | Fresh Role in DB: ${freshProfile?.role}`);
            if (freshProfile) {
              const fullUser = normalizeUser({
                uid: savedUser.uid,
                email: savedUser.email,
                ...freshProfile
              });
              setCurrentUser(fullUser);
              sessionStorage.setItem('epms_current_user', JSON.stringify(fullUser));
            } else {
              setCurrentUser(normalizeUser(savedUser));
            }
          } catch (error) {
            console.error('[AuthContext] Error fetching fresh demo profile:', error);
          }
        }
        setLoading(false);
      } else {
        // Firebase Mode: Listen for auth state changes
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          if (firebaseUser) {
            try {
              // Fetch FRESH profile details from Firestore
              const profile = await getUserProfile(firebaseUser.uid);
              console.log(`[AuthContext] Firebase Auth State Change. UID: ${firebaseUser.uid} | Role from Firestore: ${profile?.role}`);
              if (profile) {
                setCurrentUser(normalizeUser({
                  uid: firebaseUser.uid,
                  email: firebaseUser.email,
                  ...profile
                }));
              } else {
                // Fallback if auth exists but no profile
                setCurrentUser(normalizeUser({
                  uid: firebaseUser.uid,
                  email: firebaseUser.email,
                  role: 'employee' // Default fallback
                }));
              }
            } catch (error) {
              console.error('[AuthContext] Error fetching user profile:', error);
            }
          } else {
            console.log('[AuthContext] Firebase Auth State Change. User logged out.');
            setCurrentUser(null);
          }
          setLoading(false);
        });

        return unsubscribe;
      }
    };

    let unsubFn = null;
    initializeAuth().then(unsub => {
      unsubFn = unsub;
    });

    return () => {
      if (unsubFn) unsubFn();
    };
  }, []);

  // Login Function
  const login = async (email, password) => {
    setLoading(true);
    if (isDemoMode) {
      // Demo Mode login check
      const users = JSON.parse(localStorage.getItem('epms_users') || '[]');
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (!user) {
        setLoading(false);
        throw new Error('User not found. Use admin@epms.com or marcus@epms.com to log in.');
      }
      
      const sessionUser = normalizeUser({ ...user });
      console.log(`[AuthContext] Demo Login Success. Name: ${sessionUser.name} | Role in DB: ${sessionUser.role}`);
      setCurrentUser(sessionUser);
      sessionStorage.setItem('epms_current_user', JSON.stringify(sessionUser));
      setLoading(false);
      return sessionUser;
    } else {
      // Firebase login: Fetch fresh profile from Firestore
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const profile = await getUserProfile(credential.user.uid);
      const fullUser = normalizeUser({
        uid: credential.user.uid,
        email: credential.user.email,
        ...profile
      });
      console.log(`[AuthContext] Firebase Login Success. UID: ${fullUser.uid} | Role in Firestore: ${fullUser.role}`);
      setCurrentUser(fullUser);
      setLoading(false);
      return fullUser;
    }
  };

  // Signup Function
  const signup = async (email, password, profileData) => {
    setLoading(true);
    if (isDemoMode) {
      const users = JSON.parse(localStorage.getItem('epms_users') || '[]');
      const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
      if (exists) {
        setLoading(false);
        throw new Error('Email already registered.');
      }

      const uid = 'demo_user_' + Math.random().toString(36).substr(2, 9);
      const newUser = {
        uid,
        email,
        name: profileData.name || 'New Employee',
        role: profileData.role || 'employee',
        department: profileData.department || 'General',
        designation: profileData.designation || 'Staff',
        joining_date: profileData.joining_date || new Date().toISOString().split('T')[0],
        contact: profileData.contact || '',
        manager_id: profileData.manager_id || null,
        profile_pic_url: profileData.profile_pic_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
      };

      users.push(newUser);
      localStorage.setItem('epms_users', JSON.stringify(users));
      
      // Auto login
      const normalizedNewUser = normalizeUser(newUser);
      setCurrentUser(normalizedNewUser);
      sessionStorage.setItem('epms_current_user', JSON.stringify(normalizedNewUser));
      setLoading(false);
      return normalizedNewUser;
    } else {
      // Firebase signup
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      const newProfile = normalizeUser({
        uid: credential.user.uid,
        email,
        name: profileData.name || 'New Employee',
        role: profileData.role || 'employee',
        department: profileData.department || 'General',
        designation: profileData.designation || 'Staff',
        joining_date: profileData.joining_date || new Date().toISOString().split('T')[0],
        contact: profileData.contact || '',
        manager_id: profileData.manager_id || null,
        profile_pic_url: profileData.profile_pic_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
      });

      await saveUserProfile(credential.user.uid, newProfile);
      setCurrentUser(newProfile);
      setLoading(false);
      return newProfile;
    }
  };

  // Logout Function
  const logout = async () => {
    setLoading(true);
    if (isDemoMode) {
      sessionStorage.removeItem('epms_current_user');
      setCurrentUser(null);
      setLoading(false);
    } else {
      await signOut(auth);
      setCurrentUser(null);
      setLoading(false);
    }
  };

  // Forgot Password Function
  const resetPassword = async (email) => {
    if (isDemoMode) {
      const users = JSON.parse(localStorage.getItem('epms_users') || '[]');
      const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
      if (!exists) {
        throw new Error('Email address not found.');
      }
      console.log(`Demo Mode: Password reset link sent to ${email}`);
      return true;
    } else {
      await sendPasswordResetEmail(auth, email);
      return true;
    }
  };

  // Update Password Function
  const changePassword = async (newPass) => {
    if (isDemoMode) {
      console.log('Demo Mode: Password updated locally.');
      return true;
    } else {
      if (auth.currentUser) {
        await updatePassword(auth.currentUser, newPass);
        return true;
      }
      throw new Error('No active authenticated session.');
    }
  };

  // Sync profile edits
  const updateProfile = async (data) => {
    if (!currentUser) return;
    const updatedUser = normalizeUser({ ...currentUser, ...data });
    
    // Save to DB
    await saveUserProfile(currentUser.uid, updatedUser);
    
    // Update local state
    setCurrentUser(updatedUser);
    if (isDemoMode) {
      sessionStorage.setItem('epms_current_user', JSON.stringify(updatedUser));
    }
  };

  // Force refetch profile (role) from database
  const refreshUser = async () => {
    if (!currentUser) return null;
    try {
      const freshProfile = await getUserProfile(currentUser.uid);
      console.log(`[AuthContext] refreshUser triggered. UID: ${currentUser.uid} | Role from DB: ${freshProfile?.role}`);
      if (freshProfile) {
        const fullUser = normalizeUser({
          ...currentUser,
          ...freshProfile
        });
        setCurrentUser(fullUser);
        if (isDemoMode) {
          sessionStorage.setItem('epms_current_user', JSON.stringify(fullUser));
        }
        return fullUser;
      }
    } catch (error) {
      console.error('[AuthContext] Failed to refresh user profile:', error);
    }
    return currentUser;
  };

  const value = {
    currentUser,
    loading,
    login,
    signup,
    logout,
    resetPassword,
    changePassword,
    updateProfile,
    refreshUser,
    isDemoMode
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
