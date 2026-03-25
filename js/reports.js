// ==================== REPORT FUNCTIONS ====================

// Show report form
function showReportForm() {
    hideAllPages();
    document.getElementById('reportForm').classList.remove('hidden');
    // Clear form
    document.getElementById('reportDesc').value = '';
    document.getElementById('reportLocation').value = '';
    document.getElementById('reportType').value = 'theft';
    document.getElementById('reportUrgency').value = 'medium';
}

// Submit report
function submitReport() {
    const type = document.getElementById('reportType').value;
    const urgency = document.getElementById('reportUrgency').value;
    const description = document.getElementById('reportDesc').value;
    const location = document.getElementById('reportLocation').value;
    
    if (!description || description.length < 5) {
        showAlert('Error', 'Please describe the incident (at least 5 characters)', 'error');
        return;
    }
    
    if (!location) {
        showAlert('Error', 'Please enter a location', 'error');
        return;
    }
    
    const typeData = INCIDENT_TYPES.find(t => t.id === type);
    const urgencyData = URGENCY_LEVELS.find(u => u.id === urgency);
    
    const newReport = {
        userId: CURRENT_USER.id,
        title: `${typeData.icon} ${typeData.label.split(' ')[0]} - ${location.split(',')[0]}`,
        description: description,
        location: location,
        status: 'pending',
        urgency: urgencyData.label.split(' - ')[0]
    };
    
    addReport(newReport);
    showAlert('Success', '✅ REPORT SUBMITTED!\n\nSecurity has been notified.', 'success');
    
    // Go back to dashboard
    if (CURRENT_USER.role === ROLES.STUDENT) {
        showStudentDashboard();
    } else if (CURRENT_USER.role === ROLES.SECURITY) {
        showSecurityDashboard();
    } else {
        showAdminDashboard();
    }
}

// Show history page
function showHistory() {
    hideAllPages();
    document.getElementById('historyPage').classList.remove('hidden');
    loadHistory();
}

// Load history for current user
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
            <div>
                <span class="badge ${getStatusBadgeClass(report.status)}">${getStatusText(report.status)}</span>
                <span class="badge" style="background:#333;">${report.urgency}</span>
            </div>
        </div>
    `).join('');
}

// View report detail
function viewReportDetail(reportId) {
    const report = REPORTS.find(r => r.id === reportId);
    if (report) {
        showAlert('Report Details', 
            `📋 ${report.title}\n\n` +
            `Date: ${formatDate(report.date)}\n` +
            `Location: ${report.location}\n` +
            `Status: ${getStatusText(report.status)}\n` +
            `Urgency: ${report.urgency}\n\n` +
            `Description:\n${report.description}\n\n` +
            `Reported by: ${USERS.find(u => u.id === report.userId)?.name || 'Unknown'}`,
            'info'
        );
    }
}

// Update stats on dashboard
function updateDashboardStats() {
    const stats = getUserStats(CURRENT_USER.id);
    
    const totalEl = document.getElementById('statTotal');
    const pendingEl = document.getElementById('statPending');
    const resolvedEl = document.getElementById('statResolved');
    
    if (totalEl) totalEl.textContent = stats.total;
    if (pendingEl) pendingEl.textContent = stats.pending;
    if (resolvedEl) resolvedEl.textContent = stats.resolved;
}

// Update recent reports list
function updateRecentReports() {
    const userReports = getUserReports(CURRENT_USER.id);
    const recentList = document.getElementById('recentReportsList');
    
    if (!recentList) return;
    
    if (userReports.length === 0) {
        recentList.innerHTML = '<div class="empty-state" style="padding:20px;"><span>📭</span><p>No recent reports</p></div>';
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