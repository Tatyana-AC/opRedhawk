from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('profile/', views.profile, name='profile'),
    path('planner/', views.trip_planner, name='trip_planner'),
    path('planner/<int:trip_id>/', views.trip_detail, name='trip_detail'),

    # API endpoints
    path('api/trips/', views.api_trips, name='api_trips'),
    path('api/trips/<int:trip_id>/', views.api_trip_detail, name='api_trip_detail'),
    path('api/trips/<int:trip_id>/add-day/', views.api_add_day, name='api_add_day'),
    path('api/days/<int:day_id>/add-venue/', views.api_add_venue, name='api_add_venue'),
    path('api/venues/<int:venue_id>/', views.api_venue_detail, name='api_venue_detail'),
]
