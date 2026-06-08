import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Check if we should run in demo/mock mode
const isDemoMode = 
  !firebaseConfig.apiKey || 
  firebaseConfig.apiKey.includes('placeholder') || 
  !firebaseConfig.projectId || 
  firebaseConfig.projectId.includes('mock');

let app;
let auth;
let db;
let storage;

if (!isDemoMode) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
    console.log('🔥 Firebase initialized successfully.');
  } catch (error) {
    console.error('❌ Failed to initialize Firebase:', error);
    console.warn('⚡ Falling back to Local Demo Mode.');
  }
} else {
  console.log('%c⚡ EPMS is running in LOCAL DEMO MODE.', 'background: #1e3a8a; color: #38bdf8; font-size: 14px; padding: 4px 8px; border-radius: 4px; font-weight: bold;');
  console.log('Configure your real Firebase credentials in the .env file to connect to your Firebase project.');
}

export { app, auth, db, storage, isDemoMode };
