import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app-check.js";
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
// App Check: paste your reCAPTCHA Enterprise site key between the quotes. Empty = off.
const SITE_KEY = "";
if (SITE_KEY) {
  initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(SITE_KEY), isTokenAutoRefreshEnabled: true });
}
export const auth = getAuth(app);
export const db = getFirestore(app);