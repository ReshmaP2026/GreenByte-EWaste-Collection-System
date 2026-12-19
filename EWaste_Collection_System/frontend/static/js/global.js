// Global JS Utilities

document.addEventListener('DOMContentLoaded', () => {
    // Auto fade out Flask flash messages
    const flashMessages = document.querySelectorAll('.alert-custom');
    flashMessages.forEach((alert) => {
        setTimeout(() => {
            // Apply fade transition
            alert.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
            alert.style.opacity = '0';
            alert.style.transform = 'translateX(100%)';
            setTimeout(() => {
                alert.remove();
            }, 600);
        }, 4000);
    });

    // Add navbar scroll effect
    const navbar = document.querySelector('.navbar-custom');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) {
                navbar.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
                navbar.style.background = 'rgba(46, 125, 50, 0.98) !important';
            } else {
                navbar.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08)';
                navbar.style.background = 'rgba(46, 125, 50, 0.95) !important';
            }
        });
    }
});
