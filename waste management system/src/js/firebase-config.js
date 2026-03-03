/**
 * Firebase Configuration
 * Initialize Firebase with v9 modular SDK
 */

import { initializeApp } from 'https://www.gstatic.com/firebaselibs/9.23.0/firebase-app.js';
import { getFirestore } from 'https://www.gstatic.com/firebaselibs/9.23.0/firebase-firestore.js';
import { getAuth } from 'https://www.gstatic.com/firebaselibs/9.23.0/firebase-auth.js';

// Firebase configuration
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

// Initialize Auth
const auth = getAuth(app);

export { app, db, auth };
