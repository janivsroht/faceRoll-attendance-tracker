import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA9Aray6v1_cnWv9c0BwOPYTPxvu6E0vYM",
  authDomain: "facerecog-6f440.firebaseapp.com",
  projectId: "facerecog-6f440",
  storageBucket: "facerecog-6f440.firebasestorage.app",
  messagingSenderId: "31547338515",
  appId: "1:31547338515:web:bd5347ff7e994b2b1bb4e6",
  measurementId: "G-KGP2KNRHSS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Authentication instances
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Standard prompt configurations
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export default app;
