
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your existing Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyAjUVkli0JMmmv8D8gSNJ4pXEGCnhSpcO0",
  authDomain: "geyser-safety-system-5a097.firebaseapp.com",
  projectId: "geyser-safety-system-5a097",
  storageBucket: "geyser-safety-system-5a097.firebasestorage.app",
  messagingSenderId: "347453832735",
  appId: "1:347453832735:web:ccdfcfac099390d6959f2a"
};

// Initialize Firebase only once
const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

// Export Firebase Authentication and Firestore
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
