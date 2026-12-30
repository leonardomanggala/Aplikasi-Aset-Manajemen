import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import config from '../firebase-applet-config.json';

const firebaseConfig = {
  apiKey: config.apiKey,
  authDomain: config.authDomain,
  projectId: config.projectId,
  storageBucket: config.storageBucket,
  messagingSenderId: config.messagingSenderId,
  appId: config.appId
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Using the provided databaseId if explicitly required in config
export const db = getFirestore(app, config.firestoreDatabaseId || "(default)");
export const auth = getAuth(app);

// Firestore access is gated by Firebase Authentication. Anonymous sessions
// provide a verified transport identity for this client while the application
// keeps its domain-level operator roles in its own user records.
export const firebaseReady = signInAnonymously(auth).catch((error) => {
  console.error('Firebase Authentication belum siap:', error);
  throw error;
});
