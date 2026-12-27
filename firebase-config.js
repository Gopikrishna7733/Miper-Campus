import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
export * from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
export * from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
export { initializeApp };

export const config = {
  apiKey: "AIzaSyDXccf-2rPpmIkGA2FttWrDt010Iet1sDY",
  authDomain: "miper-campus.firebaseapp.com",
  projectId: "miper-campus",
  storageBucket: "miper-campus.firebasestorage.app",
  messagingSenderId: "1009395590598",
  appId: "1:1009395590598:web:ea42023a59c7f686a83ec7",
  measurementId: "G-SLW8E3YTNH"
};
export const app = initializeApp(config);
export const auth = getAuth(app);
export const db = getFirestore(app);