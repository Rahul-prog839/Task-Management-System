
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyDCLzVPB2UZxhtmbTLSlCimSmBK7LDuNX0",
    authDomain: "task-management-system-8f2dd.firebaseapp.com",
    projectId: "task-management-system-8f2dd",
    storageBucket: "task-management-system-8f2dd.firebasestorage.app",
    messagingSenderId: "927014279195",
    appId: "1:927014279195:web:7127756f11e9b83f7340be",
    measurementId: "G-P6155E4CZW"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
