// Trip Planner JavaScript with Database Integration

let map;
let markers = [];
let directionsService;
let directionsRenderer;
let placesService;
let autocompleteService;
let geocoder;
let demoMode = false;

// Current trip data (loaded from database)
let currentTrip = null;
let venueIdCounter = 1000; // Start high to avoid conflicts
let selectedVenue = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadAllTrips();

    // Setup event listeners
    document.getElementById('tripSelect').addEventListener('change', function() {
        const tripId = this.value;
        if (tripId) {
            loadTrip(tripId);
        } else {
            document.getElementById('tripCard').style.display = 'none';
        }
    });

    document.getElementById('newTripBtn').addEventListener('click', createNewTrip);
    document.getElementById('addDayBtn').addEventListener('click', addNewDay);
});

// Load all trips from database
async function loadAllTrips() {
    try {
        const response = await fetch('/api/trips/');
        const data = await response.json();

        const select = document.getElementById('tripSelect');
        select.innerHTML = '<option value="">Select a trip or create new...</option>';

        data.trips.forEach(trip => {
            const option = document.createElement('option');
            option.value = trip.id;
            option.textContent = `${trip.name} (${trip.start_date})`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading trips:', error);
    }
}

// Create new trip
async function createNewTrip() {
    const today = new Date().toISOString().split('T')[0];

    try {
        const response = await fetch('/api/trips/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: 'New Trip',
                start_date: today
            })
        });

        const trip = await response.json();

        // Reload trip list and select new trip
        await loadAllTrips();
        document.getElementById('tripSelect').value = trip.id;
        await loadTrip(trip.id);
    } catch (error) {
        console.error('Error creating trip:', error);
        alert('Failed to create trip');
    }
}

// Load specific trip from database
async function loadTrip(tripId) {
    try {
        const response = await fetch(`/api/trips/${tripId}/`);
        currentTrip = await response.json();

        // Update UI
        document.getElementById('tripName').value = currentTrip.name;
        document.getElementById('tripDate').value = currentTrip.startDate;
        document.getElementById('tripCard').style.display = 'block';

        // Render days
        renderAllDays();

        // Initialize map if available
        if (currentTrip.days.length > 0 && currentTrip.days[0].venues.length > 0) {
            updateMapForCurrentTrip();
        }
    } catch (error) {
        console.error('Error loading trip:', error);
        alert('Failed to load trip');
    }
}

// Update trip name
async function updateTripName() {
    if (!currentTrip) return;

    const newName = document.getElementById('tripName').value;

    try {
        await fetch(`/api/trips/${currentTrip.id}/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: newName
            })
        });

        currentTrip.name = newName;
        await loadAllTrips(); // Refresh dropdown
        document.getElementById('tripSelect').value = currentTrip.id;
    } catch (error) {
        console.error('Error updating trip name:', error);
    }
}

// Update trip date
async function updateTripDate() {
    if (!currentTrip) return;

    const newDate = document.getElementById('tripDate').value;

    try {
        await fetch(`/api/trips/${currentTrip.id}/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                start_date: newDate
            })
        });

        currentTrip.startDate = newDate;
    } catch (error) {
        console.error('Error updating trip date:', error);
    }
}

// Delete trip with confirmation
async function deleteTripConfirm() {
    if (!currentTrip) return;

    const tripName = currentTrip.name || 'this trip';

    if (!confirm(`Are you sure you want to delete "${tripName}"? This will permanently delete all days and venues in this trip.`)) {
        return;
    }

    try {
        await fetch(`/api/trips/${currentTrip.id}/`, {
            method: 'DELETE'
        });

        // Clear UI
        currentTrip = null;
        document.getElementById('tripCard').style.display = 'none';
        document.getElementById('tripSelect').value = '';

        // Reload trip list
        await loadAllTrips();

        alert('Trip deleted successfully');
    } catch (error) {
        console.error('Error deleting trip:', error);
        alert('Failed to delete trip');
    }
}

// Render all days
function renderAllDays() {
    const container = document.getElementById('daysContainer');
    container.innerHTML = '';

    currentTrip.days.forEach((day, index) => {
        const daySection = createDaySection(day, index + 1);
        container.appendChild(daySection);
        renderVenues(day.dayNumber);
    });
}

// Create day section HTML
function createDaySection(day, dayNumber) {
    const section = document.createElement('div');
    section.className = 'day-section';
    section.setAttribute('data-day', dayNumber);

    const date = new Date(day.date);
    const dateStr = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

    section.innerHTML = `
        <div class="day-header">
            <span class="day-label">Day ${dayNumber}</span>
            <span class="day-date">${dateStr}</span>
        </div>
        <div class="venues-list" id="venuesDay${dayNumber}">
            <!-- Venues will be rendered here -->
        </div>
        <button class="btn-add-venue" onclick="addVenue(${dayNumber})">
            <i class="bi bi-plus"></i> Add Venue
        </button>
    `;

    return section;
}

// Add new day to trip
async function addNewDay() {
    if (!currentTrip) return;

    try {
        const response = await fetch(`/api/trips/${currentTrip.id}/add-day/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({})
        });

        const newDay = await response.json();

        // Reload trip to get updated data
        await loadTrip(currentTrip.id);
    } catch (error) {
        console.error('Error adding day:', error);
        alert('Failed to add day');
    }
}

// Render venues for a specific day
function renderVenues(dayNumber) {
    const day = currentTrip.days.find(d => d.dayNumber === dayNumber);
    if (!day) return;

    const container = document.getElementById(`venuesDay${dayNumber}`);
    container.innerHTML = '';

    day.venues.forEach((venue, index) => {
        const venueElement = createVenueElement(venue, dayNumber, index);
        container.appendChild(venueElement);
    });
}

// Create venue element HTML
function createVenueElement(venue, dayNumber, index) {
    const div = document.createElement('div');
    div.className = 'venue-item';
    div.setAttribute('data-venue-id', venue.id);
    div.onclick = () => selectVenue(venue.id, dayNumber);

    const typeIcon = getVenueIcon(venue.type);

    let travelInfo = '';
    if (venue.travelTime && venue.travelDistance && index > 0) {
        travelInfo = `
            <div class="travel-info">
                <i class="bi bi-arrow-down"></i>
                ${venue.travelTime} min • ${venue.travelDistance} km
            </div>
        `;
    }

    div.innerHTML = `
        <div class="venue-number">${index + 1}</div>
        <div class="venue-info">
            <div class="venue-name">${venue.name}</div>
            <div class="venue-details">
                <span class="venue-type">${typeIcon} ${formatVenueType(venue.type)}</span>
                <span class="venue-time">${venue.time}</span>
            </div>
        </div>
        ${travelInfo}
        <div class="venue-actions">
            <button class="btn-venue-action" onclick="editVenue(${venue.id}, ${dayNumber}); event.stopPropagation();">
                <i class="bi bi-pencil"></i>
            </button>
            <button class="btn-venue-action" onclick="deleteVenue(${venue.id}, ${dayNumber}); event.stopPropagation();">
                <i class="bi bi-trash"></i>
            </button>
        </div>
    `;

    return div;
}

// Get venue icon
function getVenueIcon(type) {
    const icons = {
        'restaurant': '🍽️',
        'attraction': '🏛️',
        'hotel': '🏨',
        'activity': '🎯',
        'other': '📍'
    };
    return icons[type] || '📍';
}

// Format venue type
function formatVenueType(type) {
    const types = {
        'restaurant': 'Restaurant',
        'attraction': 'Attraction',
        'hotel': 'Hotel',
        'activity': 'Activity',
        'other': 'Other'
    };
    return types[type] || type;
}

// Add new venue (show modal)
function addVenue(dayNumber) {
    document.getElementById('venueForm').reset();
    document.getElementById('venueDay').value = dayNumber;
    document.getElementById('venueId').value = '';

    const modal = new bootstrap.Modal(document.getElementById('venueModal'));
    modal.show();
}

// Save venue to database
async function saveVenue() {
    const dayNumber = parseInt(document.getElementById('venueDay').value);
    const venueId = document.getElementById('venueId').value;
    const name = document.getElementById('venueName').value;
    const type = document.getElementById('venueType').value;
    const address = document.getElementById('venueAddress').value;
    const time = document.getElementById('venueTime').value;
    const duration = parseInt(document.getElementById('venueDuration').value);
    const notes = document.getElementById('venueNotes').value;

    if (!name || !address || !time) {
        alert('Please fill in all required fields');
        return;
    }

    // Get coordinates
    geocodeAddress(address, async (location) => {
        try {
            if (venueId) {
                // Update existing venue
                await fetch(`/api/venues/${venueId}/`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        name: name,
                        type: type,
                        address: address,
                        lat: location.lat,
                        lng: location.lng,
                        time: time,
                        duration: duration,
                        notes: notes
                    })
                });
            } else {
                // Create new venue
                const day = currentTrip.days.find(d => d.dayNumber === dayNumber);
                await fetch(`/api/days/${day.id}/add-venue/`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        name: name,
                        type: type,
                        address: address,
                        lat: location.lat,
                        lng: location.lng,
                        time: time,
                        duration: duration,
                        notes: notes
                    })
                });
            }

            // Reload trip to get updated data
            await loadTrip(currentTrip.id);

            // Close modal
            bootstrap.Modal.getInstance(document.getElementById('venueModal')).hide();

            // Update map
            updateMapForCurrentTrip();
        } catch (error) {
            console.error('Error saving venue:', error);
            alert('Failed to save venue');
        }
    });
}

// Edit venue
function editVenue(venueId, dayNumber) {
    const day = currentTrip.days.find(d => d.dayNumber === dayNumber);
    const venue = day.venues.find(v => v.id === venueId);

    if (venue) {
        document.getElementById('venueDay').value = dayNumber;
        document.getElementById('venueId').value = venue.id;
        document.getElementById('venueName').value = venue.name;
        document.getElementById('venueType').value = venue.type;
        document.getElementById('venueAddress').value = venue.address;
        document.getElementById('venueTime').value = venue.time;
        document.getElementById('venueDuration').value = venue.duration;
        document.getElementById('venueNotes').value = venue.notes || '';

        const modal = new bootstrap.Modal(document.getElementById('venueModal'));
        modal.show();
    }
}

// Delete venue
async function deleteVenue(venueId, dayNumber) {
    if (!confirm('Are you sure you want to delete this venue?')) return;

    try {
        await fetch(`/api/venues/${venueId}/`, {
            method: 'DELETE'
        });

        // Reload trip to get updated data
        await loadTrip(currentTrip.id);

        // Update map
        updateMapForCurrentTrip();
    } catch (error) {
        console.error('Error deleting venue:', error);
        alert('Failed to delete venue');
    }
}

// Select venue
function selectVenue(venueId, dayNumber) {
    // Remove previous selection
    document.querySelectorAll('.venue-item').forEach(el => {
        el.classList.remove('selected');
    });

    // Add selection
    const venueElement = document.querySelector(`[data-venue-id="${venueId}"]`);
    if (venueElement) {
        venueElement.classList.add('selected');
        selectedVenue = venueId;

        // Center map on this venue
        if (!demoMode) {
            const day = currentTrip.days.find(d => d.dayNumber === dayNumber);
            const venue = day.venues.find(v => v.id === venueId);
            if (venue && venue.lat && venue.lng && map) {
                map.setCenter({ lat: parseFloat(venue.lat), lng: parseFloat(venue.lng) });
                map.setZoom(15);
            }
        }
    }
}

// ============= GOOGLE MAPS FUNCTIONS =============

// Initialize Google Maps
function initMap() {
    // Check if Google Maps is available
    if (typeof google === 'undefined' || !google.maps) {
        console.warn('Google Maps API not loaded - running in demo mode');
        demoMode = true;
        initDemoMode();
        return;
    }

    // Default center (Barcelona)
    const defaultCenter = { lat: 41.3874, lng: 2.1686 };

    map = new google.maps.Map(document.getElementById('map'), {
        center: defaultCenter,
        zoom: 13,
        styles: [
            {
                featureType: 'poi',
                elementType: 'labels',
                stylers: [{ visibility: 'on' }]
            }
        ]
    });

    directionsService = new google.maps.DirectionsService();
    directionsRenderer = new google.maps.DirectionsRenderer({
        map: map,
        suppressMarkers: false,
        polylineOptions: {
            strokeColor: '#4285F4',
            strokeWeight: 4
        }
    });

    placesService = new google.maps.places.PlacesService(map);
    autocompleteService = new google.maps.places.AutocompleteService();
    geocoder = new google.maps.Geocoder();
}

// Update map for current trip
function updateMapForCurrentTrip() {
    if (demoMode || !currentTrip) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    markers = [];

    // Add markers for all venues across all days
    currentTrip.days.forEach(day => {
        day.venues.forEach((venue, index) => {
            if (venue.lat && venue.lng) {
                const marker = new google.maps.Marker({
                    position: { lat: parseFloat(venue.lat), lng: parseFloat(venue.lng) },
                    map: map,
                    title: venue.name,
                    label: {
                        text: (index + 1).toString(),
                        color: 'white',
                        fontSize: '12px',
                        fontWeight: 'bold'
                    },
                    animation: google.maps.Animation.DROP
                });

                marker.addListener('click', () => {
                    selectVenue(venue.id, day.dayNumber);
                });

                markers.push(marker);
            }
        });
    });

    // Fit bounds to show all markers
    if (markers.length > 0) {
        const bounds = new google.maps.LatLngBounds();
        markers.forEach(marker => bounds.extend(marker.getPosition()));
        map.fitBounds(bounds);
    }

    // Calculate routes for first day
    if (currentTrip.days.length > 0) {
        calculateRoutes(1);
    }
}

// Calculate routes between venues
function calculateRoutes(dayNumber) {
    if (demoMode) return;

    const day = currentTrip.days.find(d => d.dayNumber === dayNumber);
    if (!day || day.venues.length < 2) return;

    const waypoints = day.venues
        .filter(v => v.lat && v.lng)
        .map(v => ({ lat: parseFloat(v.lat), lng: parseFloat(v.lng) }));

    if (waypoints.length < 2) return;

    const origin = waypoints[0];
    const destination = waypoints[waypoints.length - 1];
    const waypointsMiddle = waypoints.slice(1, -1).map(location => ({
        location: location,
        stopover: true
    }));

    const request = {
        origin: origin,
        destination: destination,
        waypoints: waypointsMiddle,
        travelMode: google.maps.TravelMode.WALKING,
        unitSystem: google.maps.UnitSystem.METRIC
    };

    directionsService.route(request, async (result, status) => {
        if (status === 'OK') {
            directionsRenderer.setDirections(result);

            const legs = result.routes[0].legs;

            // Update travel times in database
            for (let i = 0; i < legs.length; i++) {
                if (i + 1 < day.venues.length) {
                    const venue = day.venues[i + 1];
                    const travelTime = Math.round(legs[i].duration.value / 60);
                    const travelDistance = (legs[i].distance.value / 1000).toFixed(1);

                    // Update in database
                    try {
                        await fetch(`/api/venues/${venue.id}/`, {
                            method: 'PUT',
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                                travelTime: travelTime,
                                travelDistance: travelDistance
                            })
                        });
                    } catch (error) {
                        console.error('Error updating travel time:', error);
                    }
                }
            }

            // Reload trip to show updated travel times
            await loadTrip(currentTrip.id);
        } else {
            console.error('Directions request failed:', status);
        }
    });
}

// Geocode address
function geocodeAddress(address, callback) {
    if (demoMode) {
        // Return mock coordinates for demo
        const mockCoordinates = {
            lat: 41.3874 + (Math.random() - 0.5) * 0.1,
            lng: 2.1686 + (Math.random() - 0.5) * 0.1
        };
        callback(mockCoordinates);
        return;
    }

    // Real geocoding
    geocoder.geocode({ address: address }, (results, status) => {
        if (status === 'OK' && results[0]) {
            const location = results[0].geometry.location;
            callback({ lat: location.lat(), lng: location.lng() });
        } else {
            console.error('Geocoding failed:', status);
            callback({ lat: 41.3874, lng: 2.1686 });
        }
    });
}

// ============= DEMO MODE FUNCTIONS =============

function initDemoMode() {
    console.log('Initializing demo mode...');

    const mapContainer = document.getElementById('map');
    mapContainer.innerHTML = `
        <div style="width: 100%; height: 100%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    display: flex; flex-direction: column; align-items: center; justify-content: center;
                    color: white; text-align: center; padding: 40px;">
            <i class="bi bi-map" style="font-size: 4rem; margin-bottom: 20px;"></i>
            <h3>Demo Mode</h3>
            <p style="max-width: 400px; margin-top: 10px;">
                Map functionality requires Google Maps API key.<br>
                You can still add and manage venues!
            </p>
            <p style="margin-top: 20px; font-size: 0.9rem; opacity: 0.8;">
                See QUICKSTART.md for API setup instructions
            </p>
        </div>
    `;
}

// ============= AUTOCOMPLETE FUNCTIONS =============

// Search places for autocomplete
function searchPlaces(query) {
    if (demoMode) {
        const demoPlaces = [
            { name: 'Demo Restaurant', formatted_address: 'Barcelona, Spain' },
            { name: 'Demo Attraction', formatted_address: 'Barcelona, Spain' },
            { name: 'Demo Hotel', formatted_address: 'Barcelona, Spain' }
        ];
        displaySuggestions(demoPlaces);
        return;
    }

    const request = {
        query: query,
        fields: ['name', 'formatted_address', 'geometry', 'place_id']
    };

    placesService.textSearch(request, (results, status) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
            displaySuggestions(results.slice(0, 5));
        }
    });
}

// Display autocomplete suggestions
function displaySuggestions(places) {
    const suggestionsDiv = document.getElementById('venueSuggestions');
    suggestionsDiv.innerHTML = '';

    places.forEach(place => {
        const div = document.createElement('div');
        div.className = 'suggestion-item';
        div.textContent = `${place.name} - ${place.formatted_address}`;
        div.onclick = () => selectSuggestion(place);
        suggestionsDiv.appendChild(div);
    });

    suggestionsDiv.style.display = places.length > 0 ? 'block' : 'none';
}

// Select autocomplete suggestion
function selectSuggestion(place) {
    document.getElementById('venueName').value = place.name;
    document.getElementById('venueAddress').value = place.formatted_address;
    document.getElementById('venueSuggestions').style.display = 'none';
}

// Setup venue name autocomplete
document.addEventListener('DOMContentLoaded', function() {
    const venueNameInput = document.getElementById('venueName');
    if (venueNameInput) {
        venueNameInput.addEventListener('input', function() {
            const query = this.value;
            if (query.length >= 3) {
                searchPlaces(query);
            } else {
                document.getElementById('venueSuggestions').style.display = 'none';
            }
        });
    }
});

// Hide suggestions when clicking outside
document.addEventListener('click', function(e) {
    if (!e.target.closest('#venueName')) {
        document.getElementById('venueSuggestions').style.display = 'none';
    }
});

// Initialize map when Google Maps loads
if (typeof google === 'undefined' || !google.maps) {
    document.addEventListener('DOMContentLoaded', function() {
        initMap();
    });
}
