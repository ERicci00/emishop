// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
apiKey: "AIzaSyBKgB1QtQ-qiA87zgIjd3jJOHNVMDc9Rhg",
authDomain: "emishop-5e4e7.firebaseapp.com",
projectId: "emishop-5e4e7",
storageBucket: "emishop-5e4e7.firebasestorage.app",
messagingSenderId: "983210337900",
appId: "1:983210337900:web:00f56b6d736a043664da49"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);


export const auth = getAuth(app);
export const db = getFirestore(app);