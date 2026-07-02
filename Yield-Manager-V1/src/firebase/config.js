import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCLUJX498Lu_sB5qB0T0pSqBUmhDVJiS0",
  authDomain: "yield-manager-bbe7c.firebaseapp.com",
  projectId: "yield-manager-bbe7c",
  storageBucket: "yield-manager-bbe7c.firebasestorage.app",
  messagingSenderId: "646465406191",
  appId: "1:646465406191:web:fd6d32d48690178ab3871a",
  measurementId: "G-XTP1YMSB33"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);
