// ==================== INCIDENT TYPES (Like a menu) ====================

export const INCIDENT_TYPES = [
    { id: 'theft', label: '🔒 Theft / Robbery', icon: '🔒' },
    { id: 'fire', label: '🔥 Fire Emergency', icon: '🔥' },
    { id: 'assault', label: '👊 Assault / Fight', icon: '👊' },
    { id: 'suspicious', label: '👀 Suspicious Activity', icon: '👀' },
    { id: 'accident', label: '🚗 Vehicle Accident', icon: '🚗' },
    { id: 'medical', label: '🏥 Medical Emergency', icon: '🏥' },
    { id: 'harassment', label: '⚠️ Harassment', icon: '⚠️' },
    { id: 'other', label: '📝 Other', icon: '📝' }
];

// ==================== URGENCY LEVELS ====================

export const URGENCY_LEVELS = [
    { id: 'low', label: '🟢 LOW - Minor issue' },
    { id: 'medium', label: '🟡 MEDIUM - Needs attention' },
    { id: 'high', label: '🟠 HIGH - Urgent' },
    { id: 'critical', label: '🔴 CRITICAL - Immediate danger' }
];

// ==================== USER ROLES ====================

export const ROLES = {
    STUDENT: 'student',
    SECURITY: 'security',
    ADMIN: 'admin'
};



// ==================== NIPA CAMPUS LOCATIONS (COMPLETE LIST) ====================

export const NIPA_LOCATIONS = [
    // ===== BLOCK A =====
    { id: 'block_a_downstairs', name: '🏢 BLOCK A - Downstairs', building: 'Block A', floor: 'Downstairs', rooms: 'Room 1-60' },
    { id: 'block_a_upstairs', name: '🏢 BLOCK A - Upstairs', building: 'Block A', floor: 'Upstairs', rooms: 'Room 1-60' },
    
    // ===== BLOCK B =====
    { id: 'block_b_downstairs', name: '🏢 BLOCK B - Downstairs', building: 'Block B', floor: 'Downstairs', rooms: 'Room 1-60' },
    { id: 'block_b_upstairs', name: '🏢 BLOCK B - Upstairs', building: 'Block B', floor: 'Upstairs', rooms: 'Room 1-60' },
    
    // ===== BLOCK C =====
    { id: 'block_c_downstairs', name: '🏢 BLOCK C - Downstairs', building: 'Block C', floor: 'Downstairs', rooms: 'Room 1-60' },
    { id: 'block_c_upstairs', name: '🏢 BLOCK C - Upstairs', building: 'Block C', floor: 'Upstairs', rooms: 'Room 1-60' },
    
    // ===== BLOCK D =====
    { id: 'block_d_downstairs', name: '🏢 BLOCK D - Downstairs', building: 'Block D', floor: 'Downstairs', rooms: 'Room 1-60' },
    { id: 'block_d_upstairs', name: '🏢 BLOCK D - Upstairs', building: 'Block D', floor: 'Upstairs', rooms: 'Room 1-60' },
    
    // ===== ETHOPIA =====
    { id: 'ethopia_downstairs', name: '🌍 ETHOPIA - Downstairs', building: 'Ethopia', floor: 'Downstairs', rooms: 'Room 1-10' },
    { id: 'ethopia_upstairs', name: '🌍 ETHOPIA - Upstairs', building: 'Ethopia', floor: 'Upstairs', rooms: 'Room 1-10' },
    
    // ===== UGANDA =====
    { id: 'uganda_downstairs', name: '🌍 UGANDA - Downstairs', building: 'Uganda', floor: 'Downstairs', rooms: 'Room 1-10' },
    { id: 'uganda_upstairs', name: '🌍 UGANDA - Upstairs', building: 'Uganda', floor: 'Upstairs', rooms: 'Room 1-10' },
    
    // ===== TANZANIA =====
    { id: 'tanzania_downstairs', name: '🌍 TANZANIA - Downstairs', building: 'Tanzania', floor: 'Downstairs', rooms: 'Room 1-10' },
    { id: 'tanzania_upstairs', name: '🌍 TANZANIA - Upstairs', building: 'Tanzania', floor: 'Upstairs', rooms: 'Room 1-10' },
    
    // ===== CHINA =====
    { id: 'china_downstairs', name: '🌏 CHINA - Downstairs', building: 'China', floor: 'Downstairs', rooms: 'Room 1-10' },
    { id: 'china_upstairs', name: '🌏 CHINA - Upstairs', building: 'China', floor: 'Upstairs', rooms: 'Room 1-10' },
    
    // ===== BOTSWANA =====
    { id: 'botswana_downstairs', name: '🌍 BOTSWANA - Downstairs', building: 'Botswana', floor: 'Downstairs', rooms: 'Room 1-10' },
    { id: 'botswana_upstairs', name: '🌍 BOTSWANA - Upstairs', building: 'Botswana', floor: 'Upstairs', rooms: 'Room 1-10' },
    
    // ===== KENYA =====
    { id: 'kenya_downstairs', name: '🌍 KENYA - Downstairs', building: 'Kenya', floor: 'Downstairs', rooms: 'Room 1-10' },
    { id: 'kenya_upstairs', name: '🌍 KENYA - Upstairs', building: 'Kenya', floor: 'Upstairs', rooms: 'Room 1-10' },
    
    // ===== NIGERIA =====
    { id: 'nigeria_downstairs', name: '🌍 NIGERIA - Downstairs', building: 'Nigeria', floor: 'Downstairs', rooms: 'Room 1-10' },
    { id: 'nigeria_upstairs', name: '🌍 NIGERIA - Upstairs', building: 'Nigeria', floor: 'Upstairs', rooms: 'Room 1-10' },
    
    // ===== FRANCE =====
    { id: 'france_downstairs', name: '🌍 FRANCE - Downstairs', building: 'France', floor: 'Downstairs', rooms: 'Room 1-10' },
    { id: 'france_upstairs', name: '🌍 FRANCE - Upstairs', building: 'France', floor: 'Upstairs', rooms: 'Room 1-10' },
    
    // ===== NEW BUILDING =====
    { id: 'new_building_ff1', name: '🏗️ NEW BUILDING - FF1', building: 'New Building', floor: 'FF1', rooms: '' },
    { id: 'new_building_ff2', name: '🏗️ NEW BUILDING - FF2', building: 'New Building', floor: 'FF2', rooms: '' },
    { id: 'new_building_ff3', name: '🏗️ NEW BUILDING - FF3', building: 'New Building', floor: 'FF3', rooms: '' },
    { id: 'new_building_ff4', name: '🏗️ NEW BUILDING - FF4', building: 'New Building', floor: 'FF4', rooms: '' },
    { id: 'new_building_ff5', name: '🏗️ NEW BUILDING - FF5', building: 'New Building', floor: 'FF5', rooms: '' },
    { id: 'new_building_gf1', name: '🏗️ NEW BUILDING - GF1', building: 'New Building', floor: 'GF1', rooms: '' },
    { id: 'new_building_gf2', name: '🏗️ NEW BUILDING - GF2', building: 'New Building', floor: 'GF2', rooms: '' },
    { id: 'new_building_gf3', name: '🏗️ NEW BUILDING - GF3', building: 'New Building', floor: 'GF3', rooms: '' },
    { id: 'new_building_gf4', name: '🏗️ NEW BUILDING - GF4', building: 'New Building', floor: 'GF4', rooms: '' },
    { id: 'new_building_gf5', name: '🏗️ NEW BUILDING - GF5', building: 'New Building', floor: 'GF5', rooms: '' },
    
    // ===== OLD BUILDING =====
    { id: 'old_building', name: '🏛️ OLD BUILDING', building: 'Old Building', floor: '', rooms: 'Room 1-14' },
    
    // ===== PARKING =====
    { id: 'old_car_park', name: '🅿️ OLD CAR PARK', building: 'Parking', floor: '', rooms: '' },
    { id: 'new_car_park', name: '🅿️ NEW CAR PARK', building: 'Parking', floor: '', rooms: '' },
    
    // ===== OTHER FACILITIES =====
    { id: 'reception', name: '🏢 RECEPTION', building: 'Reception', floor: '', rooms: '' },
    { id: 'house_1', name: '🏠 HOUSE 1', building: 'Houses', floor: '', rooms: '' },
    { id: 'house_2', name: '🏠 HOUSE 2', building: 'Houses', floor: '', rooms: '' },
    { id: 'house_3', name: '🏠 HOUSE 3', building: 'Houses', floor: '', rooms: '' },
    
    // ===== LIBRARY =====
    { id: 'library_first_floor', name: '📚 LIBRARY - First Floor', building: 'Library', floor: 'First Floor', rooms: '' },
    { id: 'library_american_corner', name: '📚 LIBRARY - American Corner', building: 'Library', floor: 'American Corner', rooms: '' },
    { id: 'library_vodaphone_lab', name: '📚 LIBRARY - Vodafone Lab', building: 'Library', floor: 'Vodafone Lab', rooms: '' },
    
    // ===== SPORTS & RECREATION =====
    { id: 'auditorium', name: '🎭 AUDITORIUM', building: 'Auditorium', floor: '', rooms: '' },
    { id: 'basketball_court', name: '🏀 BASKETBALL COURT', building: 'Sports', floor: '', rooms: '' },
    { id: 'nipa_club', name: '🎉 NIPA CLUB', building: 'Club', floor: '', rooms: '' },
    { id: 'cafeteria', name: '🍽️ CAFETERIA', building: 'Cafeteria', floor: '', rooms: '' },
    { id: 'football_ground', name: '⚽ FOOTBALL GROUND', building: 'Sports', floor: '', rooms: '' },
    
    // ===== OTHER (for when location not listed) =====
    { id: 'other', name: '📍 OTHER LOCATION', building: 'Other', floor: '', rooms: '' }
];