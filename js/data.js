// ==================== DATA STORAGE ====================

// Users database
let USERS = [
    { id: '1', name: 'John Student', email: 'student@nipa.ac.zm', password: 'student123', role: 'student', phone: '', studentId: 'NIPA001' },
    { id: '2', name: 'Sarah Security', email: 'security@nipa.ac.zm', password: 'security123', role: 'security', phone: '', badgeNumber: 'SEC001' },
    { id: '3', name: 'Admin User', email: 'admin@nipa.ac.zm', password: 'admin123', role: 'admin', phone: '' }
];

// Reports database
let REPORTS = [
    { id: '1', userId: '1', title: '🔒 Theft - Library', description: 'Laptop stolen from study area while student went to bathroom.', location: 'Library, 2nd Floor', date: '2026-03-24', status: 'pending', urgency: 'high' },
    { id: '2', userId: '2', title: '🔥 Fire - Science Block', description: 'Small electrical fire in chemistry lab. Extinguished by security.', location: 'Science Block, Lab 3', date: '2026-03-24', status: 'resolved', urgency: 'critical' },
    { id: '3', userId: '1', title: '👀 Suspicious - Parking', description: 'Unknown person loitering near vehicles.', location: 'Parking Lot, Section B', date: '2026-03-23', status: 'pending', urgency: 'medium' }
];

// Current logged in user
let CURRENT_USER = null;

// Incident types for dropdown
const INCIDENT_TYPES = [
    { id: 'theft', label: '🔒 Theft / Robbery', icon: '🔒' },
    { id: 'fire', label: '🔥 Fire Emergency', icon: '🔥' },
    { id: 'assault', label: '👊 Assault / Fight', icon: '👊' },
    { id: 'suspicious', label: '👀 Suspicious Activity', icon: '👀' },
    { id: 'accident', label: '🚗 Vehicle Accident', icon: '🚗' },
    { id: 'medical', label: '🏥 Medical Emergency', icon: '🏥' },
    { id: 'other', label: '📝 Other', icon: '📝' }
];

// Urgency levels
const URGENCY_LEVELS = [
    { id: 'low', label: '🟢 Low - Minor issue' },
    { id: 'medium', label: '🟡 Medium - Needs attention' },
    { id: 'high', label: '🟠 High - Urgent' },
    { id: 'critical', label: '🔴 Critical - Immediate danger' }
];

// Role definitions
const ROLES = {
    STUDENT: 'student',
    SECURITY: 'security',
    ADMIN: 'admin'
};

// Helper to save to localStorage
function saveToLocalStorage() {
    localStorage.setItem('nipa_users', JSON.stringify(USERS));
    localStorage.setItem('nipa_reports', JSON.stringify(REPORTS));
}

// Helper to load from localStorage
function loadFromLocalStorage() {
    const savedUsers = localStorage.getItem('nipa_users');
    const savedReports = localStorage.getItem('nipa_reports');
    
    if (savedUsers) USERS = JSON.parse(savedUsers);
    if (savedReports) REPORTS = JSON.parse(savedReports);
}

// Initialize data
function initData() {
    loadFromLocalStorage();
}

// Get user reports
function getUserReports(userId) {
    return REPORTS.filter(r => r.userId === userId);
}

// Get all reports
function getAllReports() {
    return [...REPORTS];
}

// Add new report
function addReport(report) {
    const newReport = {
        id: Date.now().toString(),
        ...report,
        date: new Date().toISOString().split('T')[0]
    };
    REPORTS.unshift(newReport);
    saveToLocalStorage();
    return newReport;
}

// Update report status
function updateReportStatus(reportId, newStatus) {
    const report = REPORTS.find(r => r.id === reportId);
    if (report) {
        report.status = newStatus;
        saveToLocalStorage();
        return true;
    }
    return false;
}

// Get user stats
function getUserStats(userId) {
    const userReports = getUserReports(userId);
    return {
        total: userReports.length,
        pending: userReports.filter(r => r.status === 'pending').length,
        resolved: userReports.filter(r => r.status === 'resolved').length
    };
}

// Get all stats
function getAllStats() {
    return {
        total: REPORTS.length,
        pending: REPORTS.filter(r => r.status === 'pending').length,
        resolved: REPORTS.filter(r => r.status === 'resolved').length,
        review: REPORTS.filter(r => r.status === 'review').length
    };
}

// Authenticate user
function authenticateUser(email, password) {
    const user = USERS.find(u => u.email === email && u.password === password);
    if (user) {
        return { success: true, user: { ...user } };
    }
    return { success: false, message: 'Invalid email or password' };
}

// Update user profile
function updateUserProfile(userId, updates) {
    const index = USERS.findIndex(u => u.id === userId);
    if (index !== -1) {
        USERS[index] = { ...USERS[index], ...updates };
        if (CURRENT_USER && CURRENT_USER.id === userId) {
            CURRENT_USER = { ...USERS[index] };
        }
        saveToLocalStorage();
        return true;
    }
    return false;
}