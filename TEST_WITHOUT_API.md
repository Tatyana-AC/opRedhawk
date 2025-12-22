# Test Trip Planner Without Google Maps API

You can now test the entire trip planner app **without needing a Google Maps API key!**

## Demo Mode Features

The app automatically runs in **Demo Mode** when Google Maps API is not available. You get:

✅ **Full venue management**
- Add venues with the modal form
- Edit venue details
- Delete venues
- All venue data is saved

✅ **Visual feedback**
- Beautiful gradient placeholder instead of map
- Clear message about demo mode
- All UI components work

✅ **Sample data**
- 4 pre-loaded venues to see the interface
- Travel times (randomly generated for demo)
- All venue information displays correctly

✅ **Multi-day support**
- Add new days
- Manage venues across multiple days
- Switch between days

## Quick Start (No API Key Needed!)

### 1. Start the Server

```bash
source venv/bin/activate
python manage.py runserver
```

### 2. Open Trip Planner

Visit: http://127.0.0.1:8000/planner/

### 3. What You'll See

**Left Panel:**
- Trip name and date (editable)
- Day 1 with 4 sample venues already loaded
- Day 2 (empty, ready for you to add venues)
- Add Venue and Add Day buttons

**Right Panel:**
- Beautiful purple gradient placeholder
- Message: "Demo Mode - Map functionality requires Google Maps API key"
- Note that you can still add and manage venues

## What You Can Test

### ✅ Add a New Venue
1. Click "Add Venue" button under Day 1 or Day 2
2. Fill in the form:
   - **Venue Name**: Any name (e.g., "Park Güell")
   - **Type**: Choose from dropdown (restaurant, attraction, etc.)
   - **Address**: Any address
   - **Time**: Pick a time (e.g., 10:00)
   - **Duration**: How long in minutes (e.g., 90)
   - **Notes**: Optional notes
3. Click "Save Venue"
4. Venue appears in the list with mock travel time/distance

### ✅ Edit a Venue
1. Hover over any venue in the list
2. Click the pencil (edit) icon
3. Modify any field
4. Click "Save Venue"
5. Changes appear immediately

### ✅ Delete a Venue
1. Hover over any venue
2. Click the trash (delete) icon
3. Confirm deletion
4. Venue is removed

### ✅ Add a New Day
1. Scroll to bottom of trip card
2. Click "Add Day" button
3. New day section appears
4. Add venues to the new day

### ✅ Select Venues
1. Click on any venue in the list
2. It highlights with blue border
3. In full mode, this would center the map

## Limitations in Demo Mode

❌ No real map display (purple gradient placeholder)
❌ No geocoding (coordinates are randomly generated)
❌ No route visualization
❌ No real travel time calculation (random values shown)
❌ No location autocomplete (shows demo suggestions)

## When You're Ready for Full Features

When you get a Google Maps API key:

1. Open [core/templates/core/trip_planner.html](core/templates/core/trip_planner.html:160)
2. Uncomment line 160 and add your API key:
```html
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_ACTUAL_API_KEY&libraries=places&callback=initMap" async defer></script>
```
3. Refresh the page
4. Full map functionality activates automatically!

## What Works the Same in Both Modes

- ✅ All UI components
- ✅ Add/edit/delete venues
- ✅ Multi-day management
- ✅ Form validation
- ✅ Data display
- ✅ Responsive design
- ✅ Beautiful styling matching screenshot

## Testing the Database

All your venues are stored client-side in demo mode. To test database integration:

### Option 1: Use the Admin Panel

1. Create a superuser:
```bash
python manage.py createsuperuser
```

2. Login at http://127.0.0.1:8000/admin/

3. Create trips, days, and venues manually

4. View them in the admin interface

### Option 2: Use the API

Test API endpoints with curl:

```bash
# Create a trip
curl -X POST http://127.0.0.1:8000/api/trips/ \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Trip", "start_date": "2025-12-25"}'

# Get all trips
curl http://127.0.0.1:8000/api/trips/
```

## Browser Console

Open browser developer tools (F12) and check console. You'll see:
```
Google Maps API not loaded - running in demo mode
Initializing demo mode...
```

This confirms demo mode is active and working correctly.

## Summary

**You can test 100% of the UI and venue management features without any API key!** The only things missing are the actual map display and real geocoding, but all the core functionality works perfectly.

Enjoy testing your trip planner! 🎉
