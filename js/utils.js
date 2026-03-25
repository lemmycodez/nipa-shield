// ==================== UTILITY FUNCTIONS ====================

// Format date
function formatDate(dateString) {
    if (!dateString) return 'Unknown';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
        return dateString;
    }
}

// Get status badge class
function getStatusBadgeClass(status) {
    switch(status) {
        case 'pending': return 'badge-pending';
        case 'resolved': return 'badge-resolved';
        case 'review': return 'badge-review';
        default: return 'badge-pending';
    }
}

// Get status text
function getStatusText(status) {
    switch(status) {
        case 'pending': return 'PENDING';
        case 'resolved': return 'RESOLVED';
        case 'review': return 'UNDER REVIEW';
        default: return status.toUpperCase();
    }
}

// Get role display
function getRoleDisplay(role) {
    switch(role) {
        case 'student': return '👨‍🎓 STUDENT';
        case 'security': return '👮 SECURITY OFFICER';
        case 'admin': return '👑 ADMINISTRATOR';
        default: return 'USER';
    }
}

// Show alert modal (simple for now, can be enhanced)
function showAlert(title, message, type = 'info') {
    alert(`${title}\n\n${message}`);
}

// Show confirmation dialog
function showConfirm(message, onConfirm) {
    if (confirm(message)) {
        onConfirm();
    }
}

// Generate random ID
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}