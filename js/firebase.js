// ==================== FIREBASE CONNECTION ====================
// This connects your app to the magic whiteboard in the sky!

// Import Firebase (the magic library)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { getDatabase, ref, set, push, onValue, update, remove, get } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

// 🔴 PASTE YOUR MAGIC KEY HERE (the code you copied from Firebase)
const firebaseConfig = {
  apiKey: "AIzaSyBRVXIUOU9tmSdG0SFdAkTjrF4rMLTHbdE",
  authDomain: "nipa-shield-app.firebaseapp.com",
  databaseURL: "https://nipa-shield-app-default-rtdb.firebaseio.com",
  projectId: "nipa-shield-app",
  storageBucket: "nipa-shield-app.firebasestorage.app",
  messagingSenderId: "851135777428",
  appId: "1:851135777428:web:c18b49dd2964b23968c281"
};

// Start the connection
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Export so other files can use it
export { database, ref, set, push, onValue, update, remove, get };