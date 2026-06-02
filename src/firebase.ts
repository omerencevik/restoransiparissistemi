import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDUrXXzrhnpjvldgGl0MFBPvuFLYA9VG4Q",
  authDomain: "restorant-1984.firebaseapp.com",
  projectId: "restorant-1984",
  storageBucket: "restorant-1984.firebasestorage.app",
  messagingSenderId: "80963513633",
  appId: "1:80963513633:web:231be5390276f85b13a260",
  measurementId: "G-MEH4SS96WY"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);
