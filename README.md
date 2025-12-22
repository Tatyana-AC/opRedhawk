# Django Project Backend

A Django web application with base templates and Bootstrap styling.

## Project Structure

```
.
├── backend/              # Django project configuration
│   ├── settings.py      # Project settings
│   ├── urls.py          # Main URL configuration
│   ├── wsgi.py          # WSGI configuration
│   └── asgi.py          # ASGI configuration
├── core/                # Core application
│   ├── templates/       # HTML templates
│   │   └── core/
│   │       ├── base.html    # Base template
│   │       └── home.html    # Home page
│   ├── static/          # Static files
│   │   ├── css/
│   │   │   └── style.css
│   │   ├── js/
│   │   │   └── main.js
│   │   └── images/
│   ├── views.py         # View functions
│   └── urls.py          # App URL configuration
├── venv/                # Virtual environment
├── manage.py            # Django management script
└── requirements.txt     # Python dependencies

```

## Installed Packages

- Django 5.2.9
- Django REST Framework 3.16.1
- Python Decouple 3.8
- Pillow 12.0.0

## Setup Instructions

### 1. Activate Virtual Environment

```bash
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Run Migrations

```bash
python manage.py migrate
```

### 4. Create Superuser (Optional)

```bash
python manage.py createsuperuser
```

### 5. Run Development Server

```bash
python manage.py runserver
```

Visit http://127.0.0.1:8000/ to see your application.
Visit http://127.0.0.1:8000/admin/ to access the admin panel.
Visit http://127.0.0.1:8000/planner/ for the trip planner.

## Testing Without Google Maps API

**Good news!** You can test the trip planner immediately without a Google Maps API key.

The app runs in **Demo Mode** which includes:
- ✅ Full venue management (add, edit, delete)
- ✅ Multi-day support
- ✅ Beautiful UI matching the design
- ✅ Sample data pre-loaded
- ✅ Mock travel times and distances

See [TEST_WITHOUT_API.md](TEST_WITHOUT_API.md) for details.

To enable full map functionality later, see [SETUP_GUIDE.md](SETUP_GUIDE.md).

## Templates

The project includes a base Bootstrap 5 template with:

- Responsive navigation bar
- Message display system
- Footer
- Custom CSS and JavaScript files
- Three-column card layout on home page

## Static Files

Static files are organized in the `core/static/` directory:

- `css/style.css` - Custom styles
- `js/main.js` - Custom JavaScript
- `images/` - Image assets

## Environment Variables

Copy `.env.example` to `.env` and update with your settings:

```bash
cp .env.example .env
```

## Development

To create a new app:

```bash
python manage.py startapp app_name
```

Remember to add it to `INSTALLED_APPS` in [backend/settings.py](backend/settings.py).

## Production

Before deploying to production:

1. Set `DEBUG = False` in settings
2. Update `ALLOWED_HOSTS`
3. Use environment variables for sensitive data
4. Collect static files: `python manage.py collectstatic`
5. Use a production database (PostgreSQL recommended)
6. Set up proper logging
