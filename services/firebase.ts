import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc, collection, getDocs, updateDoc, writeBatch } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "gen-lang-client-0388739014",
  appId: "1:343837763109:web:4e9ea13a824fb26eeac1cc",
  apiKey: "AIzaSyBdbjBf-I-AoezvOiFiry-Xvkka__qunQY",
  authDomain: "gen-lang-client-0388739014.firebaseapp.com",
  storageBucket: "gen-lang-client-0388739014.firebasestorage.app",
  messagingSenderId: "343837763109",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, "ai-studio-unievalpro-f4bca972-2783-4cde-b020-ec692a3b99c3");

export { db, doc, setDoc, getDoc, collection, getDocs, updateDoc, writeBatch };
