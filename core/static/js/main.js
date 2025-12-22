// Custom JavaScript for Django App

document.addEventListener('DOMContentLoaded', function() {
    console.log('Django App loaded successfully!');

    // Auto-hide messages after 5 seconds
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(function(alert) {
        setTimeout(function() {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        }, 5000);
    });
});
