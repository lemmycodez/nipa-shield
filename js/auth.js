// ==================== AUTHENTICATION FUNCTIONS ====================

// Show login page
function showLogin() {
    hideAllPages();
    document.getElementById('loginPage').classList.remove('hidden');
}

// Show register page
function showRegister() {
    hideAllPages();
    document.getElementById('registerPage').classList.remove('hidden');
}

// Handle login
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
        
        // Navigate based on role
        if (CURRENT_USER.role === ROLES.STUDENT) {
            showStudentDashboard();
        } else if (CURRENT_USER.role === ROLES.SECURITY) {
            showSecurityDashboard();
        } else if (CURRENT_USER.role === ROLES.ADMIN) {
            showAdminDashboard();
        }
    } else {
        showAlert('Login Failed', result.message, 'error');
    }
}

// Handle register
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
    
    // Check if email exists
    if (USERS.find(u => u.email === email)) {
        showAlert('Error', 'Email already registered', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: Date.now().toString(),
        name: name,
        email: email,
        password: password,
        role: role,
        phone: ''
    };
    
    if (role === 'student') newUser.studentId = '';
    if (role === 'security') newUser.badgeNumber = 'SEC' + Math.floor(Math.random() * 1000);
    
    USERS.push(newUser);
    saveToLocalStorage();
    
    showAlert('Success', 'Account created! Please login.', 'success');
    showLogin();
}

// Handle logout
function doLogout() {
    showConfirm('Are you sure you want to sign out?', () => {
        CURRENT_USER = null;
        showAlert('Signed Out', 'You have been signed out successfully.', 'success');
        showLanding();
    });
}

// Show landing page
function showLanding() {
    hideAllPages();
    document.getElementById('landingPage').classList.remove('hidden');
}