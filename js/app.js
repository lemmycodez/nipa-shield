// ==================== NIPA SHIELD APP ====================
// Import from constants.js FIRST
import { INCIDENT_TYPES, URGENCY_LEVELS, NIPA_LOCATIONS } from './constants.js';

// Then import from firebase-data.js
import { 
    getAllUsers,
    getAllReports,
    getCurrentUser,
    addReport,
    updateReportStatus,
    getAllStats,
    getUserStats,
    updateUserProfile,
    authenticateUser,
    registerUser,
    setCurrentUser,
    clearCurrentUser,
    formatDate,
    getStatusBadgeClass,
    getStatusText,
    showAlert,
    showConfirm,
    getReportsByUser,
    deleteReport,
    startListeningForAlerts,
    playAlarmSound,
    getUserById,
    verifyStudent
} from './firebase-data.js';

// ==================== GLOBAL VARIABLES (DECLARED ONCE) ====================
let CURRENT_USER = null;
let selectedUrgency = 'medium';
let selectedSecUrgency = 'medium';
let selectedAdminUrgency = 'medium';
let currentReportFilter = 'all';

// Camera variables (declared ONCE)
let capturedPhoto = null;
let capturedVideo = null;
let mediaRecorder = null;
let recordedChunks = [];
let isRecording = false;

// ==================== NIPA CAMPUS BOUNDARIES ====================
const NIPA_CAMPUS = {
    center: { lat: -15.4167, lng: 28.2833 },
    bounds: {
        north: -15.4000,
        south: -15.4300,
        east: 28.3000,
        west: 28.2600
    }
};

// Hide all pages
function hideAllPages() {
    const pages = [
        'landingPage', 'loginPage', 'registerPage',
        'studentDashboard', 'reportForm', 'historyPage', 'profilePage',
        'securityDashboard', 'securityReportForm', 'securityAllReportsPage', 'securityProfilePage',
        'adminDashboard', 'adminReportForm', 'adminAllReportsPage', 'adminProfilePage'
    ];
    pages.forEach(page => {
        const el = document.getElementById(page);
        if (el) el.classList.add('hidden');
    });
}

// ==================== PDF EXPORT FUNCTION ====================
window.exportReports = function(period) {
    getAllReports((reports) => {
        let filteredReports = [];
        const now = new Date();
        
        if (period === 'weekly') {
            const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            filteredReports = reports.filter(r => new Date(r.createdAt) >= oneWeekAgo);
        } else if (period === 'monthly') {
            const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            filteredReports = reports.filter(r => new Date(r.createdAt) >= oneMonthAgo);
        } else {
            filteredReports = reports;
        }
        
        const reportDate = new Date().toLocaleDateString();
        const periodText = period === 'weekly' ? 'Weekly Report' : period === 'monthly' ? 'Monthly Report' : 'Full Report';
        
        let htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>NIPA SHIELD - ${periodText}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    h1 { color: #00FF41; text-align: center; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .report-date { color: #666; text-align: center; margin-bottom: 20px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th { background: #00FF41; color: #0A0A0A; padding: 10px; text-align: left; }
                    td { padding: 8px; border-bottom: 1px solid #ddd; }
                    .status-pending { color: #FF8C00; font-weight: bold; }
                    .status-resolved { color: #00FF41; font-weight: bold; }
                    .footer { text-align: center; margin-top: 30px; color: #999; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>🛡️ NIPA SHIELD - ${periodText}</h1>
                    <div class="report-date">Generated on: ${reportDate}</div>
                </div>
                <h3>Summary</h3>
                <p>Total Reports: ${filteredReports.length}</p>
                <p>Pending: ${filteredReports.filter(r => r.status === 'pending').length}</p>
                <p>Resolved: ${filteredReports.filter(r => r.status === 'resolved').length}</p>
                <h3>Report Details</h3>
                <table>
                    <thead><tr><th>ID</th><th>Date</th><th>Type</th><th>Location</th><th>Status</th><th>Reporter</th></tr></thead>
                    <tbody>
                        ${filteredReports.map(report => `
                            <tr>
                                <td>${report.id}</td>
                                <td>${formatDate(report.date)}</td>
                                <td>${report.title}</td>
                                <td>${report.location}</td>
                                <td class="status-${report.status}">${getStatusText(report.status)}</td>
                                <td>${report.reporter || 'Anonymous'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                <div class="footer">
                    <p>NIPA College - Campus Security System</p>
                    <p>Generated by NIPA SHIELD Admin Panel</p>
                </div>
            </body>
            </html>
        `;
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.print();
        showAlert('Export Ready', `Preparing ${periodText} for printing/saving as PDF`, 'success');
    });
};

// ==================== CAMERA & VIDEO FUNCTIONS ====================

// Take a photo using BACK CAMERA
// ==================== SIMPLE CAMERA & VIDEO FUNCTIONS (WORKS ON ALL PHONES) ====================

// ==================== SIMPLE CAMERA & VIDEO FUNCTIONS (WORKS ON ALL PHONES) ====================
// NOTE: capturedPhoto and capturedVideo are already declared at the top of the file!

// Take photo or video using phone's camera
window.takePhoto = function() {
    // Create a simple modal with two options
    const modalHtml = `
        <div id="cameraModal" class="camera-modal">
            <div class="camera-modal-content">
                <div class="camera-modal-header">
                    <h3>📸 Add Evidence</h3>
                    <button class="camera-close" onclick="closeCameraModal()">✕</button>
                </div>
                <div class="camera-options">
                    <button class="camera-option-btn" onclick="openPhotoCamera()">📷 Take Photo</button>
                    <button class="camera-option-btn" onclick="openVideoCamera()">🎥 Record Video</button>
                </div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
};

// Take a photo using phone's camera
window.openPhotoCamera = function() {
    closeCameraModal();
    
    // Create hidden file input that opens camera
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment'; // This tells phone to use back camera
    
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                capturedPhoto = e.target.result;
                
                // Show preview in report form
                const photoPreview = document.getElementById('photoPreview');
                const photoPlaceholder = document.getElementById('photoPlaceholder');
                const photoImage = document.getElementById('photoImage');
                
                if (photoImage && photoPreview && photoPlaceholder) {
                    photoImage.src = capturedPhoto;
                    photoPreview.style.display = 'block';
                    photoPlaceholder.style.display = 'none';
                }
                showAlert('Photo Added', 'Photo has been added to your report!', 'success');
            };
            reader.readAsDataURL(file);
        }
    };
    
    input.click();
};

// Record a video using phone's camera
window.openVideoCamera = function() {
    closeCameraModal();
    
    // Create hidden file input that opens camera for video
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'video/*';
    input.capture = 'environment'; // This tells phone to use back camera
    
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            capturedVideo = url;
            
            // Show video preview in report form
            const photoPreview = document.getElementById('photoPreview');
            const photoPlaceholder = document.getElementById('photoPlaceholder');
            
            if (photoPreview && photoPlaceholder) {
                photoPreview.innerHTML = `
                    <video src="${url}" controls style="width:100%; border-radius:8px; max-height:200px;"></video>
                    <button type="button" class="remove-photo-btn" onclick="event.stopPropagation(); window.removePhoto()">✕ Remove</button>
                `;
                photoPreview.style.display = 'block';
                photoPlaceholder.style.display = 'none';
            }
            showAlert('Video Added', 'Video has been added to your report!', 'success');
        }
    };
    
    input.click();
};

// Remove captured media
window.removePhoto = function() {
    capturedPhoto = null;
    capturedVideo = null;
    const photoPreview = document.getElementById('photoPreview');
    const photoPlaceholder = document.getElementById('photoPlaceholder');
    
    if (photoPreview && photoPlaceholder) {
        // Reset preview to original state
        photoPreview.innerHTML = `
            <img id="photoImage" src="" alt="Evidence preview">
            <button type="button" class="remove-photo-btn" onclick="event.stopPropagation(); window.removePhoto()">✕ Remove</button>
        `;
        photoPreview.style.display = 'none';
        photoPlaceholder.style.display = 'flex';
    }
    showAlert('Media Removed', 'Photo/Video has been removed.', 'info');
};

// Close camera modal
window.closeCameraModal = function() {
    const modal = document.getElementById('cameraModal');
    if (modal) modal.remove();
};

// Save media to report (already handled in the preview)
window.saveMedia = function() {
    closeCameraModal();
};

// ==================== BUILD THE APP ====================
function buildApp() {
    const app = document.getElementById('app');
    if (!app) return;
    
    const incidentOptions = INCIDENT_TYPES.map(t => `<option value="${t.id}">${t.label}</option>`).join('');
    const urgencyOptions = URGENCY_LEVELS.map(u => `<div class="radio-option ${u.id === 'medium' ? 'selected' : ''}" data-urgency="${u.id}" onclick="window.selectUrgency('${u.id}', this)">${u.label.split(' - ')[0]}</div>`).join('');
    
    app.innerHTML = `
        <!-- LANDING PAGE -->
        <div id="landingPage" class="page">
            <div class="landing-container">
                <div class="landing-logo">🛡️</div>
                <div class="landing-title">NIPA SHIELD</div>
                <div class="landing-subtitle">CAMPUS SECURITY NETWORK</div>
                <div class="landing-buttons">
                    <button class="btn btn-primary" onclick="window.showLogin()">SIGN IN</button>
                    <button class="btn btn-secondary" onclick="window.showRegister()">CREATE ACCOUNT</button>
                </div>
                <div class="footer">NIPA College • Lusaka, Zambia</div>
            </div>
        </div>

        <!-- LOGIN PAGE -->
        <div id="loginPage" class="page hidden">
            <div class="login-container">
                <div class="back-btn" onclick="window.showLanding()">← BACK</div>
                <div class="logo-circle">🛡️</div>
                <div class="login-title">WELCOME BACK</div>
                <div class="form-group"><label>EMAIL</label><input type="email" id="loginEmail" class="form-control" placeholder="student@nipa.ac.zm"></div>
                <div class="form-group"><label>PASSWORD</label><input type="password" id="loginPassword" class="form-control" placeholder="••••••••"></div>
                <button class="btn btn-primary" onclick="window.doLogin()">SIGN IN</button>
                <div class="footer">Demo: student@nipa.ac.zm / student123</div>
            </div>
        </div>

        <!-- REGISTER PAGE -->
        <div id="registerPage" class="page hidden">
            <div class="login-container">
                <div class="back-btn" onclick="window.showLanding()">← BACK</div>
                <div class="login-title">CREATE ACCOUNT</div>
                <div class="form-group"><label>👤 FULL NAME</label><input type="text" id="regName" class="form-control" placeholder="Enter your full name"></div>
                <div class="form-group"><label>🎓 STUDENT NUMBER</label><input type="text" id="regStudentNumber" class="form-control" placeholder="Example: NIPA2024001"></div>
                <div class="form-group"><label>📧 NIPA EMAIL</label><input type="email" id="regEmail" class="form-control" placeholder="NIPA2024001@nipa.ac.zm"></div>
                <div class="form-group"><label>🔒 PASSWORD</label><input type="password" id="regPassword" class="form-control" placeholder="Minimum 6 characters"></div>
                <div class="form-group"><label>📞 PHONE (Optional)</label><input type="tel" id="regPhone" class="form-control" placeholder="+260 97 123 4567"></div>
                <div class="form-group"><label>👔 ROLE</label><select id="regRole" class="form-control"><option value="student">Student (NIPA Student Required)</option><option value="security">Security Guard</option><option value="admin">Admin</option></select></div>
                <button class="btn btn-primary" onclick="window.doRegister()">REGISTER</button>
            </div>
        </div>

        <!-- STUDENT DASHBOARD -->
        <!-- STUDENT DASHBOARD -->
        <div id="studentDashboard" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header" style="flex-shrink:0;">
                <div class="header-row">
                    <div class="logo">🛡️ NIPA SHIELD</div>
                    <button class="btn btn-danger btn-small" onclick="window.doLogout()">EXIT</button>
                </div>
                <div class="user-welcome">Welcome, <span id="studentName"></span>!</div>
            </div>
            <div class="scroll-content" style="flex:1; overflow-y:auto; -webkit-overflow-scrolling:touch;">
                <button class="sos-btn" onclick="window.handleSOS()"><h2>🚨 SOS</h2><p>TAP FOR EMERGENCY</p></button>
                <div class="stats-row">
                    <div class="stat-card filter-btn" id="filter-all" onclick="window.filterReports('all')"><div class="stat-number" id="statTotal">0</div><div class="stat-label">TOTAL</div></div>
                    <div class="stat-card filter-btn" id="filter-pending" onclick="window.filterReports('pending')"><div class="stat-number" id="statPending">0</div><div class="stat-label">PENDING</div></div>
                    <div class="stat-card filter-btn" id="filter-resolved" onclick="window.filterReports('resolved')"><div class="stat-number" id="statResolved">0</div><div class="stat-label">RESOLVED</div></div>
                </div>
                <div class="menu-grid">
                    <div class="menu-item green" onclick="window.showReportForm()"><span>📝</span><p>REPORT</p></div>
                    <div class="menu-item" onclick="window.showHistory()"><span>📋</span><p>HISTORY</p></div>
                    <div class="menu-item" onclick="window.showProfile()"><span>👤</span><p>PROFILE</p></div>
                </div>
                <div class="section-header"><h3>📊 RECENT REPORTS</h3></div>
                <div id="recentReportsList"></div>
                <!-- Add extra space at bottom so content doesn't get cut off -->
                <div style="height: 20px;"></div>
            </div>
            <div class="bottom-nav">
                <div class="nav-item active" onclick="window.showStudentDashboard()"><span>🏠</span><p>HOME</p></div>
                <div class="nav-item" onclick="window.showReportForm()"><span>📝</span><p>REPORT</p></div>
                <div class="nav-item" onclick="window.showHistory()"><span>📋</span><p>HISTORY</p></div>
                <div class="nav-item" onclick="window.showProfile()"><span>👤</span><p>PROFILE</p></div>
            </div>
        </div>

        <!-- STUDENT REPORT FORM -->
        <div id="reportForm" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header"><div class="back-btn" onclick="window.showStudentDashboard()">← BACK</div><h1>REPORT INCIDENT</h1></div>
            <div class="scroll-content" style="flex:1; overflow-y:auto; padding-bottom:20px;">
                <div class="form-group"><label>📌 INCIDENT TYPE</label><select id="reportType" class="form-control">${incidentOptions}</select></div>
                <div class="form-group"><label>⚠️ URGENCY</label><div class="radio-group" id="urgencyGroup">${urgencyOptions}</div></div>
                <div class="form-group"><label>📍 LOCATION</label><select id="reportLocationSelect" class="form-control" onchange="window.onLocationChange()"><option value="">-- Select a location --</option>${NIPA_LOCATIONS.map(loc => `<option value="${loc.name}">${loc.name} (${loc.building})</option>`).join('')}</select></div>
                <div class="form-group" id="roomNumberGroup" style="display:none;"><label>🚪 ROOM / OFFICE NUMBER (Optional)</label><input type="text" id="reportRoomNumber" class="form-control" placeholder="Example: Room 201, Lab 3, Office 5"></div>
                <div class="form-group"><label>📝 DESCRIPTION</label><textarea id="reportDesc" class="form-control" rows="4" placeholder="Describe what happened..."></textarea></div>
                <div class="form-group"><label>📎 ADDITIONAL DETAILS (Optional)</label><input type="text" id="reportDetails" class="form-control" placeholder="Building color, nearby landmarks, etc."></div>
                <div class="form-group">
                    <label>📸 ATTACH EVIDENCE (Photo or Video)</label>
                    <div class="photo-upload-area" onclick="window.takePhoto()">
                        <div id="photoPreview" class="photo-preview" style="display:none;"><img id="photoImage" src="" alt="Evidence preview"><button type="button" class="remove-photo-btn" onclick="event.stopPropagation(); window.removePhoto()">✕ Remove</button></div>
                        <div id="photoPlaceholder" class="photo-placeholder"><span>📷🎥</span><p>Tap to take photo or record video</p></div>
                    </div>
                </div>
                <div class="form-group"><label class="checkbox-label"><input type="checkbox" id="reportAnonymous"><span>🔒 Report anonymously</span></label></div>
                <button class="btn btn-primary" onclick="window.submitReport()">🚨 SUBMIT REPORT</button>
            </div>
        </div>

        <!-- HISTORY PAGE -->
        <div id="historyPage" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header"><div class="back-btn" onclick="window.showStudentDashboard()">← BACK</div><h1>MY REPORTS</h1></div>
            <div class="scroll-content"><div class="recent-section" style="max-height: none; flex: 1;"><h3>📋 ALL REPORTS</h3><div class="recent-scroll" id="historyList" style="max-height: 500px; overflow-y: auto;"></div></div></div>
            <div class="bottom-nav"><div class="nav-item" onclick="window.showStudentDashboard()"><span>🏠</span><p>HOME</p></div><div class="nav-item" onclick="window.showReportForm()"><span>📝</span><p>REPORT</p></div><div class="nav-item active" onclick="window.showHistory()"><span>📋</span><p>HISTORY</p></div><div class="nav-item" onclick="window.showProfile()"><span>👤</span><p>PROFILE</p></div></div>
        </div>

        <!-- STUDENT PROFILE PAGE -->
        <div id="profilePage" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header"><div class="back-btn" onclick="window.showStudentDashboard()">← BACK</div><h1>MY PROFILE</h1></div>
            <div class="scroll-content">
                <div class="user-avatar">👨‍🎓</div>
                <h2 id="profileNameDisplay" style="text-align:center; color:var(--accent-primary);"></h2>
                <div class="form-group"><label>FULL NAME</label><input type="text" id="profileName" class="form-control"></div>
                <div class="form-group"><label>EMAIL</label><input type="email" id="profileEmail" class="form-control" readonly></div>
                <div class="form-group"><label>PHONE</label><input type="tel" id="profilePhone" class="form-control"></div>
                <div class="settings-section"><div class="settings-title">🎨 APPEARANCE</div><div class="theme-option" onclick="window.toggleTheme()"><div class="theme-option-left"><span class="theme-icon">🌓</span><div class="theme-option-text"><div class="theme-option-title">Dark / Light Mode</div><div class="theme-option-desc">Switch between dark and light theme</div></div></div><div class="theme-toggle-switch"><span class="theme-status" id="themeStatusText">Dark Mode</span><span class="theme-arrow">→</span></div></div></div>
                <button class="btn btn-primary" onclick="window.updateProfile()">SAVE CHANGES</button>
                <button class="btn btn-danger" onclick="window.doLogout()">SIGN OUT</button>
            </div>
        </div>

        <!-- SECURITY DASHBOARD -->
        <!-- SECURITY DASHBOARD -->
        <div id="securityDashboard" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header" style="flex-shrink:0;">
                <div class="header-row">
                    <div class="logo">👮 SECURITY OPS</div>
                    <button class="btn btn-danger btn-small" onclick="window.doLogout()">EXIT</button>
                </div>
                <div class="user-welcome">Officer, <span id="securityName"></span></div>
            </div>
            <div class="scroll-content" style="flex:1; overflow-y:auto; -webkit-overflow-scrolling:touch;">
                <div class="stats-row">
                    <div class="stat-card"><div class="stat-number" id="secTotal">0</div><div class="stat-label">TOTAL</div></div>
                    <div class="stat-card"><div class="stat-number" id="secPending">0</div><div class="stat-label">PENDING</div></div>
                    <div class="stat-card"><div class="stat-number" id="secResolved">0</div><div class="stat-label">RESOLVED</div></div>
                </div>
                <div class="section-header"><h3>⚠️ PENDING REPORTS</h3></div>
                <div id="pendingReportsList"></div>
                <div class="section-header"><h3>📋 ALL REPORTS</h3></div>
                <div id="securityAllReportsList"></div>
                <div style="height: 20px;"></div>
            </div>
            <div class="bottom-nav">
                <div class="nav-item active" onclick="window.showSecurityDashboard()"><span>🏠</span><p>DASHBOARD</p></div>
                <div class="nav-item" onclick="window.showSecurityProfile()"><span>👤</span><p>PROFILE</p></div>
            </div>
        </div>

        <!-- SECURITY PROFILE PAGE -->
        <div id="securityProfilePage" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header"><div class="back-btn" onclick="window.showSecurityDashboard()">← BACK</div><h1>MY PROFILE</h1></div>
            <div class="scroll-content">
                <div class="user-avatar" style="background: linear-gradient(135deg, #00BFFF, #0099CC);">👮</div>
                <h2 id="secProfileName" style="text-align:center; color:#00BFFF;"></h2>
                <div class="form-group"><label>FULL NAME</label><input type="text" id="secEditName" class="form-control"></div>
                <div class="form-group"><label>EMAIL</label><input type="email" id="secEditEmail" class="form-control" readonly></div>
                <div class="form-group"><label>BADGE NUMBER</label><input type="text" id="secBadge" class="form-control" readonly></div>
                <div class="form-group"><label>PHONE</label><input type="tel" id="secEditPhone" class="form-control"></div>
                <div class="settings-section"><div class="settings-title">🎨 APPEARANCE</div><div class="theme-option" onclick="window.toggleTheme()"><div class="theme-option-left"><span class="theme-icon">🌓</span><div class="theme-option-text"><div class="theme-option-title">Dark / Light Mode</div><div class="theme-option-desc">Switch between dark and light theme</div></div></div><div class="theme-toggle-switch"><span class="theme-status" id="themeStatusText">Dark Mode</span><span class="theme-arrow">→</span></div></div></div>
                <button class="btn btn-primary" onclick="window.updateSecurityProfile()">SAVE CHANGES</button>
                <button class="btn btn-danger" onclick="window.doLogout()">SIGN OUT</button>
            </div>
        </div>

        <!-- ADMIN DASHBOARD -->
        <!-- ADMIN DASHBOARD -->
        <div id="adminDashboard" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header" style="flex-shrink:0;">
                <div class="header-row">
                    <div class="logo">👑 ADMIN PANEL</div>
                    <button class="btn btn-danger btn-small" onclick="window.doLogout()">EXIT</button>
                </div>
                <div class="user-welcome">Welcome, <span id="adminName"></span></div>
            </div>
            <div class="scroll-content" style="flex:1; overflow-y:auto; -webkit-overflow-scrolling:touch;">
                <div class="stats-row">
                    <div class="stat-card"><div class="stat-number" id="adminTotal">0</div><div class="stat-label">TOTAL</div></div>
                    <div class="stat-card"><div class="stat-number" id="adminPending">0</div><div class="stat-label">PENDING</div></div>
                    <div class="stat-card"><div class="stat-number" id="adminResolved">0</div><div class="stat-label">RESOLVED</div></div>
                </div>
                <div class="stats-row">
                    <div class="stat-card"><div class="stat-number" id="adminUserCount">0</div><div class="stat-label">USERS</div></div>
                    <div class="stat-card"><div class="stat-number" id="adminSecurityCount">0</div><div class="stat-label">SECURITY</div></div>
                    <div class="stat-card"><div class="stat-number" id="adminStudentCount">0</div><div class="stat-label">STUDENTS</div></div>
                </div>
                <div class="export-section">
                    <div class="settings-title">📊 EXPORT REPORTS</div>
                    <div class="export-buttons">
                        <button class="btn btn-primary" onclick="window.exportReports('weekly')">📅 THIS WEEK</button>
                        <button class="btn btn-primary" onclick="window.exportReports('monthly')">📅 THIS MONTH</button>
                        <button class="btn btn-primary" onclick="window.exportReports('all')">📋 ALL REPORTS</button>
                    </div>
                </div>
                <div class="section-header"><h3>📋 RESOLVED REPORTS</h3></div>
                <div id="adminAllReportsList"></div>
                <div style="height: 20px;"></div>
            </div>
            <div class="bottom-nav">
                <div class="nav-item active" onclick="window.showAdminDashboard()"><span>🏠</span><p>DASHBOARD</p></div>
                <div class="nav-item" onclick="window.showAdminProfile()"><span>👤</span><p>PROFILE</p></div>
            </div>
        </div>

        <!-- ADMIN PROFILE PAGE -->
        <div id="adminProfilePage" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header"><div class="back-btn" onclick="window.showAdminDashboard()">← BACK</div><h1>MY PROFILE</h1></div>
            <div class="scroll-content">
                <div class="user-avatar" style="background: linear-gradient(135deg, #FF8C00, #E67E00);">👑</div>
                <h2 id="adminProfileName" style="text-align:center; color:#FF8C00;"></h2>
                <div class="form-group"><label>FULL NAME</label><input type="text" id="adminEditName" class="form-control"></div>
                <div class="form-group"><label>EMAIL</label><input type="email" id="adminEditEmail" class="form-control" readonly></div>
                <div class="form-group"><label>PHONE</label><input type="tel" id="adminEditPhone" class="form-control"></div>
                <div class="settings-section"><div class="settings-title">🎨 APPEARANCE</div><div class="theme-option" onclick="window.toggleTheme()"><div class="theme-option-left"><span class="theme-icon">🌓</span><div class="theme-option-text"><div class="theme-option-title">Dark / Light Mode</div><div class="theme-option-desc">Switch between dark and light theme</div></div></div><div class="theme-toggle-switch"><span class="theme-status" id="themeStatusText">Dark Mode</span><span class="theme-arrow">→</span></div></div></div>
                <button class="btn btn-primary" onclick="window.updateAdminProfile()">SAVE CHANGES</button>
                <button class="btn btn-danger" onclick="window.doLogout()">SIGN OUT</button>
            </div>
        </div>
    `;
}

// ==================== HELPER FUNCTIONS ====================
window.selectUrgency = function(level, element) {
    selectedUrgency = level;
    const group = document.getElementById('urgencyGroup');
    if (group) {
        group.querySelectorAll('.radio-option').forEach(opt => opt.classList.remove('selected'));
        element.classList.add('selected');
    }
};

window.onLocationChange = function() {
    const locationSelect = document.getElementById('reportLocationSelect');
    const roomNumberGroup = document.getElementById('roomNumberGroup');
    const selectedOption = locationSelect.options[locationSelect.selectedIndex];
    const selectedText = selectedOption ? selectedOption.text : '';
    const buildingsWithRooms = ['BLOCK A', 'BLOCK B', 'BLOCK C', 'BLOCK D', 'Ethopia', 'Uganda', 'Tanzania', 'China', 'Botswana', 'Kenya', 'Nigeria', 'France', 'Old Building'];
    const shouldShowRoom = buildingsWithRooms.some(building => selectedText.includes(building));
    
    if (shouldShowRoom) {
        roomNumberGroup.style.display = 'block';
        const roomHint = document.getElementById('roomRangeHint');
        if (!roomHint) {
            const hint = document.createElement('div');
            hint.id = 'roomRangeHint';
            hint.style.fontSize = '11px';
            hint.style.color = '#FFD700';
            hint.style.marginTop = '5px';
            roomNumberGroup.appendChild(hint);
        }
        const roomHintDiv = document.getElementById('roomRangeHint');
        if (selectedText.includes('BLOCK')) roomHintDiv.innerHTML = '📌 Room numbers 1-60 available';
        else if (selectedText.includes('Old Building')) roomHintDiv.innerHTML = '📌 Room numbers 1-14 available';
        else roomHintDiv.innerHTML = '📌 Room numbers 1-10 available';
    } else {
        roomNumberGroup.style.display = 'none';
    }
};

function getFullLocation() {
    const locationSelect = document.getElementById('reportLocationSelect');
    const roomNumber = document.getElementById('reportRoomNumber').value.trim();
    const details = document.getElementById('reportDetails').value.trim();
    let fullLocation = locationSelect.value;
    if (roomNumber) fullLocation += `, ${roomNumber}`;
    if (details) fullLocation += ` (${details})`;
    return fullLocation;
}

function getCurrentLocationForReport() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) { reject('Geolocation not supported'); return; }
        navigator.geolocation.getCurrentPosition(
            (position) => { resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude }); },
            (error) => { reject(error.message); },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    });
}

// ==================== AUTHENTICATION ====================
window.showLanding = function() { hideAllPages(); document.getElementById('landingPage').classList.remove('hidden'); };
window.showLogin = function() { hideAllPages(); document.getElementById('loginPage').classList.remove('hidden'); document.getElementById('loginEmail').value = ''; document.getElementById('loginPassword').value = ''; };
window.showRegister = function() { hideAllPages(); document.getElementById('registerPage').classList.remove('hidden'); };

window.doLogin = async function() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    if (!email || !password) { showAlert('Error', 'Please enter both email and password', 'error'); return; }
    const result = await authenticateUser(email, password);
    if (result.success) {
        setCurrentUser(result.user);
        CURRENT_USER = result.user;
        showAlert('Success', `Welcome ${CURRENT_USER.name}!`, 'success');
        if (CURRENT_USER.role === 'student') window.showStudentDashboard();
        else if (CURRENT_USER.role === 'security') window.showSecurityDashboard();
        else if (CURRENT_USER.role === 'admin') window.showAdminDashboard();
    } else { showAlert('Login Failed', result.message, 'error'); }
};

window.doRegister = async function() {
    const name = document.getElementById('regName').value.trim();
    const studentNumber = document.getElementById('regStudentNumber').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const phone = document.getElementById('regPhone').value.trim();
    const role = document.getElementById('regRole').value;
    if (!name || !studentNumber || !email || !password) { showAlert('Error', 'Please fill all required fields', 'error'); return; }
    if (password.length < 6) { showAlert('Error', 'Password must be at least 6 characters', 'error'); return; }
    if (role === 'student') {
        if (!email.endsWith('@nipa.ac.zm')) { showAlert('Verification Failed', '❌ You must use your NIPA email address ending with @nipa.ac.zm', 'error'); return; }
        const emailPrefix = email.split('@')[0];
        if (studentNumber.toLowerCase() !== emailPrefix.toLowerCase()) { showAlert('Verification Failed', '❌ Your Student Number and Email do not match!', 'error'); return; }
        const verification = verifyStudent(studentNumber, email);
        if (!verification.verified) { showAlert('Verification Failed', `❌ ${verification.message}`, 'error'); return; }
        showAlert('✅ Verified', `Welcome verified NIPA student: ${verification.student.name}!`, 'success');
    }
    const userData = { name, email, password, role, phone: phone || '', studentNumber: studentNumber, isVerified: role === 'student' };
    if (role === 'student') { userData.studentId = studentNumber; userData.isVerified = true; }
    if (role === 'security') { userData.badgeNumber = 'SEC' + Math.floor(Math.random() * 1000); }
    const result = await registerUser(userData);
    if (result.success) { showAlert('Success', 'Account created! Please login.', 'success'); window.showLogin(); } 
    else { showAlert('Registration Failed', result.message, 'error'); }
};

window.doLogout = function() {
    showConfirm('Are you sure you want to sign out?', () => {
        clearCurrentUser();
        CURRENT_USER = null;
        showAlert('Signed Out', 'You have been signed out.', 'success');
        window.showLanding();
    });
};

// ==================== STUDENT FUNCTIONS ====================
window.showStudentDashboard = function() {
    hideAllPages();
    document.getElementById('studentDashboard').classList.remove('hidden');
    document.getElementById('studentName').textContent = CURRENT_USER.name;
    currentReportFilter = 'all';
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active-filter'));
    const allBtn = document.getElementById('filter-all');
    if (allBtn) allBtn.classList.add('active-filter');
    refreshStudentReports();
};

function refreshStudentReports() {
    getReportsByUser(CURRENT_USER.id, (reports) => {
        let filteredReports = reports;
        if (currentReportFilter === 'pending') filteredReports = reports.filter(r => r.status === 'pending');
        else if (currentReportFilter === 'resolved') filteredReports = reports.filter(r => r.status === 'resolved');
        document.getElementById('statTotal').textContent = reports.length;
        document.getElementById('statPending').textContent = reports.filter(r => r.status === 'pending').length;
        document.getElementById('statResolved').textContent = reports.filter(r => r.status === 'resolved').length;
        const recentDiv = document.getElementById('recentReportsList');
        if (filteredReports.length === 0) { recentDiv.innerHTML = '<div class="empty-state"><span>📭</span><p>No reports found</p></div>'; }
        else {
            recentDiv.innerHTML = filteredReports.slice(0, 10).map(report => `
                <div class="report-card" onclick="window.viewReportDetail('${report.id}')">
                    <div class="report-header"><span class="report-title">${report.title}</span><span class="report-date">${formatDate(report.date)}</span></div>
                    <div class="report-location">📍 ${report.location}</div>
                    <div><span class="badge ${getStatusBadgeClass(report.status)}">${getStatusText(report.status)}</span></div>
                    ${report.feedback ? `<div class="feedback-note">💬 ${report.feedback}</div>` : ''}
                </div>
            `).join('');
        }
    });
}

window.showReportForm = function() {
    hideAllPages();
    document.getElementById('reportForm').classList.remove('hidden');
    document.getElementById('reportDesc').value = '';
    document.getElementById('reportRoomNumber').value = '';
    document.getElementById('reportDetails').value = '';
    document.getElementById('reportLocationSelect').value = '';
    document.getElementById('roomNumberGroup').style.display = 'none';
};

window.submitReport = async function() {
    const type = document.getElementById('reportType').value;
    const description = document.getElementById('reportDesc').value.trim();
    const location = getFullLocation();
    
    if (!type) { showAlert('Error', 'Select incident type', 'error'); return; }
    if (!description || description.length < 5) { showAlert('Error', 'Describe incident (min 5 chars)', 'error'); return; }
    if (!location || location === '-- Select a location --') { showAlert('Error', 'Select a location', 'error'); return; }
    
    const typeData = INCIDENT_TYPES.find(t => t.id === type);
    const urgencyData = URGENCY_LEVELS.find(u => u.id === selectedUrgency);
    const studentPhone = CURRENT_USER.phone || 'Not provided';
    
    const newReport = {
        userId: CURRENT_USER.id,
        title: `${typeData.icon} ${typeData.label.split(' ')[0]} - ${location.split(',')[0]}`,
        description: description,
        location: location,
        urgency: urgencyData.label.split(' - ')[0],
        reporter: CURRENT_USER.name,
        reporterPhone: studentPhone,
        isAnonymous: document.getElementById('reportAnonymous')?.checked || false,
        building: document.getElementById('reportLocationSelect').options[document.getElementById('reportLocationSelect').selectedIndex]?.text || '',
        roomNumber: document.getElementById('reportRoomNumber').value || '',
        photo: capturedPhoto || null,
        video: capturedVideo || null  // ← SAVE VIDEO TOO!
    };
    
    const added = await addReport(newReport);
    if (added) {
        // Reset media after submission
        capturedPhoto = null;
        capturedVideo = null;
        const photoPreview = document.getElementById('photoPreview');
        const photoPlaceholder = document.getElementById('photoPlaceholder');
        if (photoPreview && photoPlaceholder) {
            photoPreview.innerHTML = `
                <img id="photoImage" src="" alt="Evidence preview">
                <button type="button" class="remove-photo-btn" onclick="event.stopPropagation(); window.removePhoto()">✕ Remove</button>
            `;
            photoPreview.style.display = 'none';
            photoPlaceholder.style.display = 'flex';
        }
        
        showAlert('Success', 'Report submitted! Security notified.', 'success');
        window.showStudentDashboard();
    } else {
        showAlert('Error', 'Failed to submit', 'error');
    }
};

window.showHistory = function() {
    hideAllPages();
    document.getElementById('historyPage').classList.remove('hidden');
    getReportsByUser(CURRENT_USER.id, (reports) => {
        const historyDiv = document.getElementById('historyList');
        if (reports.length === 0) { historyDiv.innerHTML = '<div class="empty-state"><span>📭</span><p>No reports</p></div>'; }
        else {
            historyDiv.innerHTML = reports.map(report => `
                <div class="report-card" onclick="window.viewReportDetail('${report.id}')">
                    <div class="report-header"><span class="report-title">${report.title}</span><span class="report-date">${formatDate(report.date)}</span></div>
                    <div class="report-location">📍 ${report.location}</div>
                    <div class="report-desc">${report.description.substring(0, 80)}...</div>
                    <div><span class="badge ${getStatusBadgeClass(report.status)}">${getStatusText(report.status)}</span></div>
                    ${report.feedback ? `<div class="feedback-note">💬 ${report.feedback}</div>` : ''}
                </div>
            `).join('');
        }
    });
};

window.showProfile = function() {
    hideAllPages();
    document.getElementById('profilePage').classList.remove('hidden');
    document.getElementById('profileNameDisplay').textContent = CURRENT_USER.name;
    document.getElementById('profileName').value = CURRENT_USER.name || '';
    document.getElementById('profileEmail').value = CURRENT_USER.email || '';
    document.getElementById('profilePhone').value = CURRENT_USER.phone || '';
};

window.updateProfile = async function() {
    const success = await updateUserProfile(CURRENT_USER.id, { name: document.getElementById('profileName').value, phone: document.getElementById('profilePhone').value });
    if (success) { showAlert('Success', 'Profile updated!', 'success'); CURRENT_USER.name = document.getElementById('profileName').value; setCurrentUser(CURRENT_USER); window.showProfile(); }
};

window.viewReportDetail = function(reportId) {
    getAllReports((reports) => {
        const report = reports.find(r => r.id === reportId);
        if (report) { showAlert('Report Details', `${report.title}\n\n📅 ${formatDate(report.date)}\n📍 ${report.location}\n📊 ${getStatusText(report.status)}\n⚠️ ${report.urgency}\n\n📝 ${report.description}\n\n${report.feedback ? `💬 Feedback: ${report.feedback}` : 'No feedback yet'}`, 'info'); }
    });
};

window.handleSOS = async function() {
    const sosReport = { userId: CURRENT_USER.id, title: '🚨 SOS EMERGENCY', description: 'SOS ALERT! Immediate assistance required.', location: 'Current Location', urgency: 'Critical', reporter: CURRENT_USER.name };
    await addReport(sosReport);
    showAlert('🚨 EMERGENCY', 'Alert sent! Help is on the way!', 'error');
    window.showStudentDashboard();
};

// ==================== LOCATION FUNCTIONS ====================
window.useCurrentLocation = async function() {
    try {
        showAlert('Getting Location', 'Please wait...', 'info');
        const position = await getCurrentLocationForReport();
        const lat = position.latitude;
        const lng = position.longitude;
        const locationSelect = document.getElementById('reportLocationSelect');
        locationSelect.value = 'other';
        const latFixed = lat.toFixed(6);
        const lngFixed = lng.toFixed(6);
        const locationInput = document.getElementById('reportDetails');
        locationInput.value = `GPS: ${latFixed}, ${lngFixed}`;
        showAlert('📍 Location Added', `Coordinates added to additional details.\n\nLatitude: ${latFixed}\nLongitude: ${lngFixed}`, 'success');
    } catch (error) { console.error("Location error:", error); showAlert('Location Error', 'Could not get your location. Please select from dropdown.', 'error'); }
};

window.showReportOnMap = function(latitude, longitude, title) {
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
};

// ==================== SECURITY FUNCTIONS ====================
window.showSecurityDashboard = function() {
    hideAllPages();
    document.getElementById('securityDashboard').classList.remove('hidden');
    document.getElementById('securityName').textContent = CURRENT_USER.name;
    startListeningForAlerts((reports) => {
        document.getElementById('secTotal').textContent = reports.length;
        document.getElementById('secPending').textContent = reports.filter(r => r.status === 'pending').length;
        document.getElementById('secResolved').textContent = reports.filter(r => r.status === 'resolved').length;
        const pending = reports.filter(r => r.status === 'pending');
        const pendingDiv = document.getElementById('pendingReportsList');
        if (pending.length === 0) { pendingDiv.innerHTML = '<div class="empty-state"><span>✅</span><p>No pending reports</p></div>'; }
        else {
            pendingDiv.innerHTML = pending.map(report => `
                <div class="report-card">
                    <div class="report-header"><span class="report-title">${report.title}</span><span class="report-date">${formatDate(report.date)}</span></div>
                    <div class="report-location">📍 ${report.location}</div>
                    <div class="report-desc">${report.description.substring(0, 60)}...</div>
                    <div class="action-buttons"><input type="text" id="feedback-${report.id}" class="form-control" placeholder="Add feedback..." style="flex:2;"><button class="btn btn-small" style="background:#00FF41;" onclick="window.resolveReport('${report.id}', document.getElementById('feedback-${report.id}').value)">✓ RESOLVE</button></div>
                </div>
            `).join('');
        }
        const allDiv = document.getElementById('securityAllReportsList');
        allDiv.innerHTML = reports.map(report => `
            <div class="report-card">
                <div class="report-header"><span class="report-title">${report.title}</span><span class="report-date">${formatDate(report.date)}</span></div>
                <div class="report-location">📍 ${report.location}</div>
                <div><span class="badge ${getStatusBadgeClass(report.status)}">${getStatusText(report.status)}</span></div>
                ${report.feedback ? `<div class="feedback-note">💬 ${report.feedback}</div>` : ''}
                <button class="btn btn-small btn-outline" onclick="window.viewReportDetail('${report.id}')">VIEW</button>
            </div>
        `).join('');
    });
};

window.resolveReport = async function(reportId, feedback) {
    await updateReportStatus(reportId, 'resolved', feedback);
    showAlert('Success', 'Report resolved with feedback!', 'success');
    window.showSecurityDashboard();
};

window.showSecurityProfile = function() {
    hideAllPages();
    document.getElementById('securityProfilePage').classList.remove('hidden');
    document.getElementById('secProfileName').textContent = CURRENT_USER.name;
    document.getElementById('secEditName').value = CURRENT_USER.name || '';
    document.getElementById('secEditEmail').value = CURRENT_USER.email || '';
    document.getElementById('secBadge').value = CURRENT_USER.badgeNumber || 'SEC001';
    document.getElementById('secEditPhone').value = CURRENT_USER.phone || '';
};

window.updateSecurityProfile = async function() {
    await updateUserProfile(CURRENT_USER.id, { name: document.getElementById('secEditName').value, phone: document.getElementById('secEditPhone').value });
    showAlert('Success', 'Profile updated!', 'success');
    window.showSecurityProfile();
};

// ==================== ADMIN FUNCTIONS ====================
window.showAdminDashboard = function() {
    hideAllPages();
    document.getElementById('adminDashboard').classList.remove('hidden');
    document.getElementById('adminName').textContent = CURRENT_USER.name;
    getAllStats((stats) => {
        document.getElementById('adminTotal').textContent = stats.totalReports;
        document.getElementById('adminPending').textContent = stats.pendingReports;
        document.getElementById('adminResolved').textContent = stats.resolvedReports;
        document.getElementById('adminUserCount').textContent = stats.totalUsers;
        document.getElementById('adminSecurityCount').textContent = stats.securityCount;
        document.getElementById('adminStudentCount').textContent = stats.studentCount;
    });
    getAllReports((reports) => {
        const resolvedReports = reports.filter(r => r.status === 'resolved');
        const allDiv = document.getElementById('adminAllReportsList');
        if (allDiv) {
            if (resolvedReports.length === 0) { allDiv.innerHTML = '<div class="empty-state"><span>✅</span><p>No resolved reports yet</p></div>'; }
            else {
                allDiv.innerHTML = resolvedReports.map(report => `
                    <div class="report-card">
                        <div class="report-header"><span class="report-title">${report.title}</span><span class="report-date">${formatDate(report.date)}</span></div>
                        <div class="report-location">📍 ${report.location}</div>
                        <div><span class="badge badge-resolved">RESOLVED</span></div>
                        ${report.feedback ? `<div class="feedback-note">💬 ${report.feedback}</div>` : ''}
                        <div class="action-buttons"><button class="btn btn-small btn-outline" onclick="window.viewReportDetail('${report.id}')">VIEW</button><button class="btn btn-small btn-danger" onclick="window.deleteReportAction('${report.id}')">DELETE</button></div>
                    </div>
                `).join('');
            }
        }
    });
};

window.deleteReportAction = async function(reportId) {
    showConfirm('Delete this report?', async () => { await deleteReport(reportId); showAlert('Deleted', 'Report deleted!', 'success'); window.showAdminDashboard(); });
};

window.showAdminProfile = function() {
    hideAllPages();
    document.getElementById('adminProfilePage').classList.remove('hidden');
    document.getElementById('adminProfileName').textContent = CURRENT_USER.name;
    document.getElementById('adminEditName').value = CURRENT_USER.name || '';
    document.getElementById('adminEditEmail').value = CURRENT_USER.email || '';
    document.getElementById('adminEditPhone').value = CURRENT_USER.phone || '';
};

window.updateAdminProfile = async function() {
    await updateUserProfile(CURRENT_USER.id, { name: document.getElementById('adminEditName').value, phone: document.getElementById('adminEditPhone').value });
    showAlert('Success', 'Profile updated!', 'success');
    window.showAdminProfile();
};

// ==================== FILTER FUNCTIONS ====================
window.filterReports = function(filterType) {
    currentReportFilter = filterType;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active-filter'));
    const activeBtn = document.getElementById(`filter-${filterType}`);
    if (activeBtn) activeBtn.classList.add('active-filter');
    if (CURRENT_USER.role === 'student') refreshStudentReports();
};

// ==================== PHONE CALL FUNCTIONS ====================
window.answerCall = async function(reportId) {
    console.log("📞 CALL ANSWERED!", reportId);
    if (window.ringingInterval) { clearInterval(window.ringingInterval); window.ringingInterval = null; }
    const modal = document.getElementById('incomingCallModal');
    if (modal) modal.remove();
    const responseOptions = [
        "✅ Security has been notified. An officer is on the way. Please stay calm and stay safe.",
        "✅ Thank you for reporting. Security is aware and responding. Find a safe place nearby.",
        "✅ Your report has been received. Security personnel have been dispatched to your location.",
        "✅ Help is on the way. Please remain where you are if it's safe. Security will find you.",
        "✅ Report acknowledged. Security is investigating. We will update you shortly."
    ];
    let responseMessage = prompt("Choose response for student (or type your own):\n\n1. " + responseOptions[0] + "\n\n2. " + responseOptions[1] + "\n\n3. " + responseOptions[2] + "\n\n4. " + responseOptions[3] + "\n\n5. " + responseOptions[4] + "\n\nOr type your custom message:", responseOptions[0]);
    if (responseMessage === null) responseMessage = "Security has been notified. Please stay safe.";
    if (responseMessage === "1") responseMessage = responseOptions[0];
    else if (responseMessage === "2") responseMessage = responseOptions[1];
    else if (responseMessage === "3") responseMessage = responseOptions[2];
    else if (responseMessage === "4") responseMessage = responseOptions[3];
    else if (responseMessage === "5") responseMessage = responseOptions[4];
    await updateReportStatus(reportId, 'resolved', responseMessage);
    showAlert('✅ Report Resolved', `Response sent to student: ${responseMessage}`, 'success');
    if (CURRENT_USER && CURRENT_USER.role === 'security') window.showSecurityDashboard();
};

window.declineCall = function() {
    console.log("📞 CALL DECLINED");
    const modal = document.getElementById('incomingCallModal');
    if (modal) modal.remove();
    if (window.ringInterval) clearInterval(window.ringInterval);
    showAlert('Call Declined', 'The report is still pending. You can view it in the dashboard.', 'info');
};

// ==================== RESPONSE FUNCTIONS FOR SECURITY ====================
window.sendResponseToStudent = async function(reportId, message) {
    console.log("📨 Sending response to student:", message);
    await updateReportStatus(reportId, 'resolved', message);
    const modal = document.getElementById('incomingCallModal');
    if (modal) modal.remove();
    if (window.ringingInterval) { clearInterval(window.ringingInterval); window.ringingInterval = null; }
    showAlert('✅ Response Sent', `Your response has been sent to the student:\n\n${message}`, 'success');
    if (CURRENT_USER && CURRENT_USER.role === 'security') window.showSecurityDashboard();
};

window.sendCustomResponse = async function(reportId) {
    const customMessage = document.getElementById('customResponseText').value.trim();
    if (!customMessage) { showAlert('Error', 'Please type a message before sending', 'error'); return; }
    console.log("📨 Sending custom response:", customMessage);
    await updateReportStatus(reportId, 'resolved', customMessage);
    const modal = document.getElementById('incomingCallModal');
    if (modal) modal.remove();
    if (window.ringingInterval) { clearInterval(window.ringingInterval); window.ringingInterval = null; }
    showAlert('✅ Custom Response Sent', `Your response has been sent to the student:\n\n${customMessage}`, 'success');
    if (CURRENT_USER && CURRENT_USER.role === 'security') window.showSecurityDashboard();
};

// View full screen photo
window.viewFullPhoto = function(photoData) {
    const modalHtml = `<div id="photoModal" class="photo-modal" onclick="closePhotoModal()"><div class="photo-modal-content"><img src="${photoData}" alt="Full size incident photo"><button class="photo-modal-close" onclick="closePhotoModal()">✕ CLOSE</button></div></div>`;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
};

function closePhotoModal() { const modal = document.getElementById('photoModal'); if (modal) modal.remove(); }
window.closePhotoModal = closePhotoModal;

// ==================== THEME TOGGLE FUNCTIONS ====================
function updateThemeStatusText() {
    const isLightMode = document.body.classList.contains('light-mode');
    document.querySelectorAll('#themeStatusText').forEach(el => { el.textContent = isLightMode ? 'Light Mode' : 'Dark Mode'; });
}

function loadThemePreference() {
    const savedTheme = localStorage.getItem('nipa_theme');
    if (savedTheme === 'light') document.body.classList.add('light-mode');
    else document.body.classList.remove('light-mode');
    updateThemeStatusText();
}

window.toggleTheme = function() {
    if (document.body.classList.contains('light-mode')) {
        document.body.classList.remove('light-mode');
        localStorage.setItem('nipa_theme', 'dark');
        showAlert('Theme Changed', '🌙 Dark mode activated!', 'success');
    } else {
        document.body.classList.add('light-mode');
        localStorage.setItem('nipa_theme', 'light');
        showAlert('Theme Changed', '☀️ Light mode activated!', 'success');
    }
    updateThemeStatusText();
};

// ==================== START THE APP ====================
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 NIPA-SHIELD App Loaded');
    loadThemePreference();
    buildApp();
    const savedUser = getCurrentUser();
    if (savedUser) {
        CURRENT_USER = savedUser;
        if (CURRENT_USER.role === 'student') window.showStudentDashboard();
        else if (CURRENT_USER.role === 'security') window.showSecurityDashboard();
        else if (CURRENT_USER.role === 'admin') window.showAdminDashboard();
    } else { window.showLanding(); }
});