// ==================== FIREBASE DATA - EVERYTHING IN CLOUD! ====================

import { database, ref, set, push, onValue, update, remove, get } from './firebase-config.js';
import { INCIDENT_TYPES, URGENCY_LEVELS, ROLES } from './constants.js';

// ==================== VARIABLES FOR ALARM ====================
let lastReportId = null;
let ringInterval = null;

// ==================== USER FUNCTIONS (Saved to Firebase) ====================

export async function getAllUsers() {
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

export async function getUserByEmail(email) {
    const users = await getAllUsers();
    return users.find(u => u.email === email);
}

export async function authenticateUser(email, password) {
    const user = await getUserByEmail(email);
    if (!user) {
        return { success: false, message: 'User not found' };
    }
    if (user.password !== password) {
        return { success: false, message: 'Invalid password' };
    }
    const { password: _, ...userWithoutPassword } = user;
    return { success: true, user: userWithoutPassword };
}

export async function registerUser(userData) {
    const existingUser = await getUserByEmail(userData.email);
    if (existingUser) {
        return { success: false, message: 'Email already registered' };
    }
    
    const newUser = {
        id: 'USR' + Date.now().toString().slice(-6),
        ...userData,
        createdAt: Date.now(),
        totalReports: 0
    };
    
    const userRef = ref(database, `users/${newUser.id}`);
    await set(userRef, newUser);
    
    const { password: _, ...userWithoutPassword } = newUser;
    return { success: true, user: userWithoutPassword };
}

export async function updateUserProfile(userId, updates) {
    try {
        const userRef = ref(database, `users/${userId}`);
        await update(userRef, updates);
        return true;
    } catch (error) {
        console.error('Error updating user:', error);
        return false;
    }
}

// ==================== SESSION MANAGEMENT ====================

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

// ==================== REPORT FUNCTIONS ====================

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

export async function addReport(reportData) {
    try {
        const reportsRef = ref(database, 'reports');
        const newReportRef = push(reportsRef);
        
        let latitude = null;
        let longitude = null;
        const locationText = reportData.location || '';
        const coordMatch = locationText.match(/(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
        if (coordMatch) {
            latitude = parseFloat(coordMatch[1]);
            longitude = parseFloat(coordMatch[2]);
        }
        
        const newReport = {
            ...reportData,
            id: newReportRef.key,
            date: new Date().toISOString().split('T')[0],
            time: new Date().toLocaleTimeString(),
            createdAt: Date.now(),
            status: 'pending',
            feedback: '',
            latitude: latitude,
            longitude: longitude
        };
        await set(newReportRef, newReport);
        console.log('✅ Report saved to Firebase!', newReport.id);
        return newReport;
    } catch (error) {
        console.error("Error adding report:", error);
        return null;
    }
}

export async function updateReportStatus(reportId, newStatus, feedback = '') {
    try {
        const reportRef = ref(database, `reports/${reportId}`);
        await update(reportRef, {
            status: newStatus,
            feedback: feedback,
            updatedAt: Date.now()
        });
        console.log('✅ Report updated with feedback!');
        return true;
    } catch (error) {
        console.error("Error updating report:", error);
        return false;
    }
}

export async function deleteReport(reportId) {
    try {
        const reportRef = ref(database, `reports/${reportId}`);
        await remove(reportRef);
        return true;
    } catch (error) {
        console.error("Error deleting report:", error);
        return false;
    }
}

export function getReportsByUser(userId, callback) {
    getAllReports((reports) => {
        callback(reports.filter(r => r.userId === userId));
    });
}

export function getAllStats(callback) {
    getAllReports((reports) => {
        getAllUsers().then(users => {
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

// ==================== PHONE CALL ALERT FUNCTIONS ====================

// This function listens for new reports - ONLY shows popup for Security!
export function startListeningForAlerts(callback) {
    const reportsRef = ref(database, 'reports');
    onValue(reportsRef, (snapshot) => {
        const data = snapshot.val();
        let reports = [];
        if (data) {
            reports = Object.keys(data).map(key => ({
                id: key,
                ...data[key]
            }));
        }
        
        // Sort by newest first
        reports.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        
        // Check if there's a NEW report
        const latestReport = reports[0];
        if (latestReport && latestReport.id !== lastReportId && latestReport.status === 'pending') {
            lastReportId = latestReport.id;
            
            // ========== ONLY SHOW POPUP FOR SECURITY! ==========
            // Get the currently logged in user from localStorage
            const savedUser = localStorage.getItem('nipa_current_user');
            let currentUser = null;
            if (savedUser) {
                currentUser = JSON.parse(savedUser);
            }
            
            // ONLY show the phone call popup if the logged-in user is SECURITY
            if (currentUser && currentUser.role === 'security') {
                console.log("📞 SECURITY USER - Showing incoming call popup");
                showIncomingCall(latestReport);
            } else {
                console.log("👤 User role:", currentUser?.role, "- No popup shown");
            }
            // ========== END CHECK ==========
            
            if (callback) {
                callback(reports);
            }
        } else if (callback) {
            callback(reports);
        }
    });
}

function showIncomingCall(report) {
    console.log("📞 INCOMING CALL!", report);
    
    if (document.getElementById('incomingCallModal')) {
        return;
    }
    
    getUserById(report.userId).then(user => {
        const reporterName = report.isAnonymous ? 'Anonymous Student' : (user ? user.name : report.reporter || 'Anonymous');
        const reporterPhone = report.reporterPhone || user?.phone || 'Not provided';
        const lat = report.latitude || '-15.4167';
        const lng = report.longitude || '28.2833';
        
        // Create photo HTML if exists
        const photoHtml = report.photo ? `
            <div class="call-detail-row">
                <div class="call-detail-label">📸 INCIDENT PHOTO</div>
                <div class="call-photo" onclick="window.viewFullPhoto('${report.photo}')">
                    <img src="${report.photo}" alt="Incident photo" style="width:100%; border-radius:8px; cursor:pointer;">
                    <div class="photo-overlay">🔍 Tap to enlarge</div>
                </div>
            </div>
        ` : '';
        
        const modalHtml = `
            <div id="incomingCallModal" class="call-modal">
                <div class="call-card" style="max-height:80vh; overflow-y:auto;">
                    <div class="call-avatar">📞🚨</div>
                    <div class="call-title">INCOMING REPORT!</div>
                    <div class="call-number">${reporterName}</div>
                    
                    <div class="call-details">
                        <div class="call-detail-row">
                            <div class="call-detail-label">📍 LOCATION</div>
                            <div class="call-detail-value">${report.location || 'Unknown'}</div>
                        </div>
                        <div class="call-detail-row">
                            <div class="call-detail-label">⚠️ INCIDENT TYPE</div>
                            <div class="call-detail-value">${report.title || 'Emergency'}</div>
                        </div>
                        <div class="call-detail-row">
                            <div class="call-detail-label">📝 DESCRIPTION</div>
                            <div class="call-detail-value">${(report.description || '').substring(0, 100)}${report.description && report.description.length > 100 ? '...' : ''}</div>
                        </div>
                        <div class="call-detail-row">
                            <div class="call-detail-label">⚠️ URGENCY</div>
                            <div class="call-detail-value" style="color: ${report.urgency === 'Critical' ? '#FF0000' : report.urgency === 'High' ? '#FF8C00' : '#FFD700'}">${report.urgency || 'Medium'}</div>
                        </div>
                        <div class="call-detail-row">
                            <div class="call-detail-label">📞 REPORTER PHONE</div>
                            <div class="call-detail-value" style="color: #00FF41;">${reporterPhone}</div>
                        </div>
                        ${photoHtml}
                    </div>
                    
                    <div class="response-section">
                        <div class="response-title">📨 SELECT RESPONSE TO SEND TO STUDENT:</div>
                        <div class="response-buttons">
                            <button class="response-option-btn" onclick="window.sendResponseToStudent('${report.id}', '✅ Security has been notified. An officer is on the way. Please stay calm and stay safe.')">🚨 Option 1</button>
                            <button class="response-option-btn" onclick="window.sendResponseToStudent('${report.id}', '✅ Thank you for reporting. Security is aware and responding. Find a safe place nearby.')">👮 Option 2</button>
                            <button class="response-option-btn" onclick="window.sendResponseToStudent('${report.id}', '✅ Your report has been received. Security personnel have been dispatched to your location.')">📍 Option 3</button>
                            <button class="response-option-btn" onclick="window.sendResponseToStudent('${report.id}', '✅ Help is on the way. Please remain where you are if it\'s safe. Security will find you.')">🆘 Option 4</button>
                            <button class="response-option-btn" onclick="window.sendResponseToStudent('${report.id}', '✅ Report acknowledged. Security is investigating. We will update you shortly.')">📋 Option 5</button>
                        </div>
                        <div class="response-custom">
                            <input type="text" id="customResponseText" class="form-control" placeholder="Or type your own custom message...">
                            <button class="btn btn-primary btn-small" onclick="window.sendCustomResponse('${report.id}')">✉️ SEND</button>
                        </div>
                    </div>
                    
                    <div class="call-buttons">
                        <button class="call-decline" onclick="window.declineCall()">✗ DECLINE</button>
                    </div>
                    <div class="call-ringing">🔔 RINGING... 🔔</div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        playRingingSound();
        
        setTimeout(() => {
            if (document.getElementById('incomingCallModal')) {
                window.declineCall();
            }
        }, 60000);
    });
}

function playRingingSound() {
    console.log("🔔 STARTING CONTINUOUS RINGING...");
    
    if (window.ringingInterval) {
        clearInterval(window.ringingInterval);
    }
    
    function playSingleRing() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            audioContext.resume().then(() => {
                const osc1 = audioContext.createOscillator();
                const gain1 = audioContext.createGain();
                osc1.connect(gain1);
                gain1.connect(audioContext.destination);
                osc1.frequency.value = 800;
                gain1.gain.value = 0.4;
                osc1.start();
                setTimeout(() => osc1.stop(), 400);
                
                setTimeout(() => {
                    const osc2 = audioContext.createOscillator();
                    const gain2 = audioContext.createGain();
                    osc2.connect(gain2);
                    gain2.connect(audioContext.destination);
                    osc2.frequency.value = 800;
                    gain2.gain.value = 0.4;
                    osc2.start();
                    setTimeout(() => osc2.stop(), 400);
                }, 500);
            });
        } catch(e) {
            console.log("Ring error:", e);
        }
    }
    
    playSingleRing();
    
    window.ringingInterval = setInterval(() => {
        const modal = document.getElementById('incomingCallModal');
        if (modal) {
            playSingleRing();
            const callCard = modal.querySelector('.call-card');
            if (callCard) {
                callCard.style.animation = 'vibrate 0.3s infinite';
                setTimeout(() => {
                    if (callCard) callCard.style.animation = '';
                }, 500);
            }
        } else {
            clearInterval(window.ringingInterval);
            window.ringingInterval = null;
        }
    }, 3000);
}

export function playAlarmSound() {
    console.log("🔔 ALARM SHOULD RING NOW!");
    alert("🚨 NEW REPORT! 🚨\n\nCheck the security dashboard!");
}

export async function getUserById(userId) {
    try {
        const userRef = ref(database, `users/${userId}`);
        const snapshot = await get(userRef);
        return snapshot.val();
    } catch (error) {
        console.error('Error getting user:', error);
        return null;
    }
}

// ==================== STUDENT VERIFICATION DATABASE ====================

export function verifyStudent(studentId, email) {
    console.log("🔍 Verifying student:", studentId, email);
    
    let students = [];
    const adminDatabase = localStorage.getItem('nipa_student_database');
    
    if (adminDatabase) {
        students = JSON.parse(adminDatabase);
        console.log("📚 Found Admin Database with", students.length, "students");
    }
    
    if (students.length === 0) {
        console.log("📚 Admin database empty, using default students");
        students = [
            { studentNumber: "NIPA2024001", email: "NIPA2024001@nipa.ac.zm", name: "John Student" },
            { studentNumber: "NIPA2024002", email: "NIPA2024002@nipa.ac.zm", name: "Mary Joseph" },
            { studentNumber: "NIPA2024003", email: "NIPA2024003@nipa.ac.zm", name: "Peter Banda" }
        ];
        localStorage.setItem('nipa_student_database', JSON.stringify(students));
    }
    
    const student = students.find(s => {
        const studentNumberMatch = s.studentNumber && s.studentNumber.toLowerCase() === studentId.toLowerCase();
        const emailMatch = s.email && s.email.toLowerCase() === email.toLowerCase();
        return studentNumberMatch && emailMatch;
    });
    
    if (student) {
        console.log("✅ Student VERIFIED:", student.name);
        return { verified: true, student: student };
    } else {
        console.log("❌ Student NOT VERIFIED");
        return { 
            verified: false, 
            message: "Student number and email do not match our records. Please contact the registrar." 
        };
    }
}

// ==================== INITIALIZE DEFAULT USERS ====================

export async function initDefaultUsers() {
    const users = await getAllUsers();
    if (users.length === 0) {
        console.log('📝 Creating default users in Firebase...');
        
        const defaultUsers = [
            { id: 'USR001', name: 'John Student', email: 'student@nipa.ac.zm', password: 'student123', role: 'student', phone: '+260 97 123 4567', studentId: 'NIPA001', createdAt: Date.now(), totalReports: 0 },
            { id: 'USR002', name: 'Sarah Security', email: 'security@nipa.ac.zm', password: 'security123', role: 'security', phone: '+260 97 765 4321', badgeNumber: 'SEC001', createdAt: Date.now(), totalReports: 0 },
            { id: 'USR003', name: 'Admin User', email: 'admin@nipa.ac.zm', password: 'admin123', role: 'admin', phone: '+260 97 111 2222', createdAt: Date.now(), totalReports: 0 }
        ];
        
        for (const user of defaultUsers) {
            const userRef = ref(database, `users/${user.id}`);
            await set(userRef, user);
        }
        console.log('✅ Default users created!');
    }
}

initDefaultUsers();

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

// ==================== EXPORT ALL FUNCTIONS ====================

export { 
    INCIDENT_TYPES,
    URGENCY_LEVELS
};

console.log('🔥 Firebase Data loaded - ALL data in cloud!');