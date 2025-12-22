# Trip Management Features

Complete guide to managing your trips in the Trip Planner.

## Overview

The trip planner now supports full trip management with the ability to:
- ✅ Edit trip names inline
- ✅ Delete trips with confirmation
- ✅ Create unlimited trips
- ✅ Switch between trips
- ✅ All changes saved automatically to database

## Trip Name Editing

### How to Edit a Trip Name

1. **Open the Trip Planner**: http://127.0.0.1:8000/planner/

2. **Select or create a trip** from the dropdown

3. **Click on the trip name** at the top of the trip card
   - The trip name is an editable text field
   - Current name is highlighted

4. **Type your new name**
   - Examples:
     - "Paris Summer Vacation 2025"
     - "Tokyo Business Trip"
     - "Barcelona Family Holiday"

5. **Press Enter or click away** from the field
   - Name is automatically saved to the database
   - Dropdown selector updates immediately
   - No manual save button needed

### What Happens When You Edit

```javascript
// On change event
updateTripName() {
  - Sends PUT request to /api/trips/{id}/
  - Updates trip name in database
  - Updates currentTrip object
  - Refreshes trip selector dropdown
  - Maintains trip selection
}
```

### Visual Feedback

- **Focus state**: Light background appears when editing
- **Auto-save**: Changes persist immediately
- **Dropdown update**: New name appears in selector

## Trip Deletion

### How to Delete a Trip

1. **Select the trip** you want to delete from the dropdown

2. **Look for the red trash icon** next to the trip name
   - Located in the trip card header
   - Red circular button with trash icon

3. **Click the trash button**

4. **Confirm deletion** in the dialog box
   - Dialog shows: "Are you sure you want to delete '{trip name}'?"
   - Warning: "This will permanently delete all days and venues in this trip."
   - Click "OK" to confirm or "Cancel" to abort

5. **Trip is deleted**
   - Removed from database
   - All associated days deleted
   - All venues in those days deleted
   - Success message displayed
   - Trip selector refreshes
   - UI returns to empty state

### What Gets Deleted

When you delete a trip, the following are **permanently removed**:

```
Trip (e.g., "Paris 2025")
├── Day 1
│   ├── Venue 1 (Eiffel Tower)
│   ├── Venue 2 (Louvre Museum)
│   └── Venue 3 (Restaurant)
├── Day 2
│   ├── Venue 4 (Versailles)
│   └── Venue 5 (Café)
└── Day 3
    └── All venues...

ALL OF THE ABOVE IS DELETED!
```

### Safety Features

1. **Confirmation Dialog**
   - Must confirm before deletion
   - Shows trip name for verification
   - Clear warning about permanent deletion

2. **No Accidental Deletions**
   - Cannot delete by accident
   - Explicit button click required
   - Confirmation required

3. **Database Cascade**
   - Django handles cascading deletes
   - Days deleted when trip deleted
   - Venues deleted when day deleted
   - Database remains consistent

### After Deletion

```javascript
deleteTripConfirm() {
  - Sends DELETE request to /api/trips/{id}/
  - Database removes trip and all related data
  - currentTrip set to null
  - Trip card hidden
  - Dropdown selector reset
  - Trip list refreshed
  - Alert shown: "Trip deleted successfully"
}
```

## UI Elements

### Trip Card Header Layout

```
┌─────────────────────────────────────────────┐
│  [Trip Name Input]              [🗑️]        │
│  Day 1 | [Date Input]                       │
└─────────────────────────────────────────────┘
```

### Trash Button Styling

- **Normal state**:
  - Light red background (rgba(220, 53, 69, 0.1))
  - Red trash icon (#dc3545)
  - 32px circular button

- **Hover state**:
  - Solid red background (#dc3545)
  - White trash icon
  - Scales up 10% (transform: scale(1.1))
  - Smooth transition (0.3s)

### Trip Name Input Styling

- **Normal state**:
  - Transparent background
  - Large font (1.3rem)
  - Bold weight (600)
  - No border

- **Focus state**:
  - Semi-transparent white background
  - Rounded corners
  - No outline

## API Integration

### Edit Trip Name

**Endpoint**: `PUT /api/trips/{id}/`

**Request**:
```json
{
  "name": "New Trip Name"
}
```

**Response**:
```json
{
  "status": "success"
}
```

### Delete Trip

**Endpoint**: `DELETE /api/trips/{id}/`

**Request**: (no body)

**Response**:
```json
{
  "status": "success"
}
```

**Database Actions**:
1. Find trip by ID
2. Delete all associated days (CASCADE)
3. Delete all venues in those days (CASCADE)
4. Delete trip record
5. Return success

## Complete Workflow Examples

### Example 1: Rename a Trip

```
User Action                    →  System Response
─────────────────────────────────────────────────────────
1. Click trip name field       →  Field gets focus, cursor appears
2. Type "Barcelona Summer"     →  Text updates in real-time
3. Press Enter                 →  PUT /api/trips/5/
4. (API completes)             →  Name saved to database
5. (Auto-reload)               →  Dropdown shows "Barcelona Summer"
6. Continue editing            →  New name persists
```

### Example 2: Delete a Trip

```
User Action                    →  System Response
─────────────────────────────────────────────────────────
1. Select "Tokyo Trip"         →  Trip loads with 3 days, 8 venues
2. Click trash icon            →  Confirmation dialog appears
3. Dialog shows:               →  "Delete 'Tokyo Trip'?"
                                  "This will delete all days & venues"
4. Click OK                    →  DELETE /api/trips/3/
5. (API completes)             →  Trip deleted from database
6. (UI updates)                →  Trip card hidden
7. (Reload trips)              →  Dropdown refreshed
8. Alert shown                 →  "Trip deleted successfully"
9. Ready for new trip          →  Can create or select another
```

### Example 3: Multiple Edits

```
User Action                    →  System Response
─────────────────────────────────────────────────────────
1. Create "New Trip"           →  Saved as ID 10
2. Rename to "Paris 2025"      →  PUT /api/trips/10/ (name)
3. Change date to 2025-06-15   →  PUT /api/trips/10/ (date)
4. Add venue "Eiffel Tower"    →  POST /api/days/1/add-venue/
5. Add venue "Louvre"          →  POST /api/days/1/add-venue/
6. Rename to "Paris Honeymoon" →  PUT /api/trips/10/ (name)
7. All saved to database       →  Can refresh browser, data persists
```

## Keyboard Shortcuts

### Trip Name Editing

- **Tab**: Focus trip name field
- **Type**: Edit name
- **Enter**: Save and blur
- **Escape**: Cancel edit (revert to saved)

## Testing Trip Management

### Test 1: Edit Trip Name

```bash
# 1. Open browser
open http://127.0.0.1:8000/planner/

# 2. Create a trip or select existing

# 3. Click trip name, type new name

# 4. Verify in database
sqlite3 db.sqlite3 "SELECT id, name FROM core_trip;"

# Should show updated name
```

### Test 2: Delete Trip

```bash
# 1. Note current trip count
curl http://127.0.0.1:8000/api/trips/ | python3 -m json.tool

# 2. Delete a trip via UI (click trash icon)

# 3. Check trips again
curl http://127.0.0.1:8000/api/trips/ | python3 -m json.tool

# Count should be one less
```

### Test 3: Delete via API

```bash
# Delete trip ID 2
curl -X DELETE http://127.0.0.1:8000/api/trips/2/

# Response: {"status": "success"}

# Verify deletion
curl http://127.0.0.1:8000/api/trips/

# Trip 2 should be gone
```

## Common Scenarios

### Scenario 1: Accidental Click on Trash

**Problem**: Clicked trash button by mistake

**Solution**:
- Confirmation dialog appears
- Click "Cancel" to abort
- Trip is NOT deleted
- No data loss

### Scenario 2: Want to Undo Deletion

**Problem**: Deleted trip, want it back

**Solution**:
- Deletion is permanent
- Cannot undo from UI
- Options:
  1. Recreate trip manually
  2. Restore from database backup
  3. Check admin panel for soft-delete (not implemented)

**Prevention**: Always confirm trip name in dialog before deleting

### Scenario 3: Delete Wrong Trip

**Problem**: Selected and deleted wrong trip

**Solution**:
- Once deleted, cannot recover
- Check database backup if available
- In future: Read dialog carefully before confirming

### Scenario 4: Trip Name Not Saving

**Problem**: Changed name but it reverts

**Solution**:
1. Check browser console for errors
2. Verify server is running
3. Check network tab in dev tools
4. Ensure database has write permissions

### Scenario 5: Cannot Delete Trip

**Problem**: Trash button doesn't work

**Solution**:
1. Check console for JavaScript errors
2. Verify trip is selected (currentTrip not null)
3. Check server logs for API errors
4. Try refreshing page

## Security Considerations

### Current Implementation

- ✅ No authentication required (development mode)
- ✅ Any user can delete any trip
- ✅ No soft delete (permanent deletion)
- ✅ No audit trail of deletions

### Production Recommendations

1. **Add Authentication**
   ```python
   @login_required
   def api_trip_detail(request, trip_id):
       trip = get_object_or_404(Trip, id=trip_id, user=request.user)
       # Only owner can delete
   ```

2. **Soft Delete**
   ```python
   class Trip(models.Model):
       deleted_at = models.DateTimeField(null=True, blank=True)

       # Mark as deleted instead of removing
   ```

3. **Audit Trail**
   ```python
   class TripDeletion(models.Model):
       trip_name = models.CharField(max_length=200)
       deleted_by = models.ForeignKey(User)
       deleted_at = models.DateTimeField(auto_now_add=True)
   ```

4. **Permissions**
   ```python
   # Check if user owns trip before allowing delete
   if trip.user != request.user and not request.user.is_staff:
       return JsonResponse({'error': 'Permission denied'}, status=403)
   ```

## Styling Reference

### CSS Classes

```css
.trip-title-section {
    /* Flex container for name and actions */
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.trip-name-input {
    /* Editable trip name */
    font-size: 1.3rem;
    font-weight: 600;
    background: transparent;
    border: none;
}

.trip-actions {
    /* Container for delete button */
    display: flex;
    gap: 8px;
}

.btn-trip-action {
    /* Delete button */
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: rgba(220, 53, 69, 0.1);
    color: #dc3545;
}

.btn-trip-action:hover {
    /* Delete button hover */
    background: #dc3545;
    color: white;
    transform: scale(1.1);
}
```

## Summary

You now have full trip management capabilities:

### ✅ What You Can Do

1. **Edit trip names** - Click, type, auto-saves
2. **Delete trips** - Click trash icon, confirm, permanently removed
3. **Create unlimited trips** - No limit on trip count
4. **Switch between trips** - Dropdown selector
5. **All changes persist** - Saved to database immediately

### ✅ Safety Features

1. Confirmation dialogs before deletion
2. Clear warnings about permanent deletion
3. Shows trip name in confirmation
4. Cannot delete by accident

### ✅ User Experience

1. No manual save buttons needed
2. Real-time updates to dropdown
3. Visual feedback on hover
4. Smooth transitions
5. Responsive design

Enjoy managing your trips! 🎉
