from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from .models import Trip, Day, Venue
import json
from datetime import datetime, timedelta


def home(request):
    """Home page view"""
    return render(request, 'core/home.html')


def profile(request):
    """User profile view"""
    from datetime import date

    # Get user's trips or all trips if not authenticated
    if request.user.is_authenticated:
        trips = Trip.objects.filter(user=request.user)
    else:
        trips = Trip.objects.all()

    # Calculate stats
    total_trips = trips.count()
    total_venues = Venue.objects.filter(day__trip__in=trips).count()
    upcoming_trips = trips.filter(start_date__gte=date.today()).count()

    context = {
        'trips': trips,
        'total_trips': total_trips,
        'total_venues': total_venues,
        'upcoming_trips': upcoming_trips,
    }
    return render(request, 'core/profile.html', context)


def trip_planner(request):
    """Trip planner view"""
    trips = Trip.objects.all()
    context = {
        'trips': trips
    }
    return render(request, 'core/trip_planner.html', context)


def trip_detail(request, trip_id):
    """Trip detail view"""
    trip = get_object_or_404(Trip, id=trip_id)
    context = {
        'trip': trip
    }
    return render(request, 'core/trip_planner.html', context)


# API Views
@csrf_exempt
@require_http_methods(["GET", "POST"])
def api_trips(request):
    """List all trips or create a new trip"""
    if request.method == 'GET':
        trips = Trip.objects.all()
        data = [{
            'id': trip.id,
            'name': trip.name,
            'start_date': trip.start_date.isoformat(),
            'end_date': trip.end_date.isoformat() if trip.end_date else None,
        } for trip in trips]
        return JsonResponse({'trips': data})

    elif request.method == 'POST':
        data = json.loads(request.body)

        # Parse date string to date object
        start_date_str = data.get('start_date')
        if start_date_str:
            from datetime import datetime
            start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()
        else:
            from datetime import date
            start_date = date.today()

        trip = Trip.objects.create(
            name=data.get('name', 'New Trip'),
            start_date=start_date,
            end_date=data.get('end_date')
        )

        # Create first day
        Day.objects.create(
            trip=trip,
            date=trip.start_date,
            day_number=1
        )

        return JsonResponse({
            'id': trip.id,
            'name': trip.name,
            'start_date': trip.start_date.isoformat()
        })


@csrf_exempt
@require_http_methods(["GET", "PUT", "DELETE"])
def api_trip_detail(request, trip_id):
    """Get, update or delete a specific trip"""
    trip = get_object_or_404(Trip, id=trip_id)

    if request.method == 'GET':
        days = []
        for day in trip.days.all():
            venues = [{
                'id': v.id,
                'name': v.name,
                'type': v.venue_type,
                'address': v.address,
                'lat': float(v.latitude) if v.latitude else None,
                'lng': float(v.longitude) if v.longitude else None,
                'time': v.planned_time.strftime('%H:%M'),
                'duration': v.duration_minutes,
                'travelTime': v.travel_time_minutes,
                'travelDistance': float(v.travel_distance_km) if v.travel_distance_km else None,
                'order': v.order,
                'notes': v.notes
            } for v in day.venues.all()]

            days.append({
                'id': day.id,
                'dayNumber': day.day_number,
                'date': day.date.isoformat(),
                'venues': venues
            })

        return JsonResponse({
            'id': trip.id,
            'name': trip.name,
            'startDate': trip.start_date.isoformat(),
            'endDate': trip.end_date.isoformat() if trip.end_date else None,
            'days': days
        })

    elif request.method == 'PUT':
        data = json.loads(request.body)
        trip.name = data.get('name', trip.name)

        # Parse date strings if provided
        if data.get('start_date'):
            from datetime import datetime
            start_date_str = data.get('start_date')
            trip.start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()

        if data.get('end_date'):
            from datetime import datetime
            end_date_str = data.get('end_date')
            trip.end_date = datetime.strptime(end_date_str, '%Y-%m-%d').date()

        trip.save()
        return JsonResponse({'status': 'success'})

    elif request.method == 'DELETE':
        trip.delete()
        return JsonResponse({'status': 'success'})


@csrf_exempt
@require_http_methods(["POST"])
def api_add_day(request, trip_id):
    """Add a new day to a trip"""
    trip = get_object_or_404(Trip, id=trip_id)
    data = json.loads(request.body)

    last_day = trip.days.order_by('-day_number').first()
    new_day_number = last_day.day_number + 1 if last_day else 1

    if last_day:
        new_date = last_day.date + timedelta(days=1)
    else:
        new_date = trip.start_date

    day = Day.objects.create(
        trip=trip,
        date=data.get('date', new_date),
        day_number=new_day_number
    )

    return JsonResponse({
        'id': day.id,
        'dayNumber': day.day_number,
        'date': day.date.isoformat()
    })


@csrf_exempt
@require_http_methods(["POST"])
def api_add_venue(request, day_id):
    """Add a venue to a day"""
    day = get_object_or_404(Day, id=day_id)
    data = json.loads(request.body)

    # Get next order number
    last_venue = day.venues.order_by('-order').first()
    next_order = last_venue.order + 1 if last_venue else 1

    venue = Venue.objects.create(
        day=day,
        name=data.get('name'),
        venue_type=data.get('type', 'other'),
        address=data.get('address'),
        latitude=data.get('lat'),
        longitude=data.get('lng'),
        planned_time=data.get('time'),
        duration_minutes=data.get('duration', 60),
        order=next_order,
        notes=data.get('notes', ''),
        place_id=data.get('place_id', '')
    )

    return JsonResponse({
        'id': venue.id,
        'name': venue.name,
        'order': venue.order
    })


@csrf_exempt
@require_http_methods(["PUT", "DELETE"])
def api_venue_detail(request, venue_id):
    """Update or delete a venue"""
    venue = get_object_or_404(Venue, id=venue_id)

    if request.method == 'PUT':
        data = json.loads(request.body)
        venue.name = data.get('name', venue.name)
        venue.venue_type = data.get('type', venue.venue_type)
        venue.address = data.get('address', venue.address)
        venue.latitude = data.get('lat', venue.latitude)
        venue.longitude = data.get('lng', venue.longitude)
        venue.planned_time = data.get('time', venue.planned_time)
        venue.duration_minutes = data.get('duration', venue.duration_minutes)
        venue.travel_time_minutes = data.get('travelTime', venue.travel_time_minutes)
        venue.travel_distance_km = data.get('travelDistance', venue.travel_distance_km)
        venue.notes = data.get('notes', venue.notes)
        venue.save()
        return JsonResponse({'status': 'success'})

    elif request.method == 'DELETE':
        venue.delete()
        return JsonResponse({'status': 'success'})
