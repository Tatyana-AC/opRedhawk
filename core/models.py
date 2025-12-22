from django.db import models
from django.contrib.auth.models import User


class Trip(models.Model):
    """Model for a trip containing multiple days and venues"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='trips', null=True, blank=True)
    name = models.CharField(max_length=200)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} - {self.start_date}"


class Day(models.Model):
    """Model for a day within a trip"""
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='days')
    date = models.DateField()
    day_number = models.IntegerField()
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ['day_number']

    def __str__(self):
        return f"Day {self.day_number} - {self.date}"


class Venue(models.Model):
    """Model for a venue/location in the itinerary"""
    VENUE_TYPES = [
        ('restaurant', 'Restaurant'),
        ('attraction', 'Attraction'),
        ('hotel', 'Hotel'),
        ('activity', 'Activity'),
        ('other', 'Other'),
    ]

    day = models.ForeignKey(Day, on_delete=models.CASCADE, related_name='venues')
    name = models.CharField(max_length=200)
    venue_type = models.CharField(max_length=20, choices=VENUE_TYPES, default='other')
    address = models.CharField(max_length=500)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    planned_time = models.TimeField()
    duration_minutes = models.IntegerField(default=60)
    travel_time_minutes = models.IntegerField(null=True, blank=True)
    travel_distance_km = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    order = models.IntegerField()
    notes = models.TextField(blank=True)
    place_id = models.CharField(max_length=200, blank=True)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f"{self.name} at {self.planned_time}"
