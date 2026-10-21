import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyC5ZXYsfat12AYQexGj8e6S2HMe_Y6s0wM",
  authDomain: "muratogullari-f18f5.firebaseapp.com",
  projectId: "muratogullari-f18f5",
  storageBucket: "muratogullari-f18f5.firebasestorage.app",
  messagingSenderId: "174282130566",
  appId: "1:174282130566:web:8ae6a3f015af037227fd07",
  measurementId: "G-J5DCC4EN8K"
};

const app = initializeApp(firebaseConfig);
export const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export default app;
