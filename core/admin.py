from django.contrib import admin
from .models import Trip, Day, Venue


class VenueInline(admin.TabularInline):
    model = Venue
    extra = 1
    fields = ('name', 'venue_type', 'planned_time', 'duration_minutes', 'address', 'order')


class DayInline(admin.TabularInline):
    model = Day
    extra = 1
    fields = ('day_number', 'date', 'notes')


@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display = ('name', 'start_date', 'end_date', 'created_at')
    list_filter = ('start_date', 'created_at')
    search_fields = ('name',)
    inlines = [DayInline]


@admin.register(Day)
class DayAdmin(admin.ModelAdmin):
    list_display = ('trip', 'day_number', 'date')
    list_filter = ('trip', 'date')
    search_fields = ('trip__name',)
    inlines = [VenueInline]


@admin.register(Venue)
class VenueAdmin(admin.ModelAdmin):
    list_display = ('name', 'day', 'venue_type', 'planned_time', 'address', 'order')
    list_filter = ('venue_type', 'day__trip')
    search_fields = ('name', 'address')
    ordering = ('day', 'order')
