// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDi-mK0WHx0Z49-9O66tJNQAvuK2lXnjPI",
  authDomain: "tsiaro-752b1.firebaseapp.com",
  projectId: "tsiaro-752b1",
  storageBucket: "tsiaro-752b1.firebasestorage.app",
  messagingSenderId: "964774077691",
  appId: "1:964774077691:web:405505e99566161a66fc5e",
  measurementId: "G-GKS792W5JR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
 const auth = getAuth(app);
export{app,analytics,auth}
