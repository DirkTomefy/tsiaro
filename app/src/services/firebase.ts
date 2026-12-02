import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore/lite";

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

export{app,analytics,auth}
