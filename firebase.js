
// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-analytics.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyAEfMbxMx7iKwM-XEEMzCWnsM2uykTo7b8",
    authDomain: "agenda-ef575.firebaseapp.com",
    projectId: "agenda-ef575",
    storageBucket: "agenda-ef575.firebasestorage.app",
    messagingSenderId: "991770424545",
    appId: "1:991770424545:web:ecc4d30b3fa4ec2fd633a0",
    measurementId: "G-KZ5FYGPV3F"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app);


