# Trip Planner - Quick Start Guide

## What You Have

A fully functional Django trip planner application that matches your screenshot with:

- **Dynamic venue management** - Add/remove locations on the fly
- **Google Maps integration** - Real-time map with markers and routes
- **Travel calculations** - Automatic distance and time between venues
- **Multi-day support** - Plan trips across multiple days
- **Location autocomplete** - Google Places API integration
- **Beautiful UI** - Matches your screenshot design

## Files Created

### Models ([core/models.py](core/models.py))
- `Trip` - Main trip container
- `Day` - Individual days within a trip
- `Venue` - Locations/stops in your itinerary

### Templates
- [core/templates/core/trip_planner.html](core/templates/core/trip_planner.html) - Main trip planner interface
- [core/templates/core/home.html](core/templates/core/home.html) - Updated homepage

### Static Files
- [core/static/css/trip_planner.css](core/static/css/trip_planner.css) - Custom styling to match screenshot
- [core/static/js/trip_planner.js](core/static/js/trip_planner.js) - Google Maps integration and venue management

### Backend
- [core/views.py](core/views.py) - Views and API endpoints
- [core/urls.py](core/urls.py) - URL routing
- [core/admin.py](core/admin.py) - Admin panel configuration

## Getting Started (5 Minutes)

### 1. Get Google Maps API Key

**You MUST do this first** - the map won't work without it!

1. Go to https://console.cloud.google.com/
2. Create a new project
3. Enable these APIs:
   - Maps JavaScript API
   - Places API
   - Directions API
   - Geocoding API
4. Create credentials → API Key
5. Copy your API key

### 2. Add API Key to Project

Open [core/templates/core/trip_planner.html](core/templates/core/trip_planner.html) and find line 152:

```html
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY&libraries=places&callback=initMap" async defer></script>
```

Replace `YOUR_API_KEY` with your actual key.

### 3. Start the Server

```bash
source venv/bin/activate
python manage.py runserver
```

### 4. Open Trip Planner

Visit: http://127.0.0.1:8000/planner/

## How to Use

### Adding Venues

1. Click "Add Venue" button
2. Start typing a venue name - autocomplete suggestions will appear
3. Select from suggestions or enter manually
4. Choose venue type (restaurant, attraction, etc.)
5. Set time and duration
6. Click "Save Venue"

### Managing the Map

- **Markers** are numbered in order
- **Click a venue** to highlight it and center on map
- **Routes** are automatically drawn between venues
- **Travel times** show walking time/distance by default
- Click marker to select that venue

### Adding Days

- Click "Add Day" at the bottom to add another day to your trip
- Each day has its own venue list and timeline

### Editing/Deleting

- **Hover over a venue** to see edit/delete buttons
- **Click edit** to modify venue details
- **Click delete** to remove (with confirmation)

## Key Features

### Dynamic Location List
✅ Add venues dynamically
✅ Remove venues
✅ Edit venue details
✅ Multiple days support
✅ Reordering (in progress)

### Google Maps Integration
✅ Real-time location search
✅ Address autocomplete
✅ Geocoding for accurate placement
✅ Route calculation
✅ Travel time/distance
✅ Walking directions (default)

### Infrastructure for Multiple Trips
✅ Database models support multiple trips
✅ Each trip can have multiple days
✅ Admin panel to manage all trips
✅ API endpoints for programmatic access

## API Endpoints (For Future Development)

```
GET    /api/trips/              - List all trips
POST   /api/trips/              - Create new trip
GET    /api/trips/1/            - Get trip details
PUT    /api/trips/1/            - Update trip
DELETE /api/trips/1/            - Delete trip
POST   /api/trips/1/add-day/    - Add day to trip
POST   /api/days/1/add-venue/   - Add venue to day
PUT    /api/venues/1/           - Update venue
DELETE /api/venues/1/           - Delete venue
```

## Admin Panel

Access at: http://127.0.0.1:8000/admin/

**First time?** Create admin user:
```bash
python manage.py createsuperuser
```

From admin you can:
- View all trips, days, and venues
- Manually add/edit data
- Bulk operations
- User management

## Current Limitations & Next Steps

### Currently Working
✅ Single trip view
✅ Add/remove venues
✅ Google Maps integration
✅ Travel time calculations
✅ Multi-day support

### To Implement
⏳ Multiple trip selection/switching
⏳ Drag-and-drop reordering
⏳ Different travel modes (drive, transit)
⏳ Save trips to database (currently client-side only)
⏳ User authentication
⏳ Trip sharing

## Project Structure

```
core/
├── models.py              # Database models
├── views.py               # Views and API endpoints
├── urls.py                # URL routing
├── admin.py               # Admin configuration
├── templates/core/
│   ├── base.html         # Base template
│   ├── home.html         # Homepage
│   └── trip_planner.html # Trip planner UI
└── static/
    ├── css/
    │   ├── style.css           # General styles
    │   └── trip_planner.css    # Trip planner styles
    └── js/
        ├── main.js             # General JS
        └── trip_planner.js     # Trip planner logic
```

## Troubleshooting

### Map not loading?
- Check API key is correct
- Ensure all 4 APIs are enabled in Google Cloud
- Check browser console for errors

### Venues not geocoding?
- Verify Geocoding API is enabled
- Check API key has no restrictions blocking localhost
- Try with more specific addresses

### Routes not showing?
- Need at least 2 venues in a day
- Check Directions API is enabled
- Verify addresses are valid

### Database errors?
```bash
python manage.py migrate
python manage.py makemigrations
python manage.py migrate
```

## Support

For detailed setup instructions, see [SETUP_GUIDE.md](SETUP_GUIDE.md)

For questions about Django Code features:
- Run `/help` command
- Visit: https://github.com/anthropics/claude-code/issues
