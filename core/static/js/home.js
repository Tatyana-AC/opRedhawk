// Fun Home Page Interactions

document.addEventListener('DOMContentLoaded', function() {
    // Add parallax effect to hero section
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const heroContent = document.querySelector('.hero-content');
        const floatingEmojis = document.querySelectorAll('.floating-emoji');

        if (heroContent) {
            heroContent.style.transform = `translateY(${scrolled * 0.3}px)`;
            heroContent.style.opacity = 1 - (scrolled / 600);
        }

        floatingEmojis.forEach((emoji, index) => {
            const speed = 0.1 + (index * 0.05);
            emoji.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });

    // Add hover effect to feature cards
    const featureCards = document.querySelectorAll('.feature-card');

    featureCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });

    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
                entry.target.style.opacity = '1';
            }
        });
    }, observerOptions);

    // Observe all feature cards
    featureCards.forEach(card => {
        card.style.opacity = '0';
        observer.observe(card);
    });

    // Add stagger delay to cards
    featureCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
    });

    // Add click ripple effect to buttons
    const buttons = document.querySelectorAll('.btn-hero, .btn-cta');

    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');

            this.appendChild(ripple);

            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });

    // Random emoji rotation for decoration
    const decorationEmojis = document.querySelectorAll('.decoration-emoji, .floating-emoji');

    decorationEmojis.forEach(emoji => {
        setInterval(() => {
            const randomRotation = Math.random() * 360;
            emoji.style.transform += ` rotate(${randomRotation}deg)`;
        }, 5000);
    });

    // Add gradient animation to gradient text
    const gradientText = document.querySelector('.gradient-text');
    if (gradientText) {
        let hue = 0;
        setInterval(() => {
            hue = (hue + 1) % 360;
            gradientText.style.filter = `hue-rotate(${hue}deg)`;
        }, 50);
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Add mouse move effect to hero section
    const heroSection = document.querySelector('.hero-section');
    if (heroSection) {
        heroSection.addEventListener('mousemove', function(e) {
            const { clientX, clientY } = e;
            const { offsetWidth, offsetHeight } = this;

            const xPercent = (clientX / offsetWidth - 0.5) * 20;
            const yPercent = (clientY / offsetHeight - 0.5) * 20;

            const floatingEmojis = this.querySelectorAll('.floating-emoji');
            floatingEmojis.forEach((emoji, index) => {
                const speed = 1 + (index * 0.2);
                emoji.style.transform = `translate(${xPercent * speed}px, ${yPercent * speed}px)`;
            });
        });
    }

    // Console easter egg
    console.log('%c🎉 Welcome to Trip Planner! 🗺️', 'font-size: 20px; color: #667eea; font-weight: bold;');
    console.log('%cStart planning your dream adventure today!', 'font-size: 14px; color: #764ba2;');
});

// Add CSS for ripple effect
const style = document.createElement('style');
style.textContent = `
    .btn-hero, .btn-cta {
        position: relative;
        overflow: hidden;
    }

    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: ripple-animation 0.6s ease-out;
        pointer-events: none;
    }

    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
