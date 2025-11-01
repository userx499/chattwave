import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAEUN4RUoC72Ucl_RE63IPFyHkH98FHg7s",
  authDomain: "chatwave-63c6a.firebaseapp.com",
  projectId: "chatwave-63c6a",
  storageBucket: "chatwave-63c6a.firebasestorage.app",
  messagingSenderId: "953162003297",
  appId: "1:953162003297:web:d4684a03e2d27202984b20"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);      // ✅ Firestore export
export const storage = getStorage(app);   // ✅ Storage export
export const googleProvider = new GoogleAuthProvider();
export { firebaseConfig }; // ✅ export firebaseConfig for reuse