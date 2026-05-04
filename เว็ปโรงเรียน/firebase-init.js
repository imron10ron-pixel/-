// Firebase Initialization
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, setPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-auth.js";
import { getDatabase, ref, onValue, set, remove, update } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-database.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-analytics.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDSMiPxMmo30QHDKR_7opeemE31epNzNUY",
  authDomain: "gen-lang-client-0192042380.firebaseapp.com",
  projectId: "gen-lang-client-0192042380",
  databaseURL: "https://gen-lang-client-0192042380-default-rtdb.asia-southeast1.firebasedatabase.app",
  storageBucket: "gen-lang-client-0192042380.firebasestorage.app",
  messagingSenderId: "186880920826",
  appId: "1:186880920826:web:6800c28ce1125993294d43",
  measurementId: "G-PJTT912GS5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);
let analytics;
try {
  analytics = getAnalytics(app);
} catch (e) {
  console.warn("Firebase Analytics could not be initialized:", e);
}

// Set persistent login
setPersistence(auth, browserLocalPersistence);

export { auth, database, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, ref, onValue, set, remove, update };
