// Divine Fitness - Main JavaScript

document.addEventListener('DOMContentLoaded', function() {
    
    // ========================================
    // Navbar Particles Animation
    // ========================================
    const particlesCanvas = document.getElementById('navParticles');
    if (particlesCanvas) {
        const ctx = particlesCanvas.getContext('2d');
        const navbar = document.querySelector('.navbar');
        
        function resizeCanvas() {
            particlesCanvas.width = navbar.offsetWidth;
            particlesCanvas.height = navbar.offsetHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        
        const particles = [];
        const particleCount = 30;
        
        class Particle {
            constructor() {
                this.reset();
            }
            
            reset() {
                this.x = Math.random() * particlesCanvas.width;
                this.y = Math.random() * particlesCanvas.height;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.vy = (Math.random() - 0.5) * 0.5;
                this.radius = Math.random() * 2 + 1;
                this.opacity = Math.random() * 0.5 + 0.2;
            }
            
            update() {
                this.x += this.vx;
                this.y += this.vy;
                
                if (this.x < 0 || this.x > particlesCanvas.width) this.vx *= -1;
                if (this.y < 0 || this.y > particlesCanvas.height) this.vy *= -1;
            }
            
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(253, 203, 110, ${this.opacity})`;
                ctx.fill();
            }
        }
        
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
        
        function animateParticles() {
            ctx.clearRect(0, 0, particlesCanvas.width, particlesCanvas.height);
            
            particles.forEach(particle => {
                particle.update();
                particle.draw();
            });
            
            // Draw connections — batched into one path, squared-distance check avoids sqrt
            ctx.beginPath();
            ctx.lineWidth = 0.5;
            particles.forEach((p1, i) => {
                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dx = p1.x - p2.x;
                    const dy = p1.y - p2.y;
                    if (dx * dx + dy * dy < 10000) { // 100² threshold, no sqrt needed
                        ctx.moveTo(p1.x, p1.y);
                        ctx.lineTo(p2.x, p2.y);
                    }
                }
            });
            ctx.strokeStyle = 'rgba(253, 203, 110, 0.18)';
            ctx.stroke();
            
            requestAnimationFrame(animateParticles);
        }
        
        animateParticles();
    }
    
    // ========================================
    // Navbar Mouse Tracking Effect
    // ========================================
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        navbar.addEventListener('mousemove', (e) => {
            const rect = navbar.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            navbar.style.setProperty('--mouse-x', `${x}%`);
            navbar.style.setProperty('--mouse-y', `${y}%`);
        });
    }

    // ========================================
    // Magnetic Nav Links Effect
    // ========================================
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        let cachedRect = null;

        link.addEventListener('mouseenter', function() {
            cachedRect = this.getBoundingClientRect(); // one reflow on enter, cached for mousemove
            this.style.transform = 'translateY(-2px) scale(1.05)';
        });

        link.addEventListener('mousemove', function(e) {
            if (!cachedRect) return;
            const x = e.clientX - cachedRect.left - cachedRect.width / 2;
            const y = e.clientY - cachedRect.top - cachedRect.height / 2;
            this.style.transform = `translateY(-2px) scale(1.05) translate(${x * 0.1}px, ${y * 0.1}px)`;
        });

        link.addEventListener('mouseleave', function() {
            cachedRect = null;
            this.style.transform = 'translateY(0) scale(1) translate(0, 0)';
        });
    });

    // ========================================
    // Smooth Scroll Active Link Detection
    // ========================================
    const sections = document.querySelectorAll('section[id]');
    
    function updateActiveLink() {
        const scrollY = window.pageYOffset;
        
        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop - 100;
            const sectionId = section.getAttribute('id');
            const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);
            
            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinks.forEach(link => link.classList.remove('active'));
                if (navLink) navLink.classList.add('active');
            }
        });
    }
    
    updateActiveLink(); // initial call

    // ========================================
    // Text Pressure Effect for Logo
    // ========================================
    const logoText = document.querySelector('.logo span');
    if (logoText) {
        const text = logoText.textContent;
        logoText.innerHTML = '';
        
        text.split('').forEach(char => {
            const span = document.createElement('span');
            span.className = 'logo-char';
            span.textContent = char === ' ' ? '\u00A0' : char;
            logoText.appendChild(span);
        });

        const chars = logoText.querySelectorAll('.logo-char');

        // Cache char center positions on mouseenter (one reflow) instead of per-mousemove (14 reflows)
        let charCenterXs = [];
        logoText.addEventListener('mouseenter', () => {
            const containerLeft = logoText.getBoundingClientRect().left;
            charCenterXs = Array.from(chars).map(c => {
                const r = c.getBoundingClientRect();
                return r.left + r.width / 2 - containerLeft;
            });
        });

        logoText.addEventListener('mousemove', (e) => {
            if (charCenterXs.length === 0) return;
            const containerLeft = logoText.getBoundingClientRect().left;
            const x = e.clientX - containerLeft;

            chars.forEach((char, index) => {
                const charX = charCenterXs[index];
                const distance = Math.abs(x - charX);
                const maxDistance = 100;
                const influence = Math.max(0, 1 - distance / maxDistance);

                const weight = 400 + influence * 500;
                const scale = 1 + influence * 0.3;
                const skew = (x < charX ? -1 : 1) * influence * 10;

                char.style.fontWeight = weight;
                char.style.transform = `scale(${scale}) skewX(${skew}deg)`;
                char.style.color = influence > 0.5 ? '#fdcb6e' : '#ff4757';
            });
        });

        logoText.addEventListener('mouseleave', () => {
            chars.forEach(char => {
                char.style.fontWeight = '700';
                char.style.transform = 'scale(1) skewX(0deg)';
                char.style.color = '#ff4757';
            });
        });
    }

    // ========================================
    // Magic Bento Effect for Cards
    // ========================================
    const bentoCards = document.querySelectorAll('.class-card, .pricing-card, .facility-card, .trainer-card');
    
    bentoCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            
            card.style.setProperty('--mouse-x', `${x}%`);
            card.style.setProperty('--mouse-y', `${y}%`);
            
            // Magnetism effect
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const deltaX = (e.clientX - centerX) / 20;
            const deltaY = (e.clientY - centerY) / 20;
            
            card.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translate(0, 0)';
        });

        // Click ripple effect
        card.addEventListener('click', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const ripple = document.createElement('div');
            ripple.style.cssText = `
                position: absolute;
                left: ${x}px;
                top: ${y}px;
                width: 0;
                height: 0;
                border-radius: 50%;
                background: rgba(253, 203, 110, 0.5);
                transform: translate(-50%, -50%);
                animation: rippleEffect 0.6s ease-out;
                pointer-events: none;
                z-index: 100;
            `;
            
            card.style.position = 'relative';
            card.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });

    // Add ripple animation (defined in style.css, no injection needed)

    // ========================================
    // Testimonials Carousel
    // ========================================
    const testimonialsTrack = document.getElementById('testimonialsTrack');
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    const prevBtn = document.getElementById('prevTestimonial');
    const nextBtn = document.getElementById('nextTestimonial');
    const dotsContainer = document.querySelector('.carousel-dots');
    let currentTestimonial = 0;

    function updateTestimonials() {
        testimonialCards.forEach((card, index) => {
            card.classList.remove('active');
            if (index === currentTestimonial) {
                card.classList.add('active');
            }
        });

        if (testimonialsTrack) {
            testimonialsTrack.style.transform = `translateX(-${currentTestimonial * 100}%)`;
        }

        // Update dots if they exist
        const dots = dotsContainer?.querySelectorAll('.dot');
        if (dots) {
            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === currentTestimonial);
            });
        }
    }

    function nextTestimonial() {
        currentTestimonial = (currentTestimonial + 1) % testimonialCards.length;
        updateTestimonials();
    }

    function prevTestimonial() {
        currentTestimonial = (currentTestimonial - 1 + testimonialCards.length) % testimonialCards.length;
        updateTestimonials();
    }

    function goToTestimonial(index) {
        currentTestimonial = index;
        updateTestimonials();
    }

    if (nextBtn) nextBtn.addEventListener('click', nextTestimonial);
    if (prevBtn) prevBtn.addEventListener('click', prevTestimonial);

    // Auto-play carousel
    let autoplayInterval = setInterval(nextTestimonial, 5000);

    // Pause autoplay on hover
    if (testimonialsTrack) {
        testimonialsTrack.addEventListener('mouseenter', () => {
            clearInterval(autoplayInterval);
        });

        testimonialsTrack.addEventListener('mouseleave', () => {
            autoplayInterval = setInterval(nextTestimonial, 5000);
        });
    }

    // ========================================
    // Contact Form Validation & Submission
    // ========================================
    const contactForm = document.getElementById('contactForm');

    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form values
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const phone = document.getElementById('phone').value;
            const interest = document.getElementById('interest').value;
            const message = document.getElementById('message').value;

            // Basic validation
            if (!name || !email || !message) {
                alert('Please fill in all required fields.');
                return;
            }

            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('Please enter a valid email address.');
                return;
            }

            // Success message
            alert('Thank you for your message! We will get back to you soon.');
            
            // Reset form
            contactForm.reset();
            
            // In a real application, you would send this data to a server
            console.log({
                name,
                email,
                phone,
                interest,
                message
            });
        });

        // Add input validation effects
        const inputs = contactForm.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                if (this.value.trim() !== '') {
                    this.style.borderColor = 'var(--success)';
                } else if (this.hasAttribute('required')) {
                    this.style.borderColor = 'var(--primary-color)';
                }
            });

            input.addEventListener('focus', function() {
                this.style.borderColor = 'var(--primary-color)';
            });
        });
    }

    // ========================================
    // Scroll Animation
    // ========================================
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Observe elements with fade-in class
    const fadeElements = document.querySelectorAll('.fade-in');
    fadeElements.forEach(el => observer.observe(el));

    // Add fade-in class to sections for animation
    const animatedSections = document.querySelectorAll('.class-card, .pricing-card, .facility-card, .trainer-card');
    animatedSections.forEach(el => {
        el.classList.add('fade-in');
        observer.observe(el);
    });

    // ========================================
    // Floating Join Button (handled by unified scroll handler below)
    // ========================================
    const floatingBtn = document.getElementById('floatingBtn');

    // ========================================
    // Smooth Scroll for Anchor Links
    // ========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            
            if (target) {
                const offsetTop = target.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ========================================
    // Newsletter Form
    // ========================================
    const newsletterForm = document.querySelector('.newsletter-form');

    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const emailInput = this.querySelector('input[type="email"]');
            const email = emailInput.value;

            if (email) {
                alert('Thank you for subscribing! Check your email for confirmation.');
                emailInput.value = '';
            }
        });
    }

    // ========================================
    // Pricing Card Hover Effect Enhancement
    // ========================================
    const pricingCards = document.querySelectorAll('.pricing-card');
    
    pricingCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            pricingCards.forEach(c => {
                if (c !== this && !c.classList.contains('featured')) {
                    c.style.opacity = '0.7';
                }
            });
        });

        card.addEventListener('mouseleave', function() {
            pricingCards.forEach(c => {
                c.style.opacity = '1';
            });
        });
    });

    // ========================================
    // Gallery Lightbox (Simple Implementation)
    // ========================================
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    galleryItems.forEach(item => {
        item.addEventListener('click', function() {
            const img = this.querySelector('img');
            if (img) {
                const lightbox = document.createElement('div');
                lightbox.style.cssText = `
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.9);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 9999;
                    cursor: pointer;
                `;
                
                const lightboxImg = document.createElement('img');
                lightboxImg.src = img.src;
                lightboxImg.style.cssText = `
                    max-width: 90%;
                    max-height: 90%;
                    object-fit: contain;
                `;
                
                lightbox.appendChild(lightboxImg);
                document.body.appendChild(lightbox);
                
                lightbox.addEventListener('click', function() {
                    document.body.removeChild(lightbox);
                });
            }
        });
    });

    // ========================================
    // YouTube Video Background — Facade lazy-load
    // ========================================
    const muteToggle = document.getElementById('muteToggle');
    const heroFacade = document.getElementById('heroVideoFacade');
    let player;
    let isMuted = true;
    let videoLoaded = false;

    const YT_VIDEO_ID = 'Sc7LUjbKBHw';
    const YT_EMBED_SRC = `https://www.youtube.com/embed/${YT_VIDEO_ID}?autoplay=1&mute=1&loop=1&playlist=${YT_VIDEO_ID}&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&enablejsapi=1`;

    function loadYouTubeVideo() {
        if (videoLoaded) return;
        videoLoaded = true;

        const iframe = document.createElement('iframe');
        iframe.id = 'heroVideo';
        iframe.src = YT_EMBED_SRC;
        iframe.frameBorder = '0';
        iframe.allow = 'autoplay; encrypted-media';
        iframe.setAttribute('allowfullscreen', '');
        iframe.style.cssText = 'position:absolute;top:50%;left:50%;width:100vw;height:100vh;min-width:100%;min-height:100%;transform:translate(-50%,-50%);pointer-events:none;z-index:0;';

        if (heroFacade) {
            heroFacade.parentNode.insertBefore(iframe, heroFacade);
            heroFacade.classList.add('loaded'); // hides the facade
        }

        // Load YT API for mute control
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);

        window.onYouTubeIframeAPIReady = function() {
            player = new YT.Player('heroVideo', {
                events: { 'onReady': function() {} }
            });
        };
    }

    // Load video on facade click (user intent)
    if (heroFacade) {
        heroFacade.addEventListener('click', loadYouTubeVideo, { once: true });
    }

    // Also auto-load after page is idle (requestIdleCallback) so video plays on revisit
    if ('requestIdleCallback' in window) {
        requestIdleCallback(loadYouTubeVideo, { timeout: 3000 });
    } else {
        setTimeout(loadYouTubeVideo, 3000);
    }

    // Mute/Unmute toggle
    if (muteToggle) {
        muteToggle.addEventListener('click', function() {
            if (player && typeof player.isMuted === 'function') {
                if (isMuted) {
                    player.unMute();
                    isMuted = false;
                    this.classList.add('unmuted');
                    this.querySelector('i').className = 'fas fa-volume-up';
                    this.title = 'Mute Audio';
                } else {
                    player.mute();
                    isMuted = true;
                    this.classList.remove('unmuted');
                    this.querySelector('i').className = 'fas fa-volume-mute';
                    this.title = 'Unmute Audio';
                }
            }
        });
    }

    // ========================================
    // Parallax Effect for Hero Background (handled by unified scroll handler below)
    // ========================================
    const heroBackground = document.querySelector('.hero-background');

    // ========================================
    // Unified rAF-throttled scroll handler
    // Replaces 4 separate scroll listeners with one, reducing scroll-frame work
    // ========================================
    let scrollTicking = false;
    function handleScroll() {
        const scrollY = window.pageYOffset;

        // Navbar scrolled class
        if (navbar) {
            navbar.classList.toggle('scrolled', scrollY > 50);
        }

        // Floating button visibility
        if (floatingBtn) {
            floatingBtn.classList.toggle('show', scrollY > 800);
        }

        // Active nav link
        updateActiveLink();

        // Parallax (only while hero is in view)
        if (heroBackground && scrollY < window.innerHeight) {
            heroBackground.style.transform = `translateY(${scrollY * 0.5}px)`;
        }

        scrollTicking = false;
    }

    window.addEventListener('scroll', function() {
        if (!scrollTicking) {
            requestAnimationFrame(handleScroll);
            scrollTicking = true;
        }
    }, { passive: true });

    // ========================================
    // Add Loading Animation
    // ========================================
    window.addEventListener('load', function() {
        document.body.style.opacity = '0';
        setTimeout(() => {
            document.body.style.transition = 'opacity 0.5s ease';
            document.body.style.opacity = '1';
        }, 100);
    });

    // ========================================
    // Button Click Effects
    // ========================================
    const buttons = document.querySelectorAll('button, .btn-primary, .btn-secondary, .btn-large');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.5);
                top: ${y}px;
                left: ${x}px;
                pointer-events: none;
                animation: ripple 0.6s ease-out;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });

    // ripple @keyframes are defined in style.css — no runtime injection needed

    // ========================================
    // GSAP Scroll Float Animation
    // ========================================
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Animate scroll-float elements (titles and subtitles)
        const scrollFloatElements = document.querySelectorAll('.scroll-float');
        
        scrollFloatElements.forEach((element) => {
            const text = element.textContent;
            element.innerHTML = '';
            
            // Split text into characters and wrap each in a span
            const chars = text.split('');
            chars.forEach((char) => {
                const span = document.createElement('span');
                span.textContent = char === ' ' ? '\u00A0' : char;
                span.style.display = 'inline-block';
                element.appendChild(span);
            });
            
            const charElements = element.querySelectorAll('span');
            
            gsap.fromTo(
                charElements,
                {
                    opacity: 0,
                    y: 50,
                    rotationX: -90
                },
                {
                    opacity: 1,
                    y: 0,
                    rotationX: 0,
                    duration: 0.5,
                    ease: 'back.out(1.5)',
                    stagger: 0.015,
                    scrollTrigger: {
                        trigger: element,
                        start: 'top bottom-=100',
                        end: 'bottom bottom-=40%',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        });

        // Animate cards with floating effect (exclude testimonial-card — handled by carousel CSS)
        const animateCards = document.querySelectorAll('.class-card, .pricing-card, .facility-card, .trainer-card');
        
        animateCards.forEach((card, index) => {
            gsap.fromTo(
                card,
                {
                    opacity: 0,
                    y: 80,
                    scale: 0.9
                },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.5,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: card,
                        start: 'top bottom-=50',
                        toggleActions: 'play none none reverse'
                    },
                    delay: (index % 3) * 0.05
                }
            );
        });

        // Animate info cards and extra items
        const infoElements = document.querySelectorAll('.info-card, .extra-item, .value-card');
        
        infoElements.forEach((element, index) => {
            gsap.fromTo(
                element,
                {
                    opacity: 0,
                    x: index % 2 === 0 ? -50 : 50,
                    rotation: index % 2 === 0 ? -5 : 5
                },
                {
                    opacity: 1,
                    x: 0,
                    rotation: 0,
                    duration: 0.6,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: element,
                        start: 'top bottom-=80',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        });
    }

    // ========================================
    // Console Welcome Message
    // ========================================
    console.log('%c🏋️ Welcome to Divine Fitness! 💪', 'color: #ff4757; font-size: 20px; font-weight: bold;');
    console.log('%cTransform Your Body, Elevate Your Mind', 'color: #2d3436; font-size: 14px;');
    
});
