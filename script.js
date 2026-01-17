/**
 * Web Director Portfolio - JavaScript
 * Handles interactions, animations, and dynamic functionality
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    CursorFollower.init();
    Navigation.init();
    ScrollAnimations.init();
    WorksFilter.init();
    CounterAnimation.init();
    ContactForm.init();
    BackToTop.init();
    WorkModal.init();
});

/**
 * Custom Cursor Follower
 */
const CursorFollower = {
    cursor: null,

    init() {
        this.cursor = document.querySelector('.cursor-follower');
        if (!this.cursor) return;

        // Only enable on devices with hover capability
        if (window.matchMedia('(hover: hover)').matches) {
            this.bindEvents();
        }
    },

    bindEvents() {
        document.addEventListener('mousemove', (e) => {
            this.cursor.style.left = `${e.clientX}px`;
            this.cursor.style.top = `${e.clientY}px`;
            this.cursor.classList.add('active');
        });

        document.addEventListener('mouseleave', () => {
            this.cursor.classList.remove('active');
        });

        // Add hover effect for interactive elements
        const hoverElements = document.querySelectorAll('a, button, .work-item');
        hoverElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                this.cursor.classList.add('hover');
            });
            el.addEventListener('mouseleave', () => {
                this.cursor.classList.remove('hover');
            });
        });
    }
};

/**
 * Navigation
 */
const Navigation = {
    header: null,
    navToggle: null,
    navLinks: null,
    lastScroll: 0,

    init() {
        this.header = document.querySelector('.header');
        this.navToggle = document.querySelector('.nav-toggle');
        this.navLinks = document.querySelector('.nav-links');

        if (!this.header) return;

        this.bindEvents();
    },

    bindEvents() {
        // Scroll behavior
        window.addEventListener('scroll', () => this.handleScroll());

        // Mobile toggle
        if (this.navToggle) {
            this.navToggle.addEventListener('click', () => this.toggleMobileNav());
        }

        // Smooth scroll for nav links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => this.handleAnchorClick(e, anchor));
        });
    },

    handleScroll() {
        const currentScroll = window.pageYOffset;

        // Add background on scroll
        if (currentScroll > 50) {
            this.header.classList.add('scrolled');
        } else {
            this.header.classList.remove('scrolled');
        }

        this.lastScroll = currentScroll;
    },

    toggleMobileNav() {
        this.navToggle.classList.toggle('active');
        this.navLinks.classList.toggle('active');
        document.body.style.overflow = this.navLinks.classList.contains('active') ? 'hidden' : '';
    },

    handleAnchorClick(e, anchor) {
        e.preventDefault();
        const targetId = anchor.getAttribute('href');

        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (!target) return;

        // Close mobile nav if open
        if (this.navLinks.classList.contains('active')) {
            this.toggleMobileNav();
        }

        // Smooth scroll
        const headerHeight = this.header.offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
};

/**
 * Scroll Animations
 */
const ScrollAnimations = {
    observerOptions: {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    },

    init() {
        this.setupRevealAnimations();
        this.setupStaggerAnimations();
    },

    setupRevealAnimations() {
        // Add reveal class to sections
        const sections = document.querySelectorAll('section > .container > *:not(.section-header)');
        sections.forEach(el => {
            el.classList.add('reveal');
        });

        // Also add to section headers
        document.querySelectorAll('.section-header').forEach(el => {
            el.classList.add('reveal');
        });

        // Create observer
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                }
            });
        }, this.observerOptions);

        // Observe elements
        document.querySelectorAll('.reveal').forEach(el => {
            observer.observe(el);
        });
    },

    setupStaggerAnimations() {
        // Stagger animation for grid items
        const gridContainers = document.querySelectorAll('.works-grid, .services-grid, .testimonials-slider');

        gridContainers.forEach(container => {
            const items = container.children;
            Array.from(items).forEach((item, index) => {
                item.classList.add('stagger-item');
                item.style.animationDelay = `${index * 0.1}s`;
            });
        });

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const items = entry.target.querySelectorAll('.stagger-item');
                    items.forEach(item => {
                        item.classList.add('active');
                    });
                }
            });
        }, { ...this.observerOptions, threshold: 0.2 });

        gridContainers.forEach(container => {
            observer.observe(container);
        });
    }
};

/**
 * Works Filter
 */
const WorksFilter = {
    filterBtns: null,
    workItems: null,

    init() {
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.workItems = document.querySelectorAll('.work-item');

        if (!this.filterBtns.length) return;

        this.bindEvents();
    },

    bindEvents() {
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => this.filterWorks(btn));
        });
    },

    filterWorks(clickedBtn) {
        const filter = clickedBtn.dataset.filter;

        // Update active button
        this.filterBtns.forEach(btn => btn.classList.remove('active'));
        clickedBtn.classList.add('active');

        // Filter items with animation
        this.workItems.forEach(item => {
            const category = item.dataset.category;
            const shouldShow = filter === 'all' || category === filter;

            if (shouldShow) {
                item.classList.remove('hidden');
                item.style.display = '';
            } else {
                item.classList.add('hidden');
                setTimeout(() => {
                    if (item.classList.contains('hidden')) {
                        item.style.display = 'none';
                    }
                }, 500);
            }
        });
    }
};

/**
 * Counter Animation
 */
const CounterAnimation = {
    counters: null,
    animated: false,

    init() {
        this.counters = document.querySelectorAll('.stat-number');

        if (!this.counters.length) return;

        this.setupObserver();
    },

    setupObserver() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.animated) {
                    this.animated = true;
                    this.animateCounters();
                }
            });
        }, { threshold: 0.5 });

        const statsContainer = document.querySelector('.hero-stats');
        if (statsContainer) {
            observer.observe(statsContainer);
        }
    },

    animateCounters() {
        this.counters.forEach(counter => {
            const target = parseInt(counter.dataset.count);
            const duration = 2000;
            const step = target / (duration / 16);
            let current = 0;

            const updateCounter = () => {
                current += step;
                if (current < target) {
                    counter.textContent = Math.round(current);
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = target;
                }
            };

            updateCounter();
        });
    }
};

/**
 * Back to Top Button
 */
const BackToTop = {
    button: null,
    footer: null,

    init() {
        this.button = document.getElementById('backToTop');
        this.footer = document.querySelector('.footer');

        if (!this.button) return;

        this.bindEvents();
    },

    bindEvents() {
        // Show/hide button on scroll
        window.addEventListener('scroll', () => this.handleScroll());

        // Scroll to top on click
        this.button.addEventListener('click', () => this.scrollToTop());
    },

    handleScroll() {
        const scrollY = window.pageYOffset;
        const showThreshold = 300;

        // Show/hide button
        if (scrollY > showThreshold) {
            this.button.classList.add('visible');
        } else {
            this.button.classList.remove('visible');
        }

        // Check if button overlaps with footer
        if (this.footer) {
            const footerRect = this.footer.getBoundingClientRect();
            const buttonHeight = this.button.offsetHeight;
            const buttonBottom = 30; // CSS bottom value

            if (footerRect.top < window.innerHeight - buttonBottom - buttonHeight) {
                const newBottom = window.innerHeight - footerRect.top + 20;
                this.button.style.bottom = `${newBottom}px`;
            } else {
                this.button.style.bottom = '';
            }
        }
    },

    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
};

/**
 * Work Modal
 */
const WorkModal = {
    modal: null,
    workItems: null,

    init() {
        this.modal = document.getElementById('workModal');
        this.workItems = document.querySelectorAll('.work-item');

        if (!this.modal || !this.workItems.length) return;

        this.bindEvents();
    },

    bindEvents() {
        // Open modal on work item click
        this.workItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.openModal(item);
            });
        });

        // Close modal on overlay click
        const overlay = this.modal.querySelector('.modal-overlay');
        overlay.addEventListener('click', () => this.closeModal());

        // Close modal on close button click
        const closeBtn = this.modal.querySelector('.modal-close');
        closeBtn.addEventListener('click', () => this.closeModal());

        // Close modal on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal.classList.contains('active')) {
                this.closeModal();
            }
        });
    },

    openModal(item) {
        // Get data from work item
        const data = {
            title: item.dataset.title,
            category: item.dataset.categoryLabel,
            description: item.dataset.description,
            detail: item.dataset.detail,
            role: item.dataset.role,
            period: item.dataset.period,
            team: item.dataset.team,
            gradient: item.dataset.gradient,
            number: item.dataset.number,
            image: item.dataset.image
        };

        // Populate modal content
        document.getElementById('modalTitle').textContent = data.title;
        document.getElementById('modalCategory').textContent = data.category;
        document.getElementById('modalDescription').textContent = data.description;
        document.getElementById('modalDetail').textContent = data.detail;
        document.getElementById('modalRole').textContent = data.role;
        document.getElementById('modalPeriod').textContent = data.period;
        document.getElementById('modalTeam').textContent = data.team;

        // Set modal image
        const modalImageSrc = document.getElementById('modalImageSrc');
        modalImageSrc.src = data.image;
        modalImageSrc.alt = data.title;

        // Show modal
        this.modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    },

    closeModal() {
        this.modal.classList.remove('active');
        document.body.style.overflow = '';
    }
};

/**
 * Contact Form
 */
const ContactForm = {
    form: null,

    init() {
        this.form = document.getElementById('contactForm');

        if (!this.form) return;

        this.bindEvents();
    },

    bindEvents() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));

        // Add focus effects
        const inputs = this.form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('focus', () => {
                input.parentElement.classList.add('focused');
            });
            input.addEventListener('blur', () => {
                input.parentElement.classList.remove('focused');
            });
        });
    },

    handleSubmit(e) {
        e.preventDefault();

        // Get form data
        const formData = new FormData(this.form);
        const data = Object.fromEntries(formData);

        // Validate
        if (!this.validateForm(data)) {
            return;
        }

        // Show success message (in real implementation, send to server)
        this.showMessage('お問い合わせありがとうございます。2営業日以内にご連絡いたします。', 'success');
        this.form.reset();
    },

    validateForm(data) {
        if (!data.name.trim()) {
            this.showMessage('お名前を入力してください。', 'error');
            return false;
        }

        if (!this.isValidEmail(data.email)) {
            this.showMessage('有効なメールアドレスを入力してください。', 'error');
            return false;
        }

        if (!data.message.trim()) {
            this.showMessage('メッセージを入力してください。', 'error');
            return false;
        }

        return true;
    },

    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    showMessage(text, type) {
        // Remove existing message
        const existingMsg = this.form.querySelector('.form-message');
        if (existingMsg) {
            existingMsg.remove();
        }

        // Create message element
        const message = document.createElement('div');
        message.className = `form-message form-message--${type}`;
        message.textContent = text;
        message.style.cssText = `
            padding: 1rem;
            margin-bottom: 1rem;
            border-radius: 10px;
            font-size: 0.875rem;
            background: ${type === 'success' ? '#d4edda' : '#f8d7da'};
            color: ${type === 'success' ? '#155724' : '#721c24'};
            border: 1px solid ${type === 'success' ? '#c3e6cb' : '#f5c6cb'};
        `;

        this.form.insertBefore(message, this.form.firstChild);

        // Auto remove after 5 seconds
        setTimeout(() => {
            message.remove();
        }, 5000);
    }
};

/**
 * Parallax Effect for Hero
 */
const ParallaxEffect = {
    init() {
        const hero = document.querySelector('.hero');
        if (!hero) return;

        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const heroContent = document.querySelector('.hero-content');
            const heroStats = document.querySelector('.hero-stats');

            if (heroContent && scrolled < window.innerHeight) {
                heroContent.style.transform = `translateY(${scrolled * 0.3}px)`;
                heroContent.style.opacity = 1 - (scrolled / window.innerHeight);
            }

            if (heroStats && scrolled < window.innerHeight) {
                heroStats.style.transform = `translateY(${scrolled * 0.2}px)`;
            }
        });
    }
};

// Initialize parallax
ParallaxEffect.init();

/**
 * Lazy Loading Images
 */
const LazyLoading = {
    init() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.classList.add('loaded');
                            imageObserver.unobserve(img);
                        }
                    }
                });
            });

            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        }
    }
};

LazyLoading.init();

/**
 * Typing Effect for Hero
 */
const TypingEffect = {
    element: null,
    texts: ['Web Director', 'Digital Strategist', 'UX Consultant'],
    currentIndex: 0,

    init() {
        // This could be used for dynamic text animation
        // Currently using CSS animations instead
    }
};

/**
 * Theme Toggle (Future Enhancement)
 */
const ThemeToggle = {
    init() {
        // Detect system preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        // Could implement dark mode toggle here
    }
};

/**
 * Performance Optimization
 */
const Performance = {
    init() {
        // Debounce scroll events
        let scrollTimeout;
        const originalScroll = window.onscroll;

        window.addEventListener('scroll', () => {
            if (scrollTimeout) {
                window.cancelAnimationFrame(scrollTimeout);
            }
            scrollTimeout = window.requestAnimationFrame(() => {
                // Scroll handling is already optimized in individual modules
            });
        }, { passive: true });
    }
};

Performance.init();

/**
 * Accessibility Enhancements
 */
const Accessibility = {
    init() {
        // Add focus visible support
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-navigation');
            }
        });

        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-navigation');
        });

        // Handle escape key for mobile menu
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const navLinks = document.querySelector('.nav-links');
                const navToggle = document.querySelector('.nav-toggle');
                if (navLinks && navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                    navToggle.classList.remove('active');
                    document.body.style.overflow = '';
                }
            }
        });
    }
};

Accessibility.init();
