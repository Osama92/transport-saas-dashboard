// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// FIX: Corrected a circular dependency issue with firestore imports.
// The local `firebase/firestore.ts` file was shadowing the package and causing resolution errors.
// Centralize firestore imports here to avoid resolution issues.
import { getFirestore, doc, setDoc, getDoc, updateDoc } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBYu5HlIjGoBsr8JJMkvNd2623yX2Y2iHE",
  authDomain: "glyde-platform.firebaseapp.com",
  projectId: "glyde-platform",
  storageBucket: "glyde-platform.firebasestorage.app",
  messagingSenderId: "1007612746386",
  appId: "1:1007612746386:web:02d201f94263752ffc244b",
  measurementId: "G-LP8EX7STM5"
};

// Initialize Firebase
// FIX: Corrected a reference error where initializeApp was called with app instead of firebaseConfig.
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const analytics = getAnalytics(app);

// Re-export firestore functions along with the initialized db instance.
export { app, auth, db, storage, analytics, doc, setDoc, getDoc, updateDoc };