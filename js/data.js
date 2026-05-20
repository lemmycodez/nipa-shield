// ==================== FIREBASE DATA STORAGE - EVERYTHING IN CLOUD! ====================
// This file saves ALL data (users AND reports) to Firebase cloud!

import { database, ref, set, push, onValue, update, remove, get } from './firebase.js';
import { INCIDENT_TYPES, URGENCY_LEVELS } from './constants.js';

// ==================== USERS (SAVED TO FIREBASE!) ====================

// Save a user to Firebase
export async function saveUserToFirebase(user) {
    try {
        const userRef = ref(database, `users/${user.id}`);
        await set(userRef, user);
        console.log('✅ User saved to Firebase cloud:', user.email);
        return true;
    } catch (error) {
        console.error('Error saving user:', error);
        return false;
    }
}

// Get all users from Firebase
export async function getAllUsersFromFirebase() {
    try {
        const usersRef = ref(database, 'users');
        const snapshot = await get(usersRef);
        const data = snapshot.val();
        if (data) {
            return Object.keys(data).map(key => data[key]);
        }
        return [];
    } catch (error) {
        console.error('Error getting users:', error);
        return [];
    }
}

// Get user by email from Firebase
export async function getUserByEmailFromFirebase(email) {
    const users = await getAllUsersFromFirebase();
    return users.find(u => u.email === email);
}

// Get user by ID from Firebase
export async function getUserByIdFromFirebase(userId) {
    try {
        const userRef = ref(database, `users/${userId}`);
        const snapshot = await get(userRef);
        return snapshot.val();
    } catch (error) {
        console.error('Error getting user:', error);
        return null;
    }
}

// Authenticate user from Firebase
export async function authenticateUser(email, password) {
    const user = await getUserByEmailFromFirebase(email);
    if (!user) {
        return { success: false, message: 'User not found' };
    }
    if (user.password !== password) {
        return { success: false, message: 'Invalid password' };
    }
    const { password: _, ...userWithoutPassword } = user;
    return { success: true, user: userWithoutPassword };
}

// Register new user to Firebase
export async function registerUser(userData) {
    const existingUser = await getUserByEmailFromFirebase(userData.email);
    if (existingUser) {
        return { success: false, message: 'Email already registered' };
    }
    
    const newUser = {
        id: 'USR' + Date.now().toString().slice(-6),
        ...userData,
        createdAt: Date.now(),
        totalReports: 0
    };
    
    const success = await saveUserToFirebase(newUser);
    if (success) {
        const { password: _, ...userWithoutPassword } = newUser;
        return { success: true, user: userWithoutPassword };
    }
    return { success: false, message: 'Failed to create user' };
}

// Update user profile in Firebase
export async function updateUserProfile(userId, updates) {
    try {
        const userRef = ref(database, `users/${userId}`);
        await update(userRef, updates);
        
        // Update current user session if it's the logged-in user
        const currentUser = getCurrentUser();
        if (currentUser && currentUser.id === userId) {
            const updatedUser = { ...currentUser, ...updates };
            setCurrentUser(updatedUser);
        }
        console.log('✅ User profile updated in Firebase!');
        return true;
    } catch (error) {
        console.error('Error updating user:', error);
        return false;
    }
}

// ==================== SESSION MANAGEMENT (localStorage for login state only) ====================

export function setCurrentUser(user) {
    localStorage.setItem('nipa_current_user', JSON.stringify(user));
}

export function getCurrentUser() {
    const saved = localStorage.getItem('nipa_current_user');
    return saved ? JSON.parse(saved) : null;
}

export function clearCurrentUser() {
    localStorage.removeItem('nipa_current_user');
}

// ==================== REPORT FUNCTIONS (SAVED TO FIREBASE!) ====================

// Get all reports from Firebase (REAL-TIME!)
export function getAllReports(callback) {
    const reportsRef = ref(database, 'reports');
    onValue(reportsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            const reports = Object.keys(data).map(key => ({
                id: key,
                ...data[key]
            }));
            callback(reports);
        } else {
            callback([]);
        }
    });
}

// Add a new report to Firebase (REAL REPORT FROM STUDENT!)
export async function addReport(reportData) {
    try {
        const reportsRef = ref(database, 'reports');
        const newReportRef = push(reportsRef);
        const newReport = {
            ...reportData,
            id: newReportRef.key,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString(),
            createdAt: Date.now(),
            status: 'pending'
        };
        await set(newReportRef, newReport);
        console.log('✅ REAL REPORT saved to Firebase cloud!', newReport.id);
        
        // Update user's total reports count in Firebase
        const user = await getUserByIdFromFirebase(reportData.userId);
        if (user) {
            const newTotal = (user.totalReports || 0) + 1;
            await updateUserProfile(reportData.userId, { totalReports: newTotal });
        }
        
        return newReport;
    } catch (error) {
        console.error("Error adding report:", error);
        return null;
    }
}

// Update a report in Firebase
export async function updateReportStatus(reportId, newStatus, notes = '') {
    try {
        const reportRef = ref(database, `reports/${reportId}`);
        await update(reportRef, {
            status: newStatus,
            adminNotes: notes,
            updatedAt: Date.now()
        });
        console.log('✅ Report updated in Firebase!', reportId);
        return true;
    } catch (error) {
        console.error("Error updating report:", error);
        return false;
    }
}

// Delete a report from Firebase
export async function deleteReport(reportId) {
    try {
        const reportRef = ref(database, `reports/${reportId}`);
        await remove(reportRef);
        console.log('✅ Report deleted from Firebase!', reportId);
        return true;
    } catch (error) {
        console.error("Error deleting report:", error);
        return false;
    }
}

// Get reports by user
export function getReportsByUser(userId, callback) {
    getAllReports((reports) => {
        callback(reports.filter(r => r.userId === userId));
    });
}

// Get all stats from Firebase
export function getAllStats(callback) {
    getAllReports((reports) => {
        getAllUsersFromFirebase().then(users => {
            callback({
                totalReports: reports.length,
                pendingReports: reports.filter(r => r.status === 'pending').length,
                resolvedReports: reports.filter(r => r.status === 'resolved').length,
                reviewReports: reports.filter(r => r.status === 'review').length,
                totalUsers: users.length,
                studentCount: users.filter(u => u.role === 'student').length,
                securityCount: users.filter(u => u.role === 'security').length,
                adminCount: users.filter(u => u.role === 'admin').length
            });
        });
    });
}

// Get user stats from Firebase
export function getUserStats(userId, callback) {
    getReportsByUser(userId, (reports) => {
        callback({
            total: reports.length,
            pending: reports.filter(r => r.status === 'pending').length,
            resolved: reports.filter(r => r.status === 'resolved').length,
            review: reports.filter(r => r.status === 'review').length
        });
    });
}

// ==================== INITIALIZE DEFAULT USERS IN FIREBASE ====================

export async function initDefaultUsers() {
    const users = await getAllUsersFromFirebase();
    if (users.length === 0) {
        console.log('📝 Creating default users in Firebase cloud...');
        
        const defaultUsers = [
            { id: 'USR001', name: 'John Student', email: 'student@nipa.ac.zm', password: 'student123', role: 'student', phone: '+260 97 123 4567', studentId: 'NIPA001', createdAt: Date.now(), totalReports: 0 },
            { id: 'USR002', name: 'Sarah Security', email: 'security@nipa.ac.zm', password: 'security123', role: 'security', phone: '+260 97 765 4321', badgeNumber: 'SEC001', createdAt: Date.now(), totalReports: 0 },
            { id: 'USR003', name: 'Admin User', email: 'admin@nipa.ac.zm', password: 'admin123', role: 'admin', phone: '+260 97 111 2222', createdAt: Date.now(), totalReports: 0 }
        ];
        
        for (const user of defaultUsers) {
            await saveUserToFirebase(user);
        }
        console.log('✅ Default users created in Firebase cloud!');
    }
}

// Initialize default reports - NO DUMMY REPORTS!
export async function initDefaultReports() {
    const reportsRef = ref(database, 'reports');
    const snapshot = await get(reportsRef);
    const data = snapshot.val();
    
    // NO dummy reports! Only real reports from students will be added
    if (!data || Object.keys(data).length === 0) {
        console.log('📝 Firebase reports ready. Waiting for REAL reports from students!');
    }
}

// ==================== HELPER FUNCTIONS ====================

export function formatDate(dateString) {
    if (!dateString) return 'Unknown';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
        return dateString;
    }
}

export function getStatusBadgeClass(status) {
    switch(status) {
        case 'pending': return 'badge-pending';
        case 'resolved': return 'badge-resolved';
        case 'review': return 'badge-review';
        default: return 'badge-pending';
    }
}

export function getStatusText(status) {
    switch(status) {
        case 'pending': return 'PENDING';
        case 'resolved': return 'RESOLVED';
        case 'review': return 'UNDER REVIEW';
        default: return status.toUpperCase();
    }
}

export function showAlert(title, message, type = 'info') {
    alert(`${title}\n\n${message}`);
}

export function showConfirm(message, onConfirm) {
    if (confirm(message)) {
        onConfirm();
    }
}

// Initialize Firebase data
initDefaultUsers();
initDefaultReports();




// ==================== EXPORT ALL FUNCTIONS FOR APP.JS ====================
// This is where we SEND OUT all the functions so app.js can use them

// First, make sure the functions have the names app.js expects
// Instead of getAllUsersFromFirebase, we create getAllUsers that calls it
export async function getAllUsers() {
    return await getAllUsersFromFirebase();
}

export async function getUserByEmail(email) {
    return await getUserByEmailFromFirebase(email);
}

export async function getUserById(userId) {
    return await getUserByIdFromFirebase(userId);
}

export async function saveUser(user) {
    return await saveUserToFirebase(user);
}

// Now export all the other functions directly
export { 
    
    
    
    
    INCIDENT_TYPES,
    URGENCY_LEVELS
};

console.log('🔥 Firebase Data.js loaded - ALL data (users + reports) saved to Firebase cloud!');