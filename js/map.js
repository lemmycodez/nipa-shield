// ==================== GOOGLE MAPS FOR NIPA CAMPUS ====================

// NIPA College Coordinates (Lusaka, Zambia)
const NIPA_CAMPUS = {
    center: { lat: -15.4167, lng: 28.2833 },
    bounds: {
        north: -15.4000,
        south: -15.4300,
        east: 28.3000,
        west: 28.2600
    }
};

let map = null;
let marker = null;

// Show location on map
export function showLocationOnMap(latitude, longitude, title = 'Incident Location') {
    // Get the map container
    const mapContainer = document.getElementById('mapContainer');
    if (!mapContainer) return;
    
    // Make the map container visible
    mapContainer.style.display = 'block';
    
    // If map doesn't exist, create it
    if (!map && window.google) {
        map = new google.maps.Map(mapContainer, {
            center: { lat: latitude, lng: longitude },
            zoom: 18,
            mapTypeId: 'satellite', // Shows real satellite image
            restriction: {
                latLngBounds: NIPA_CAMPUS.bounds,
                strictBounds: true  // Locks map to NIPA campus only!
            }
        });
    } else if (map) {
        map.setCenter({ lat: latitude, lng: longitude });
        map.setZoom(18);
    }
    
    // Remove old marker if exists
    if (marker) {
        marker.setMap(null);
    }
    
    // Add new marker
    marker = new google.maps.Marker({
        position: { lat: latitude, lng: longitude },
        map: map,
        title: title,
        animation: google.maps.Animation.DROP,
        icon: {
            url: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
            scaledSize: new google.maps.Size(40, 40)
        }
    });
    
    // Add info window
    const infoWindow = new google.maps.InfoWindow({
        content: `
            <div style="background:#0A0A0A; color:#00FF41; padding:10px;">
                <strong>🚨 ${title}</strong><br>
                📍 Location: ${latitude}, ${longitude}<br>
                🏫 NIPA College Campus
            </div>
        `
    });
    
    marker.addListener('click', () => {
        infoWindow.open(map, marker);
    });
    
    // Also show in a modal
    showMapModal(latitude, longitude, title);
}

// Show map in a modal popup
function showMapModal(latitude, longitude, title) {
    const modalHtml = `
        <div id="mapModal" class="modal-overlay" style="position:fixed; top:0; left:0; right:0; bottom:0; background:rgba(0,0,0,0.95); z-index:10000; display:flex; flex-direction:column;">
            <div style="background:#111; margin:20px; border-radius:20px; overflow:hidden; border:2px solid #00FF41; flex:1; display:flex; flex-direction:column;">
                <div style="padding:15px; background:#0A0A0A; border-bottom:1px solid #333; display:flex; justify-content:space-between; align-items:center;">
                    <h3 style="color:#00FF41;">📍 INCIDENT LOCATION</h3>
                    <button onclick="closeMapModal()" style="background:#FF0000; border:none; color:white; padding:8px 15px; border-radius:10px; cursor:pointer;">✕ CLOSE</button>
                </div>
                <div id="modalMapContainer" style="flex:1; min-height:400px;"></div>
                <div style="padding:15px; background:#0A0A0A; border-top:1px solid #333;">
                    <p style="color:#00FF41;">📍 ${title}</p>
                    <p style="color:#888;">Security has been dispatched to this location.</p>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal if any
    const existingModal = document.getElementById('mapModal');
    if (existingModal) existingModal.remove();
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Create map inside modal
    setTimeout(() => {
        const modalMapContainer = document.getElementById('modalMapContainer');
        if (modalMapContainer && window.google) {
            const modalMap = new google.maps.Map(modalMapContainer, {
                center: { lat: latitude, lng: longitude },
                zoom: 18,
                mapTypeId: 'satellite',
                restriction: {
                    latLngBounds: NIPA_CAMPUS.bounds,
                    strictBounds: true
                }
            });
            
            new google.maps.Marker({
                position: { lat: latitude, lng: longitude },
                map: modalMap,
                title: title,
                animation: google.maps.Animation.DROP,
                icon: {
                    url: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
                    scaledSize: new google.maps.Size(40, 40)
                }
            });
        }
    }, 100);
}

// Close map modal
window.closeMapModal = function() {
    const modal = document.getElementById('mapModal');
    if (modal) modal.remove();
};

// Get current location (GPS)
export function getCurrentLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject('Geolocation not supported');
            return;
        }
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                });
            },
            (error) => {
                reject(error.message);
            },
            { enableHighAccuracy: true }
        );
    });
}

// Check if location is within NIPA campus
export function isWithinNIPACampus(latitude, longitude) {
    return (latitude >= NIPA_CAMPUS.bounds.south &&
            latitude <= NIPA_CAMPUS.bounds.north &&
            longitude >= NIPA_CAMPUS.bounds.west &&
            longitude <= NIPA_CAMPUS.bounds.east);
}