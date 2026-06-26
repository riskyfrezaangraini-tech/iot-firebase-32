import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

// Placeholder Firebase configuration. Users can update this.
const firebaseConfig = {
  apiKey: "AIzaSyDuxOOxLd9Y4mnXagZSpxtBUyASGkXPsK4",
  authDomain: "iot-firebase-32d3f.firebaseapp.com",
  databaseURL: "https://iot-firebase-32d3f-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "iot-firebase-32d3f",
  storageBucket: "iot-firebase-32d3f.firebasestorage.app",
  messagingSenderId: "670946525574",
  appId: "1:670946525574:web:2c078979efa40e98146c07",
  measurementId: "G-ECS709VJ40"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);
