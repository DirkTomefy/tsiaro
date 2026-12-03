import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDi-mK0WHx0Z49-9O66tJNQAvuK2lXnjPI",
  authDomain: "tsiaro-752b1.firebaseapp.com",
  projectId: "tsiaro-752b1",
  storageBucket: "tsiaro-752b1.firebasestorage.app",
  messagingSenderId: "964774077691",
  appId: "1:964774077691:web:405505e99566161a66fc5e",
  measurementId: "G-GKS792W5JR"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);

export const DB = getFirestore(app);

// Tests en local sans toucher la vraie base : VITE_EMULATEUR=1 npx vite
// (avec « firebase emulators:start --only auth,firestore » lancé à côté)
if (import.meta.env.VITE_EMULATEUR === "1") {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(DB, "127.0.0.1", 8080);
}

export{app,analytics,auth}
