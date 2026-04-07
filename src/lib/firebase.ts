import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TEMPLATE: User should fill these with their real Firebase project values from Vercel/Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyBvfj-XmQp6hw31A2YBx6GfY2zMQ3oZ8lw",
  authDomain: "attendance-system-32721.firebaseapp.com",
  projectId: "attendance-system-32721",
  storageBucket: "attendance-system-32721.firebasestorage.app",
  messagingSenderId: "31391930043",
  appId: "1:31391930043:web:faa9f130a90509dbbffb9e"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db, app, firebaseConfig };
