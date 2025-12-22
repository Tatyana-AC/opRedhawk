# Trip Planner Setup Guide

This guide will help you set up the Trip Planner application with Google Maps integration.

## Prerequisites

- Python 3.11+
- Google Cloud Platform account
- Virtual environment activated

## 1. Install Dependencies

```bash
source venv/bin/activate
pip install -r requirements.txt
```

## 2. Database Setup

Run migrations to create the database tables:

```bash
python manage.py migrate
```

## 3. Create Admin User

Create a superuser to access the Django admin panel:

```bash
python manage.py createsuperuser
```

Follow the prompts to set up your admin credentials.

## 4. Google Maps API Setup

### Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Enter a project name (e.g., "Trip Planner")
4. Click "Create"

### Step 2: Enable Required APIs

1. In the Google Cloud Console, go to "APIs & Services" → "Library"
2. Search for and enable these APIs:
   - **Maps JavaScript API**
   - **Places API**
   - **Directions API**
   - **Geocoding API**

### Step 3: Create API Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "API Key"
3. Copy your API key
4. Click "Restrict Key" to secure it:
   - Under "Application restrictions", select "HTTP referrers"
   - Add: `http://localhost:8000/*` and `http://127.0.0.1:8000/*`
   - Under "API restrictions", select "Restrict key"
   - Choose the APIs you enabled above
5. Click "Save"

### Step 4: Add API Key to Your Project

1. Open [core/templates/core/trip_planner.html](core/templates/core/trip_planner.html)
2. Find line with `YOUR_API_KEY`
3. Replace it with your actual API key:

```html
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_ACTUAL_API_KEY&libraries=places&callback=initMap" async defer></script>
```

**IMPORTANT**: For production, move the API key to environment variables:

1. Add to your `.env` file:
```
GOOGLE_MAPS_API_KEY=your_api_key_here
```

2. Update [backend/settings.py](backend/settings.py):
```python
from decouple import config

GOOGLE_MAPS_API_KEY = config('GOOGLE_MAPS_API_KEY', default='')
```

3. Pass it to the template context in [core/views.py](core/views.py:15):
```python
def trip_planner(request):
    context = {
        'google_maps_api_key': settings.GOOGLE_MAPS_API_KEY
    }
    return render(request, 'core/trip_planner.html', context)
```

4. Update the template to use it:
```html
<script src="https://maps.googleapis.com/maps/api/js?key={{ google_maps_api_key }}&libraries=places&callback=initMap" async defer></script>
```

## 5. Run the Development Server

```bash
python manage.py runserver
```

## 6. Access the Application

- **Trip Planner**: http://127.0.0.1:8000/planner/
- **Admin Panel**: http://127.0.0.1:8000/admin/
- **Home Page**: http://127.0.0.1:8000/

## Features

### Trip Management
- Create multiple trips with different dates
- Add multiple days to each trip
- View all trips in the admin panel

### Venue Management
- Add venues with location search (powered by Google Places)
- Autocomplete suggestions as you type
- Specify venue type (restaurant, attraction, hotel, etc.)
- Set planned time and duration
- Add notes for each venue

### Map Features
- Interactive Google Map showing all venues
- Numbered markers for each location
- Route visualization between venues
- Automatic calculation of travel time and distance
- Walk, drive, or transit directions
- Auto-center map to show all venues

### Dynamic Features
- Add/remove venues dynamically
- Drag and reorder venues (coming soon)
- Real-time route updates
- Travel time calculations between venues
- Click venue to highlight on map

## API Endpoints

The application includes REST API endpoints for programmatic access:

- `GET /api/trips/` - List all trips
- `POST /api/trips/` - Create a new trip
- `GET /api/trips/<id>/` - Get trip details with days and venues
- `PUT /api/trips/<id>/` - Update a trip
- `DELETE /api/trips/<id>/` - Delete a trip
- `POST /api/trips/<id>/add-day/` - Add a day to a trip
- `POST /api/days/<id>/add-venue/` - Add a venue to a day
- `PUT /api/venues/<id>/` - Update a venue
- `DELETE /api/venues/<id>/` - Delete a venue

## Database Models

### Trip
- Name, start date, end date
- Can have multiple days
- Belongs to a user (optional)

### Day
- Day number and date
- Belongs to a trip
- Can have multiple venues

### Venue
- Name, type, address
- Latitude/longitude (auto-populated)
- Planned time and duration
- Travel time and distance (auto-calculated)
- Order within the day
- Google Place ID for accurate location

## Troubleshooting

### Map not loading
- Check that your Google Maps API key is valid
- Ensure all required APIs are enabled in Google Cloud Console
- Check browser console for error messages

### Geocoding not working
- Ensure Geocoding API is enabled
- Check API key restrictions
- Verify you haven't exceeded the free tier quota

### Routes not displaying
- Ensure Directions API is enabled
- Check that venues have valid addresses
- Verify at least 2 venues exist in a day

### Database errors
- Run migrations: `python manage.py migrate`
- Check that the database file has write permissions

## Next Steps

1. Add user authentication to save trips per user
2. Implement venue drag-and-drop reordering
3. Add export to PDF or calendar functionality
4. Include weather forecasts for trip dates
5. Add photo uploads for venues
6. Implement trip sharing with friends
7. Add budget tracking
8. Include restaurant reservations integration

## Cost Management

Google Maps API has a free tier that includes:
- $200 monthly credit
- First 28,000 map loads free
- First 40,000 directions requests free

Monitor your usage at: https://console.cloud.google.com/billing

For production use, set up billing alerts in Google Cloud Console.
