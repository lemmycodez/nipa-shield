// ==================== YOUR FIREBASE MAGIC KEY ====================
// This is how your app talks to Firebase cloud

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { getDatabase, ref, set, push, onValue, update, remove, get } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-database.js";

// 🔴 PASTE YOUR FIREBASE CONFIG HERE (from Firebase Console)
const firebaseConfig = {
    apiKey: "AIzaSyDvA10sOqVrL09llIZOcL3pVCFZQvElBqI",
    authDomain: "nipa-shield-app.firebaseapp.com",
    databaseURL: "https://nipa-shield-app-default-rtdb.firebaseio.com",
    projectId: "nipa-shield-app",
    storageBucket: "nipa-shield-app.firebasestorage.app",
    messagingSenderId: "85135777428",
    appId: "1:85135777428:web:5b0e2f210b5f5fbc0c4939"
};

// Start the connection
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Send these out so other files can use them
export { database, ref, set, push, onValue, update, remove, get };