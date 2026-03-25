// ==================== MAIN APP LOGIC ====================

// Initialize app when page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 NIPA-SHIELD App Loaded');
    
    initData();
    buildApp();
    showLanding();
});

// Build all HTML pages
function buildApp() {
    const app = document.getElementById('app');
    if (!app) return;
    
    app.innerHTML = `
        <!-- LANDING PAGE -->
        <div id="landingPage" class="page" style="height:100%; display:flex; flex-direction:column;">
            <div class="scroll-content" style="flex:1;">
                <div class="landing-container">
                    <div class="landing-logo">🛡️</div>
                    <div class="landing-title">NIPA SHIELD</div>
                    <div class="landing-subtitle">CAMPUS SECURITY NETWORK</div>
                    <div class="landing-buttons">
                        <button class="btn btn-danger btn-block" onclick="showEmergency()">🚨 EMERGENCY REPORT</button>
                        <button class="btn btn-primary btn-block" onclick="showLogin()">SIGN IN</button>
                        <button class="btn btn-secondary btn-block" onclick="showRegister()">CREATE ACCOUNT</button>
                    </div>
                    <div class="footer">NIPA College • Lusaka, Zambia</div>
                </div>
            </div>
        </div>

        <!-- LOGIN PAGE -->
        <div id="loginPage" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="scroll-content" style="flex:1;">
                <div class="back-btn" onclick="showLanding()">← BACK</div>
                <h1 style="text-align:center; margin-bottom:25px; color:#00FF41;">WELCOME BACK</h1>
                <div class="form-group">
                    <label>📧 EMAIL</label>
                    <input type="email" id="loginEmail" class="form-control" placeholder="student@nipa.ac.zm">
                </div>
                <div class="form-group">
                    <label>🔒 PASSWORD</label>
                    <input type="password" id="loginPassword" class="form-control" placeholder="••••••••">
                </div>
                <button class="btn btn-primary btn-block" onclick="doLogin()">SIGN IN</button>
                <div class="footer" style="margin-top:20px;">Demo: student@nipa.ac.zm / student123</div>
            </div>
        </div>

        <!-- REGISTER PAGE -->
        <div id="registerPage" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="scroll-content" style="flex:1;">
                <div class="back-btn" onclick="showLanding()">← BACK</div>
                <h1 style="text-align:center; margin-bottom:25px; color:#00FF41;">CREATE ACCOUNT</h1>
                <div class="form-group"><label>👤 FULL NAME</label><input type="text" id="regName" class="form-control" placeholder="Enter your full name"></div>
                <div class="form-group"><label>📧 EMAIL</label><input type="email" id="regEmail" class="form-control" placeholder="Enter your email"></div>
                <div class="form-group"><label>🔒 PASSWORD</label><input type="password" id="regPassword" class="form-control" placeholder="Min 6 characters"></div>
                <div class="form-group"><label>👔 ROLE</label><select id="regRole" class="form-control"><option value="student">👨‍🎓 Student</option><option value="security">👮 Security Guard</option><option value="admin">👑 Admin</option></select></div>
                <button class="btn btn-primary btn-block" onclick="doRegister()">REGISTER</button>
            </div>
        </div>

        <!-- STUDENT DASHBOARD -->
        <div id="studentDashboard" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header">
                <div class="header-row">
                    <div class="logo"><span>🛡️</span> NIPA SHIELD</div>
                    <button class="btn btn-danger btn-small" onclick="doLogout()">🚪 EXIT</button>
                </div>
            </div>
            <div class="scroll-content">
                <div class="sos-btn" onclick="handleSOS()">
                    <h2>🚨 SOS</h2>
                    <p>TAP FOR EMERGENCY</p>
                </div>
                <div class="stats-row">
                    <div class="stat-card"><div class="stat-number" id="statTotal">0</div><div class="stat-label">TOTAL</div></div>
                    <div class="stat-card"><div class="stat-number" id="statPending">0</div><div class="stat-label">PENDING</div></div>
                    <div class="stat-card"><div class="stat-number" id="statResolved">0</div><div class="stat-label">RESOLVED</div></div>
                </div>
                <div class="menu-grid">
                    <div class="menu-item green" onclick="showReportForm()"><span>📝</span><p>REPORT</p></div>
                    <div class="menu-item" onclick="showHistory()"><span>📋</span><p>HISTORY</p></div>
                    <div class="menu-item" onclick="showLocation()"><span>📍</span><p>LOCATION</p></div>
                    <div class="menu-item" onclick="showProfile()"><span>👤</span><p>PROFILE</p></div>
                </div>
                <div class="section-header"><h3><span>📊</span> RECENT ACTIVITIES</h3></div>
                <div id="recentReportsList"></div>
            </div>
            <div class="bottom-nav">
                <div class="nav-item active" onclick="showStudentDashboard()"><span>🏠</span><p>HOME</p></div>
                <div class="nav-item" onclick="showReportForm()"><span>📝</span><p>REPORT</p></div>
                <div class="nav-item" onclick="showHistory()"><span>📋</span><p>HISTORY</p></div>
                <div class="nav-item" onclick="showProfile()"><span>👤</span><p>PROFILE</p></div>
            </div>
        </div>

        <!-- REPORT FORM -->
        <div id="reportForm" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header">
                <div class="back-btn" onclick="showStudentDashboard()">← BACK</div>
                <h1 style="margin-top:10px; color:#00FF41;">REPORT INCIDENT</h1>
            </div>
            <div class="scroll-content">
                <div class="form-group"><label>📌 INCIDENT TYPE</label><select id="reportType" class="form-control">${INCIDENT_TYPES.map(t => `<option value="${t.id}">${t.label}</option>`).join('')}</select></div>
                <div class="form-group"><label>⚠️ URGENCY LEVEL</label><div class="radio-group" id="urgencyGroup">${URGENCY_LEVELS.map(u => `<div class="radio-option ${u.id === 'medium' ? 'selected' : ''}" data-urgency="${u.id}" onclick="selectUrgency('${u.id}', this)">${u.label.split(' - ')[0]}</div>`).join('')}</div></div>
                <div class="form-group"><label>📝 DESCRIPTION</label><textarea id="reportDesc" class="form-control" rows="4" placeholder="Describe what happened..."></textarea></div>
                <div class="form-group"><label>📍 LOCATION</label><input type="text" id="reportLocation" class="form-control" placeholder="Where did this happen?"></div>
                <div class="form-group"><label class="checkbox-label"><input type="checkbox" id="reportAnonymous"><span>🔒 Report anonymously (hide my identity)</span></label></div>
                <button class="btn btn-primary btn-block" onclick="submitReport()">🚀 SUBMIT REPORT</button>
            </div>
        </div>

        <!-- HISTORY PAGE -->
        <div id="historyPage" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header">
                <div class="back-btn" onclick="showStudentDashboard()">← BACK</div>
                <h1 style="margin-top:10px; color:#00FF41;">MY REPORTS</h1>
            </div>
            <div class="scroll-content"><div id="historyList"></div></div>
        </div>

        <!-- PROFILE PAGE -->
        <div id="profilePage" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header">
                <div class="back-btn" onclick="showStudentDashboard()">← BACK</div>
                <h1 style="margin-top:10px; color:#00FF41;">MY PROFILE</h1>
            </div>
            <div class="scroll-content">
                <div class="user-avatar">👨‍🎓</div>
                <h2 id="profileNameDisplay" style="text-align:center; color:#00FF41; margin-bottom:20px;"></h2>
                <div class="form-group"><label>👤 FULL NAME</label><input type="text" id="profileName" class="form-control"></div>
                <div class="form-group"><label>📧 EMAIL</label><input type="email" id="profileEmail" class="form-control" readonly></div>
                <div class="form-group"><label>📞 PHONE</label><input type="tel" id="profilePhone" class="form-control" placeholder="Add your phone number"></div>
                <div id="studentIdGroup" class="form-group"><label>🎓 STUDENT ID</label><input type="text" id="profileStudentId" class="form-control" placeholder="Student ID"></div>
                <button class="btn btn-primary btn-block" onclick="updateProfile()">💾 SAVE CHANGES</button>
                <button class="btn btn-danger btn-block" onclick="doLogout()" style="margin-top:10px;">🚪 SIGN OUT</button>
            </div>
        </div>

        <!-- SECURITY DASHBOARD -->
        <div id="securityDashboard" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header">
                <div class="header-row">
                    <div class="logo"><span>👮</span> SECURITY OPS</div>
                    <button class="btn btn-danger btn-small" onclick="doLogout()">🚪 EXIT</button>
                </div>
            </div>
            <div class="scroll-content">
                <div class="stats-row">
                    <div class="stat-card"><div class="stat-number" id="secTotal">0</div><div class="stat-label">TOTAL</div></div>
                    <div class="stat-card"><div class="stat-number" id="secPending">0</div><div class="stat-label">PENDING</div></div>
                    <div class="stat-card"><div class="stat-number" id="secResolved">0</div><div class="stat-label">RESOLVED</div></div>
                </div>
                <div class="menu-grid">
                    <div class="menu-item green" onclick="showSecurityReportForm()"><span>📝</span><p>REPORT</p></div>
                    <div class="menu-item" onclick="showAllReports()"><span>📋</span><p>ALL REPORTS</p></div>
                    <div class="menu-item" onclick="showSecurityStats()"><span>📊</span><p>STATS</p></div>
                    <div class="menu-item" onclick="showSecurityProfile()"><span>👤</span><p>PROFILE</p></div>
                </div>
                <div class="section-header"><h3><span>⚠️</span> PENDING REPORTS</h3></div>
                <div id="pendingReportsList"></div>
            </div>
            <div class="bottom-nav">
                <div class="nav-item active" onclick="showSecurityDashboard()"><span>🏠</span><p>DASHBOARD</p></div>
                <div class="nav-item" onclick="showAllReports()"><span>📋</span><p>REPORTS</p></div>
                <div class="nav-item" onclick="showSecurityProfile()"><span>👤</span><p>PROFILE</p></div>
            </div>
        </div>

        <!-- SECURITY REPORT FORM -->
        <div id="securityReportForm" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header">
                <div class="back-btn" onclick="showSecurityDashboard()">← BACK</div>
                <h1 style="margin-top:10px; color:#00FF41;">REPORT INCIDENT</h1>
            </div>
            <div class="scroll-content">
                <div class="form-group"><label>📌 INCIDENT TYPE</label><select id="secReportType" class="form-control">${INCIDENT_TYPES.map(t => `<option value="${t.id}">${t.label}</option>`).join('')}</select></div>
                <div class="form-group"><label>⚠️ URGENCY</label><div class="radio-group" id="secUrgencyGroup">${URGENCY_LEVELS.map(u => `<div class="radio-option ${u.id === 'medium' ? 'selected' : ''}" data-urgency="${u.id}" onclick="selectSecUrgency('${u.id}', this)">${u.label.split(' - ')[0]}</div>`).join('')}</div></div>
                <div class="form-group"><label>📝 DESCRIPTION</label><textarea id="secReportDesc" class="form-control" rows="4"></textarea></div>
                <div class="form-group"><label>📍 LOCATION</label><input type="text" id="secReportLocation" class="form-control"></div>
                <button class="btn btn-primary btn-block" onclick="submitSecurityReport()">🚀 SUBMIT REPORT</button>
            </div>
        </div>

        <!-- SECURITY ALL REPORTS PAGE -->
        <div id="securityAllReportsPage" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header">
                <div class="back-btn" onclick="showSecurityDashboard()">← BACK</div>
                <h1 style="margin-top:10px; color:#00FF41;">ALL REPORTS</h1>
            </div>
            <div class="scroll-content"><div id="allReportsList"></div></div>
        </div>

        <!-- SECURITY PROFILE PAGE -->
        <div id="securityProfilePage" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header">
                <div class="back-btn" onclick="showSecurityDashboard()">← BACK</div>
                <h1 style="margin-top:10px; color:#00FF41;">MY PROFILE</h1>
            </div>
            <div class="scroll-content">
                <div class="user-avatar" style="background: linear-gradient(135deg, #00BFFF, #0099CC);">👮</div>
                <h2 id="secProfileName" style="text-align:center; color:#00BFFF; margin-bottom:20px;"></h2>
                <div class="form-group"><label>👤 FULL NAME</label><input type="text" id="secEditName" class="form-control"></div>
                <div class="form-group"><label>📧 EMAIL</label><input type="email" id="secEditEmail" class="form-control" readonly></div>
                <div class="form-group"><label>🆔 BADGE NUMBER</label><input type="text" id="secBadge" class="form-control" readonly></div>
                <div class="form-group"><label>📞 PHONE</label><input type="tel" id="secEditPhone" class="form-control"></div>
                <button class="btn btn-primary btn-block" onclick="updateSecurityProfile()">💾 SAVE</button>
                <button class="btn btn-danger btn-block" onclick="doLogout()">🚪 SIGN OUT</button>
            </div>
        </div>

        <!-- ADMIN DASHBOARD -->
        <div id="adminDashboard" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header">
                <div class="header-row">
                    <div class="logo"><span>👑</span> ADMIN PANEL</div>
                    <button class="btn btn-danger btn-small" onclick="doLogout()">🚪 EXIT</button>
                </div>
            </div>
            <div class="scroll-content">
                <div class="stats-row">
                    <div class="stat-card"><div class="stat-number" id="adminTotal">0</div><div class="stat-label">TOTAL</div></div>
                    <div class="stat-card"><div class="stat-number" id="adminPending">0</div><div class="stat-label">PENDING</div></div>
                    <div class="stat-card"><div class="stat-number" id="adminResolved">0</div><div class="stat-label">RESOLVED</div></div>
                </div>
                <div class="menu-grid">
                    <div class="menu-item green" onclick="showAdminReportForm()"><span>📝</span><p>REPORT</p></div>
                    <div class="menu-item" onclick="showAdminAllReports()"><span>📋</span><p>REPORTS</p></div>
                    <div class="menu-item" onclick="showUserManagement()"><span>👥</span><p>USERS</p></div>
                    <div class="menu-item" onclick="showAdminProfile()"><span>👤</span><p>PROFILE</p></div>
                </div>
                <div class="section-header"><h3><span>📊</span> SYSTEM STATISTICS</h3></div>
                <div class="stats-row">
                    <div class="stat-card"><div class="stat-number" id="adminUserCount">0</div><div class="stat-label">USERS</div></div>
                    <div class="stat-card"><div class="stat-number" id="adminSecurityCount">0</div><div class="stat-label">SECURITY</div></div>
                    <div class="stat-card"><div class="stat-number" id="adminStudentCount">0</div><div class="stat-label">STUDENTS</div></div>
                </div>
                <div class="section-header"><h3><span>📋</span> RECENT REPORTS</h3></div>
                <div id="adminRecentList"></div>
            </div>
            <div class="bottom-nav">
                <div class="nav-item active" onclick="showAdminDashboard()"><span>🏠</span><p>DASHBOARD</p></div>
                <div class="nav-item" onclick="showAdminAllReports()"><span>📋</span><p>REPORTS</p></div>
                <div class="nav-item" onclick="showAdminProfile()"><span>👤</span><p>PROFILE</p></div>
            </div>
        </div>

        <!-- ADMIN REPORT FORM -->
        <div id="adminReportForm" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header">
                <div class="back-btn" onclick="showAdminDashboard()">← BACK</div>
                <h1 style="margin-top:10px; color:#00FF41;">REPORT INCIDENT</h1>
            </div>
            <div class="scroll-content">
                <div class="form-group"><label>📌 INCIDENT TYPE</label><select id="adminReportType" class="form-control">${INCIDENT_TYPES.map(t => `<option value="${t.id}">${t.label}</option>`).join('')}</select></div>
                <div class="form-group"><label>⚠️ URGENCY</label><div class="radio-group" id="adminUrgencyGroup">${URGENCY_LEVELS.map(u => `<div class="radio-option ${u.id === 'medium' ? 'selected' : ''}" data-urgency="${u.id}" onclick="selectAdminUrgency('${u.id}', this)">${u.label.split(' - ')[0]}</div>`).join('')}</div></div>
                <div class="form-group"><label>📝 DESCRIPTION</label><textarea id="adminReportDesc" class="form-control" rows="4"></textarea></div>
                <div class="form-group"><label>📍 LOCATION</label><input type="text" id="adminReportLocation" class="form-control"></div>
                <button class="btn btn-primary btn-block" onclick="submitAdminReport()">🚀 SUBMIT REPORT</button>
            </div>
        </div>

        <!-- ADMIN ALL REPORTS PAGE -->
        <div id="adminAllReportsPage" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header">
                <div class="back-btn" onclick="showAdminDashboard()">← BACK</div>
                <h1 style="margin-top:10px; color:#00FF41;">ALL REPORTS</h1>
            </div>
            <div class="scroll-content"><div id="adminAllReportsList"></div></div>
        </div>

        <!-- ADMIN PROFILE PAGE -->
        <div id="adminProfilePage" class="page hidden" style="height:100%; display:flex; flex-direction:column;">
            <div class="app-header">
                <div class="back-btn" onclick="showAdminDashboard()">← BACK</div>
                <h1 style="margin-top:10px; color:#00FF41;">MY PROFILE</h1>
            </div>
            <div class="scroll-content">
                <div class="user-avatar" style="background: linear-gradient(135deg, #FF8C00, #E67E00);">👑</div>
                <h2 id="adminProfileName" style="text-align:center; color:#FF8C00; margin-bottom:20px;"></h2>
                <div class="form-group"><label>👤 FULL NAME</label><input type="text" id="adminEditName" class="form-control"></div>
                <div class="form-group"><label>📧 EMAIL</label><input type="email" id="adminEditEmail" class="form-control" readonly></div>
                <div class="form-group"><label>📞 PHONE</label><input type="tel" id="adminEditPhone" class="form-control"></div>
                <button class="btn btn-primary btn-block" onclick="updateAdminProfile()">💾 SAVE</button>
                <button class="btn btn-danger btn-block" onclick="doLogout()">🚪 SIGN OUT</button>
            </div>
        </div>
    `;
}

// ==================== HELPER FUNCTIONS ====================

let selectedUrgency = 'medium';
let selectedSecUrgency = 'medium';
let selectedAdminUrgency = 'medium';

function selectUrgency(level, element) {
    selectedUrgency = level;
    document.querySelectorAll('#urgencyGroup .radio-option').forEach(opt => opt.classList.remove('selected'));
    element.classList.add('selected');
}

function selectSecUrgency(level, element) {
    selectedSecUrgency = level;
    document.querySelectorAll('#secUrgencyGroup .radio-option').forEach(opt => opt.classList.remove('selected'));
    element.classList.add('selected');
}

function selectAdminUrgency(level, element) {
    selectedAdminUrgency = level;
    document.querySelectorAll('#adminUrgencyGroup .radio-option').forEach(opt => opt.classList.remove('selected'));
    element.classList.add('selected');
}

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

function showEmergency() {
    showAlert('🚨 EMERGENCY REPORT', 
        'EMERGENCY REPORT FORM\n\nThis is a demo. In the full version, you can submit emergency reports without logging in.\n\nFor real emergencies, call 999 immediately.',
        'error');
}

// ==================== STUDENT FUNCTIONS ====================

function showStudentDashboard() {
    hideAllPages();
    document.getElementById('studentDashboard').classList.remove('hidden');
    updateDashboardStats();
    updateRecentReports();
    loadProfileData();
}

function showProfile() {
    hideAllPages();
    document.getElementById('profilePage').classList.remove('hidden');
    loadProfileData();
}

function loadProfileData() {
    if (!CURRENT_USER) return;
    document.getElementById('profileNameDisplay').textContent = CURRENT_USER.name;
    document.getElementById('profileName').value = CURRENT_USER.name || '';
    document.getElementById('profileEmail').value = CURRENT_USER.email || '';
    document.getElementById('profilePhone').value = CURRENT_USER.phone || '';
    const studentIdGroup = document.getElementById('studentIdGroup');
    if (studentIdGroup) {
        studentIdGroup.style.display = CURRENT_USER.role === 'student' ? 'block' : 'none';
        if (CURRENT_USER.role === 'student') {
            document.getElementById('profileStudentId').value = CURRENT_USER.studentId || '';
        }
    }
}

function updateProfile() {
    const updates = {
        name: document.getElementById('profileName').value,
        phone: document.getElementById('profilePhone').value
    };
    if (CURRENT_USER.role === 'student') {
        updates.studentId = document.getElementById('profileStudentId').value;
    }
    updateUserProfile(CURRENT_USER.id, updates);
    showAlert('Success', 'Profile updated successfully!', 'success');
    loadProfileData();
}

function showLocation() {
    showAlert('📍 Current Location', 
        'Latitude: -15.4167° S\nLongitude: 28.2833° E\n\nCampus: NIPA College\nBuilding: Library, 2nd Floor\nLusaka, Zambia\n\nAccuracy: ±10 meters',
        'info');
}

function handleSOS() {
    const sosReport = {
        userId: CURRENT_USER.id,
        title: '🚨 SOS EMERGENCY',
        description: 'SOS ALERT! Immediate assistance required.',
        location: 'Current Location Shared',
        status: 'pending',
        urgency: 'Critical'
    };
    addReport(sosReport);
    showAlert('🚨 EMERGENCY ALERT', 'EMERGENCY ALERT SENT!\n\nSecurity has been notified.\nStay calm and move to safety.\n\nHelp is on the way!', 'error');
}

function updateDashboardStats() {
    const stats = getUserStats(CURRENT_USER.id);
    document.getElementById('statTotal').textContent = stats.total;
    document.getElementById('statPending').textContent = stats.pending;
    document.getElementById('statResolved').textContent = stats.resolved;
}

function updateRecentReports() {
    const userReports = getUserReports(CURRENT_USER.id);
    const recentList = document.getElementById('recentReportsList');
    if (!recentList) return;
    if (userReports.length === 0) {
        recentList.innerHTML = '<div class="empty-state"><span>📭</span><p>No recent reports</p></div>';
        return;
    }
    recentList.innerHTML = userReports.slice(0, 3).map(report => `
        <div class="report-card" onclick="viewReportDetail('${report.id}')">
            <div class="report-header">
                <span class="report-title">${report.title}</span>
                <span class="report-date">${formatDate(report.date)}</span>
            </div>
            <div class="report-location">📍 ${report.location}</div>
            <span class="badge ${getStatusBadgeClass(report.status)}">${getStatusText(report.status)}</span>
        </div>
    `).join('');
}

function showReportForm() {
    hideAllPages();
    document.getElementById('reportForm').classList.remove('hidden');
    document.getElementById('reportDesc').value = '';
    document.getElementById('reportLocation').value = '';
}

function submitReport() {
    const type = document.getElementById('reportType').value;
    const description = document.getElementById('reportDesc').value;
    const location = document.getElementById('reportLocation').value;
    const anonymous = document.getElementById('reportAnonymous')?.checked;
    
    if (!description || description.length < 5) {
        showAlert('Error', 'Please describe the incident (at least 5 characters)', 'error');
        return;
    }
    if (!location) {
        showAlert('Error', 'Please enter a location', 'error');
        return;
    }
    
    const typeData = INCIDENT_TYPES.find(t => t.id === type);
    const urgencyData = URGENCY_LEVELS.find(u => u.id === selectedUrgency);
    
    addReport({
        userId: CURRENT_USER.id,
        title: `${typeData.icon} ${typeData.label.split(' ')[0]} - ${location.split(',')[0]}`,
        description: description,
        location: location,
        status: 'pending',
        urgency: urgencyData.label.split(' - ')[0],
        reporter: anonymous ? 'Anonymous' : CURRENT_USER.name
    });
    
    showAlert('Success', '✅ REPORT SUBMITTED!\n\nSecurity has been notified.', 'success');
    showStudentDashboard();
}

function showHistory() {
    hideAllPages();
    document.getElementById('historyPage').classList.remove('hidden');
    loadHistory();
}

function loadHistory() {
    const userReports = getUserReports(CURRENT_USER.id);
    const historyDiv = document.getElementById('historyList');
    if (!historyDiv) return;
    if (userReports.length === 0) {
        historyDiv.innerHTML = '<div class="empty-state"><span>📭</span><p>No reports found</p></div>';
        return;
    }
    historyDiv.innerHTML = userReports.map(report => `
        <div class="report-card" onclick="viewReportDetail('${report.id}')">
            <div class="report-header">
                <span class="report-title">${report.title}</span>
                <span class="report-date">${formatDate(report.date)}</span>
            </div>
            <div class="report-location">📍 ${report.location}</div>
            <div class="report-desc">${report.description.substring(0, 80)}${report.description.length > 80 ? '...' : ''}</div>
            <div><span class="badge ${getStatusBadgeClass(report.status)}">${getStatusText(report.status)}</span> <span class="badge" style="background:#333;">${report.urgency}</span></div>
        </div>
    `).join('');
}

function viewReportDetail(reportId) {
    const report = REPORTS.find(r => r.id === reportId);
    if (report) {
        showAlert('📋 Report Details', 
            `${report.title}\n\n` +
            `📅 Date: ${formatDate(report.date)}\n` +
            `📍 Location: ${report.location}\n` +
            `📊 Status: ${getStatusText(report.status)}\n` +
            `⚠️ Urgency: ${report.urgency}\n\n` +
            `📝 Description:\n${report.description}\n\n` +
            `👤 Reported by: ${report.reporter || USERS.find(u => u.id === report.userId)?.name || 'Unknown'}`,
            'info'
        );
    }
}

// ==================== SECURITY FUNCTIONS ====================

function showSecurityDashboard() {
    hideAllPages();
    document.getElementById('securityDashboard').classList.remove('hidden');
    updateSecurityDashboard();
}

function updateSecurityDashboard() {
    const allReports = getAllReports();
    const stats = getAllStats();
    document.getElementById('secTotal').textContent = stats.total;
    document.getElementById('secPending').textContent = stats.pending;
    document.getElementById('secResolved').textContent = stats.resolved;
    const pending = allReports.filter(r => r.status === 'pending');
    const pendingDiv = document.getElementById('pendingReportsList');
    if (pendingDiv) {
        if (pending.length === 0) {
            pendingDiv.innerHTML = '<div class="empty-state"><span>✅</span><p>No pending reports</p></div>';
        } else {
            pendingDiv.innerHTML = pending.map(report => `
                <div class="report-card">
                    <div class="report-header">
                        <span class="report-title">${report.title}</span>
                        <span class="report-date">${formatDate(report.date)}</span>
                    </div>
                    <div class="report-location">📍 ${report.location}</div>
                    <div class="report-desc">${report.description.substring(0, 60)}...</div>
                    <div class="action-buttons">
                        <button class="btn btn-small" style="background:#FFD700; color:#0A0A0A;" onclick="resolveReport('${report.id}')">✓ RESOLVE</button>
                        <button class="btn btn-small btn-outline" onclick="viewReportDetail('${report.id}')">👁️ VIEW</button>
                    </div>
                </div>
            `).join('');
        }
    }
}

function resolveReport(reportId) {
    updateReportStatus(reportId, 'resolved');
    showAlert('Status Updated', 'Report marked as RESOLVED', 'success');
    updateSecurityDashboard();
}

function showSecurityReportForm() {
    hideAllPages();
    document.getElementById('securityReportForm').classList.remove('hidden');
    document.getElementById('secReportDesc').value = '';
    document.getElementById('secReportLocation').value = '';
}

function submitSecurityReport() {
    const type = document.getElementById('secReportType').value;
    const description = document.getElementById('secReportDesc').value;
    const location = document.getElementById('secReportLocation').value;
    if (!description || !location) {
        showAlert('Error', 'Please fill all fields', 'error');
        return;
    }
    const typeData = INCIDENT_TYPES.find(t => t.id === type);
    const urgencyData = URGENCY_LEVELS.find(u => u.id === selectedSecUrgency);
    addReport({
        userId: CURRENT_USER.id,
        title: `[SECURITY] ${typeData.icon} ${typeData.label.split(' ')[0]} - ${location.split(',')[0]}`,
        description: description,
        location: location,
        status: 'pending',
        urgency: urgencyData.label.split(' - ')[0],
        reporter: `Officer ${CURRENT_USER.name}`
    });
    showAlert('Success', 'Report submitted!', 'success');
    showSecurityDashboard();
}

function showAllReports() {
    hideAllPages();
    document.getElementById('securityAllReportsPage').classList.remove('hidden');
    const allReports = getAllReports();
    const allDiv = document.getElementById('allReportsList');
    if (allDiv) {
        if (allReports.length === 0) {
            allDiv.innerHTML = '<div class="empty-state"><span>📭</span><p>No reports found</p></div>';
        } else {
            allDiv.innerHTML = allReports.map(report => `
                <div class="report-card" onclick="viewReportDetail('${report.id}')">
                    <div class="report-header">
                        <span class="report-title">${report.title}</span>
                        <span class="report-date">${formatDate(report.date)}</span>
                    </div>
                    <div class="report-location">📍 ${report.location}</div>
                    <div class="report-desc">${report.description.substring(0, 80)}...</div>
                    <div><span class="badge ${getStatusBadgeClass(report.status)}">${getStatusText(report.status)}</span> <span class="badge" style="background:#333;">${report.urgency}</span> <span class="badge" style="background:#555;">👤 ${report.reporter || USERS.find(u => u.id === report.userId)?.name || 'Unknown'}</span></div>
                </div>
            `).join('');
        }
    }
}

function showSecurityStats() {
    const stats = getAllStats();
    const allReports = getAllReports();
    showAlert('📊 Security Statistics', 
        `SYSTEM OVERVIEW\n\n` +
        `📋 Total Reports: ${stats.total}\n` +
        `⏳ Pending: ${stats.pending}\n` +
        `🔍 Under Review: ${stats.review}\n` +
        `✅ Resolved: ${stats.resolved}\n\n` +
        `URGENCY BREAKDOWN:\n` +
        `🔴 Critical: ${allReports.filter(r => r.urgency === 'Critical').length}\n` +
        `🟠 High: ${allReports.filter(r => r.urgency === 'High').length}\n` +
        `🟡 Medium: ${allReports.filter(r => r.urgency === 'Medium').length}\n` +
        `🟢 Low: ${allReports.filter(r => r.urgency === 'Low').length}`,
        'info'
    );
}

function showSecurityProfile() {
    hideAllPages();
    document.getElementById('securityProfilePage').classList.remove('hidden');
    document.getElementById('secProfileName').textContent = CURRENT_USER.name;
    document.getElementById('secEditName').value = CURRENT_USER.name || '';
    document.getElementById('secEditEmail').value = CURRENT_USER.email || '';
    document.getElementById('secBadge').value = CURRENT_USER.badgeNumber || 'SEC001';
    document.getElementById('secEditPhone').value = CURRENT_USER.phone || '';
}

function updateSecurityProfile() {
    updateUserProfile(CURRENT_USER.id, {
        name: document.getElementById('secEditName').value,
        phone: document.getElementById('secEditPhone').value
    });
    showAlert('Success', 'Profile updated!', 'success');
    showSecurityDashboard();
}

// ==================== ADMIN FUNCTIONS ====================

function showAdminDashboard() {
    hideAllPages();
    document.getElementById('adminDashboard').classList.remove('hidden');
    updateAdminDashboard();
}

function updateAdminDashboard() {
    const stats = getAllStats();
    const allReports = getAllReports();
    document.getElementById('adminTotal').textContent = stats.total;
    document.getElementById('adminPending').textContent = stats.pending;
    document.getElementById('adminResolved').textContent = stats.resolved;
    const students = USERS.filter(u => u.role === 'student').length;
    const security = USERS.filter(u => u.role === 'security').length;
    document.getElementById('adminUserCount').textContent = USERS.length;
    document.getElementById('adminSecurityCount').textContent = security;
    document.getElementById('adminStudentCount').textContent = students;
    const recentDiv = document.getElementById('adminRecentList');
    if (recentDiv) {
        if (allReports.length === 0) {
            recentDiv.innerHTML = '<div class="empty-state"><span>📭</span><p>No reports found</p></div>';
        } else {
            recentDiv.innerHTML = allReports.slice(0, 5).map(report => `
                <div class="report-card" onclick="viewReportDetail('${report.id}')">
                    <div class="report-header">
                        <span class="report-title">${report.title}</span>
                        <span class="report-date">${formatDate(report.date)}</span>
                    </div>
                    <div class="report-location">📍 ${report.location}</div>
                    <div><span class="badge ${getStatusBadgeClass(report.status)}">${getStatusText(report.status)}</span> <span class="badge" style="background:#555;">👤 ${report.reporter || USERS.find(u => u.id === report.userId)?.name || 'Unknown'}</span></div>
                </div>
            `).join('');
        }
    }
}

function showAdminReportForm() {
    hideAllPages();
    document.getElementById('adminReportForm').classList.remove('hidden');
    document.getElementById('adminReportDesc').value = '';
    document.getElementById('adminReportLocation').value = '';
}

function submitAdminReport() {
    const type = document.getElementById('adminReportType').value;
    const description = document.getElementById('adminReportDesc').value;
    const location = document.getElementById('adminReportLocation').value;
    if (!description || !location) {
        showAlert('Error', 'Please fill all fields', 'error');
        return;
    }
    const typeData = INCIDENT_TYPES.find(t => t.id === type);
    const urgencyData = URGENCY_LEVELS.find(u => u.id === selectedAdminUrgency);
    addReport({
        userId: CURRENT_USER.id,
        title: `[ADMIN] ${typeData.icon} ${typeData.label.split(' ')[0]} - ${location.split(',')[0]}`,
        description: description,
        location: location,
        status: 'pending',
        urgency: urgencyData.label.split(' - ')[0],
        reporter: `Admin ${CURRENT_USER.name}`
    });
    showAlert('Success', 'Report submitted!', 'success');
    showAdminDashboard();
}

function showAdminAllReports() {
    hideAllPages();
    document.getElementById('adminAllReportsPage').classList.remove('hidden');
    const allReports = getAllReports();
    const allDiv = document.getElementById('adminAllReportsList');
    if (allDiv) {
        if (allReports.length === 0) {
            allDiv.innerHTML = '<div class="empty-state"><span>📭</span><p>No reports found</p></div>';
        } else {
            allDiv.innerHTML = allReports.map(report => `
                <div class="report-card" onclick="viewReportDetail('${report.id}')">
                    <div class="report-header">
                        <span class="report-title">${report.title}</span>
                        <span class="report-date">${formatDate(report.date)}</span>
                    </div>
                    <div class="report-location">📍 ${report.location}</div>
                    <div class="report-desc">${report.description.substring(0, 80)}...</div>
                    <div><span class="badge ${getStatusBadgeClass(report.status)}">${getStatusText(report.status)}</span> <span class="badge" style="background:#333;">${report.urgency}</span> <span class="badge" style="background:#555;">👤 ${report.reporter || USERS.find(u => u.id === report.userId)?.name || 'Unknown'}</span></div>
                </div>
            `).join('');
        }
    }
}

function showUserManagement() {
    const usersList = USERS.map(u => `${u.name} (${u.email}) - ${u.role.toUpperCase()}`).join('\n');
    showAlert('👥 User Management', `REGISTERED USERS (${USERS.length})\n\n${usersList}`, 'info');
}

function showAdminProfile() {
    hideAllPages();
    document.getElementById('adminProfilePage').classList.remove('hidden');
    document.getElementById('adminProfileName').textContent = CURRENT_USER.name;
    document.getElementById('adminEditName').value = CURRENT_USER.name || '';
    document.getElementById('adminEditEmail').value = CURRENT_USER.email || '';
    document.getElementById('adminEditPhone').value = CURRENT_USER.phone || '';
}

function updateAdminProfile() {
    updateUserProfile(CURRENT_USER.id, {
        name: document.getElementById('adminEditName').value,
        phone: document.getElementById('adminEditPhone').value
    });
    showAlert('Success', 'Profile updated!', 'success');
    showAdminDashboard();
}

// ==================== AUTHENTICATION FUNCTIONS ====================

function showLogin() {
    hideAllPages();
    document.getElementById('loginPage').classList.remove('hidden');
}

function showRegister() {
    hideAllPages();
    document.getElementById('registerPage').classList.remove('hidden');
}

function doLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    if (!email || !password) {
        showAlert('Error', 'Please enter both email and password', 'error');
        return;
    }
    const result = authenticateUser(email, password);
    if (result.success) {
        CURRENT_USER = result.user;
        showAlert('Success', `Welcome ${CURRENT_USER.name}!`, 'success');
        if (CURRENT_USER.role === ROLES.STUDENT) showStudentDashboard();
        else if (CURRENT_USER.role === ROLES.SECURITY) showSecurityDashboard();
        else if (CURRENT_USER.role === ROLES.ADMIN) showAdminDashboard();
    } else {
        showAlert('Login Failed', result.message, 'error');
    }
}

function doRegister() {
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;
    if (!name || !email || !password) {
        showAlert('Error', 'Please fill all fields', 'error');
        return;
    }
    if (password.length < 6) {
        showAlert('Error', 'Password must be at least 6 characters', 'error');
        return;
    }
    if (USERS.find(u => u.email === email)) {
        showAlert('Error', 'Email already registered', 'error');
        return;
    }
    const newUser = { id: Date.now().toString(), name, email, password, role, phone: '' };
    if (role === 'student') newUser.studentId = '';
    if (role === 'security') newUser.badgeNumber = 'SEC' + Math.floor(Math.random() * 1000);
    USERS.push(newUser);
    saveToLocalStorage();
    showAlert('Success', 'Account created! Please login.', 'success');
    showLogin();
}

function doLogout() {
    showConfirm('Are you sure you want to sign out?', () => {
        CURRENT_USER = null;
        showAlert('Signed Out', 'You have been signed out successfully.', 'success');
        showLanding();
    });
}

function showLanding() {
    hideAllPages();
    document.getElementById('landingPage').classList.remove('hidden');
}