/* ==========================================================================
   INITIALIZATION & SETUP
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    // Register GSAP ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // Initialize Page Elements
    initPreloader();
});

/* ==========================================================================
   PRELOADER & HERO ENTER
   ========================================================================== */
function initPreloader() {
    const percentEl = document.getElementById('preloader-percent');
    const statusBar = document.getElementById('preloader-bar');
    const statusText = document.getElementById('preloader-status');
    
    let count = 0;
    const duration = 320; // Keep the hero visible almost immediately
    const intervalTime = 20;
    const step = 100 / (duration / intervalTime);
    
    const statusSteps = [
        { limit: 25, text: "Curating Concepts" },
        { limit: 55, text: "Cutting Timelines" },
        { limit: 80, text: "Sound Designing" },
        { limit: 95, text: "Color Grading" },
        { limit: 100, text: "Rendering 4K" }
    ];

    const timer = setInterval(() => {
        count += step;
        if (count >= 100) {
            count = 100;
            clearInterval(timer);
            completePreload();
        }
        
        // Update percentage string
        const displayVal = Math.floor(count).toString().padStart(2, '0');
        percentEl.textContent = displayVal;
        statusBar.style.width = `${count}%`;
        
        // Update loading status messages
        const currentStatus = statusSteps.find(s => count <= s.limit);
        if (currentStatus) {
            statusText.textContent = currentStatus.text;
        }
    }, intervalTime);
}

function completePreload() {
    const preloader = document.getElementById('preloader');
    
    // Set initial states for clean page load reveal (subtle offsets, no layout clipping)
    gsap.set(".header", { y: -30, opacity: 0 });
    gsap.set(".hero-hello-wrapper", { opacity: 0, y: 10 });
    gsap.set("#hero-title .word", { yPercent: 40, opacity: 0 });
    gsap.set(".hero-desc-text", { opacity: 0, y: 15 });
    gsap.set(".hero-new-ctas a", { opacity: 0, scale: 0.95 });
    gsap.set(".comp-portrait-mask", { opacity: 1, y: 18, scale: 0.985 });
    gsap.set(".hero-bg-gradient", { opacity: 0 });
    gsap.set(".skill-card", { opacity: 0, scale: 0.85, y: 15 });
    gsap.set(".hero-scroll-indicator", { opacity: 0, y: 10 });
    
    // Fast, premium animation timeline (finishes within 0.8-1.2 seconds)
    const tl = gsap.timeline({
        onComplete: () => {
            preloader.style.display = 'none';
            // Start scroll setup after page is fully unlocked
            initSmoothScroll();
            initCustomCursor();
            initHeroParallax();
            initReelsParallax();
            initVideoSoundToggle();
            initScrollAnimations();
            initActiveNavigation();
            
            // Start Hero idle animations & button glow pulses
            initHeroIdleAnimations();
        }
    });

    // Quick preloader slide-out so the hero is visible immediately
    tl.to(preloader, {
        yPercent: -100,
        duration: 0.28,
        ease: "power3.inOut"
    });

    // 1. Navigation
    tl.to(".header", {
        y: 0,
        opacity: 1,
        duration: 0.18,
        ease: "power2.out"
    }, "-=0.12");

    // Background accent appears without delaying content
    tl.to(".hero-bg-gradient", {
        opacity: 1,
        duration: 0.35,
        ease: "power2.out"
    }, "<");

    // 2. Heading block
    tl.to([".hero-hello-wrapper", "#hero-title .word"], {
        opacity: 1,
        y: 0,
        yPercent: 0,
        duration: 0.22,
        stagger: 0.05,
        ease: "power3.out"
    }, "-=0.04");

    // 3. Description
    tl.to(".hero-desc-text", {
        opacity: 1,
        y: 0,
        duration: 0.16,
        ease: "power2.out"
    }, "-=0.02");

    // 4. Buttons
    tl.to(".hero-new-ctas a", {
        opacity: 1,
        scale: 1.0,
        duration: 0.16,
        stagger: 0.05,
        ease: "power2.out"
    }, "<");

    // 5. Portrait motion only; keep it visible from first render
    tl.to(".comp-portrait-mask", {
        y: 0,
        scale: 1.0,
        duration: 0.2,
        ease: "power3.out"
    }, "-=0.02");

    tl.to(".skill-card", {
        opacity: 1,
        scale: 1.0,
        y: 0,
        duration: 0.24,
        stagger: 0.04,
        ease: "power2.out"
    }, "-=0.08");

    tl.to(".hero-scroll-indicator", {
        opacity: 1,
        y: 0,
        duration: 0.14,
        ease: "power2.out"
    }, "<");
}

/* ==========================================================================
   LENIS SMOOTH SCROLLING
   ========================================================================== */
let lenisInstance;

function initSmoothScroll() {
    // Instantiate Lenis
    lenisInstance = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });

    // Update ScrollTrigger on Lenis Scroll events
    lenisInstance.on('scroll', ScrollTrigger.update);

    // Sync GSAP ticker with Lenis raf
    gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
    });

    // Turn off lag smoothing for ScrollTrigger compatibility
    gsap.ticker.lagSmoothing(0);
    
    // Bind navigation links to scroll to section smoothly
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                lenisInstance.scrollTo(target, {
                    offset: 0,
                    immediate: false,
                    duration: 1.5,
                    ease: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
                });
            }
        });
    });
}

/* ==========================================================================
   CUSTOM CURSOR & MAGNETIC BUTTONS
   ========================================================================== */
function initActiveNavigation() {
    const navLinks = Array.from(document.querySelectorAll('.nav-links .nav-link'));
    if (!navLinks.length) return;

    const setActiveLink = (targetId) => {
        navLinks.forEach((link) => {
            const isActive = link.getAttribute('href') === `#${targetId}`;
            link.classList.toggle('active', isActive);
        });
    };

    const targets = ['reels', 'projects', 'workflow', 'contact'];

    targets.forEach((id) => {
        const section = document.getElementById(id);
        if (!section) return;

        ScrollTrigger.create({
            trigger: section,
            start: 'top center',
            end: 'bottom center',
            onEnter: () => setActiveLink(id),
            onEnterBack: () => setActiveLink(id)
        });
    });

    const currentHash = window.location.hash.replace('#', '');
    setActiveLink(currentHash || 'reels');
}
function initCustomCursor() {
    const cursor = document.getElementById('custom-cursor');
    const cursorText = cursor.querySelector('.cursor-text');
    
    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    
    // Follow mouse coordinates
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });
    
    // LERP cursor position for buttery organic movement
    gsap.ticker.add(() => {
        const dt = 1.0 - Math.pow(0.8, gsap.ticker.deltaRatio());
        cursorX += (mouseX - cursorX) * dt;
        cursorY += (mouseY - cursorY) * dt;
        
        gsap.set(cursor, {
            x: cursorX,
            y: cursorY
        });
    });

    // Cursor States Hover Effects
    const hoverables = document.querySelectorAll('a, button, select, input, textarea');
    hoverables.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('active');
            cursorText.textContent = '';
        });
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('active');
        });
    });

    // Project Cards Hover View State
    const projectCards = document.querySelectorAll('.project-image-wrapper');
    projectCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            cursor.classList.add('active');
            cursorText.textContent = 'VIEW';
        });
        card.addEventListener('mouseleave', () => {
            cursor.classList.remove('active');
            cursorText.textContent = '';
        });
    });

    // Reels Play Hover State
    const reelCards = document.querySelectorAll('.reel-card-inner');
    reelCards.forEach(reel => {
        reel.addEventListener('mouseenter', () => {
            cursor.classList.add('active');
            cursorText.textContent = 'PLAY';
        });
        reel.addEventListener('mouseleave', () => {
            cursor.classList.remove('active');
            cursorText.textContent = '';
        });
    });

    // Magnetic Button Physics
    const magnetics = document.querySelectorAll('.magnetic');
    magnetics.forEach(btn => {
        btn.addEventListener('mousemove', function(e) {
            const bound = this.getBoundingClientRect();
            const strength = parseFloat(this.getAttribute('data-strength')) || 20;
            
            // Calc offset distance relative to button center
            const x = e.clientX - (bound.left + bound.width / 2);
            const y = e.clientY - (bound.top + bound.height / 2);
            
            // Slide button towards mouse slightly
            gsap.to(this, {
                x: x * (strength / 100),
                y: y * (strength / 100),
                duration: 0.3,
                ease: "power2.out"
            });
        });
        
        btn.addEventListener('mouseleave', function() {
            // Reset position on mouse leave
            gsap.to(this, {
                x: 0,
                y: 0,
                duration: 0.6,
                ease: "elastic.out(1, 0.3)"
            });
        });
    });
}

/* ==========================================================================
   HERO MOUSE PARALLAX EFFECT
   ========================================================================== */
function initHeroParallax() {
    const heroSection = document.getElementById('hero');
    const parallaxLayers = document.querySelectorAll('.parallax-layer');
    
    if (heroSection) {
        heroSection.addEventListener('mousemove', (e) => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            
            // Normalize cursor position to -0.5 to 0.5 range
            const normX = (e.clientX / width) - 0.5;
            const normY = (e.clientY / height) - 0.5;
            
            parallaxLayers.forEach(layer => {
                const depth = parseFloat(layer.getAttribute('data-depth')) || 0.2;
                
                // Calculate move distance
                const moveX = normX * depth * 80;
                const moveY = normY * depth * 80;
                
                gsap.to(layer, {
                    x: moveX,
                    y: moveY,
                    duration: 0.6,
                    ease: "power2.out",
                    overwrite: "auto"
                });
            });
        });
        
        // Reset layers on mouse leave
        heroSection.addEventListener('mouseleave', () => {
            parallaxLayers.forEach(layer => {
                gsap.to(layer, {
                    x: 0,
                    y: 0,
                    duration: 0.8,
                    ease: "power2.out"
                });
            });
        });
    }
}

/* ==========================================================================
   SCENE STORYTELLING SCROLL ANIMATIONS (GSAP)
   ========================================================================== */
function initScrollAnimations() {
    
    /* ----------------------------------------------------------------------
       Scene 1: Hero Scroll Transitions (Portrait Scale Down, Text Up, Glow Fade)
       ---------------------------------------------------------------------- */
    const heroTl = gsap.timeline({
        scrollTrigger: {
            trigger: "#hero",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });

    heroTl.to(".comp-portrait-mask", {
        scale: 0.93,
        ease: "none"
    }, 0);

    heroTl.to(".hero-right", {
        yPercent: 25,
        opacity: 0,
        ease: "none"
    }, 0);

    heroTl.to(".hero-left", {
        yPercent: -25,
        opacity: 0,
        ease: "none"
    }, 0);

    heroTl.to([".comp-radial-light", ".comp-neon-glow", ".hero-bg-gradient"], {
        opacity: 0.35,
        ease: "none"
    }, 0);

    /* ----------------------------------------------------------------------
       Scene 2: Video Masonry Scroll Fade & Stagger
       ---------------------------------------------------------------------- */
    gsap.fromTo(".video-masonry-card", {
        opacity: 0,
        y: 80,
        scale: 0.95
    }, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1.0,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
            trigger: "#reels",
            start: "top 75%",
            toggleActions: "play none none none"
        }
    });

    /* ----------------------------------------------------------------------
       Scene 3: Asymmetric Project Cards Stagger Reveal
       ---------------------------------------------------------------------- */
    const projectCardsList = document.querySelectorAll('.project-card');
    projectCardsList.forEach(card => {
        gsap.fromTo(card, {
            opacity: 0,
            y: 100
        }, {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: "power4.out",
            scrollTrigger: {
                trigger: card,
                start: "top 85%", // Triggers slightly before crossing view
                toggleActions: "play none none none"
            }
        });
    });

    /* ----------------------------------------------------------------------
       Scene 4: Pinned Typography Fill
       ---------------------------------------------------------------------- */
    const purposeTextSpans = document.querySelectorAll('#purpose-text span');
    
    const purposeTl = gsap.timeline({
        scrollTrigger: {
            trigger: "#purpose",
            start: "top top",
            end: "+=120%", // Keep pinned for 1.2x viewport height
            pin: true,
            scrub: true
        }
    });

    purposeTextSpans.forEach((span, index) => {
        purposeTl.to(span, {
            backgroundSize: "100% 100%",
            ease: "none",
            duration: 1
        }, index * 0.8);
    });

    /* ----------------------------------------------------------------------
       Scene 5: Horizontal Scrolling Workflow Timeline
       ---------------------------------------------------------------------- */
    const track = document.getElementById('workflow-track');
    
    // Set up horizontal scroll pin
    const workflowTl = gsap.timeline({
        scrollTrigger: {
            trigger: "#workflow",
            start: "top top",
            end: () => `+=${track.scrollWidth - window.innerWidth + 200}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true, // Recalculates sizes on window resize
        }
    });

    // Animate track horizontally
    workflowTl.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth + window.innerWidth * 0.08),
        ease: "none"
    });

    // Draw neon connecting path
    const activePath = document.getElementById('workflow-path-active');
    if (activePath) {
        workflowTl.fromTo(activePath, {
            strokeDashoffset: 4000
        }, {
            strokeDashoffset: 0,
            ease: "none"
        }, 0);
    }

    // Toggle active state classes on workflow step elements as they scroll by
    const steps = document.querySelectorAll('.workflow-step');
    steps.forEach((step, index) => {
        ScrollTrigger.create({
            trigger: step,
            containerAnimation: workflowTl, // Crucial: ties activation to horizontal motion
            start: "left 70%",
            end: "right 30%",
            onEnter: () => step.classList.add('active'),
            onLeave: () => step.classList.remove('active'),
            onEnterBack: () => step.classList.add('active'),
            onLeaveBack: () => step.classList.remove('active'),
        });
    });

    /* ----------------------------------------------------------------------
       Scene 6: Infinite Testimonial Marquees
       ---------------------------------------------------------------------- */
    const rows = document.querySelectorAll('.marquee-row');
    rows.forEach((row, index) => {
        const direction = index % 2 === 0 ? -1 : 1;
        gsap.to(row, {
            xPercent: 15 * direction,
            ease: "none",
            scrollTrigger: {
                trigger: "#testimonials",
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        });
    });

    // Subtle parallax float for testimonial cards
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    testimonialCards.forEach((card, index) => {
        const offset = (index + 1) * 35;
        gsap.fromTo(card, {
            y: offset
        }, {
            y: -offset,
            ease: "none",
            scrollTrigger: {
                trigger: "#testimonials",
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        });
    });

    /* ----------------------------------------------------------------------
       Scene 7: Footer Magnet CTA
       ---------------------------------------------------------------------- */
    gsap.fromTo(".footer-cta-title span", {
        opacity: 0,
        y: 50
    }, {
        opacity: 1,
        y: 0,
        duration: 1.5,
        stagger: 0.2,
        ease: "power4.out",
        scrollTrigger: {
            trigger: ".scene-footer",
            start: "top 70%",
            toggleActions: "play none none none"
        }
    });
}

/* ==========================================================================
   SCENE 2: VIDEO MASONRY PARALLAX & SOUND TOGGLE
   ========================================================================== */
function initReelsParallax() {
    const track = document.getElementById('reels-track');
    const outer = document.querySelector('.reels-horizontal-outer');
    
    if (track && outer && window.innerWidth > 1024) {
        // Calculate total horizontal translation distance
        const scrollLength = track.scrollWidth - outer.offsetWidth;
        
        // Horizontal pin scroll trigger timeline
        const reelsTl = gsap.timeline({
            scrollTrigger: {
                trigger: "#reels",
                pin: true,
                start: "top top",
                end: () => `+=${scrollLength + 400}`, // Pin scroll vertical distance
                scrub: 1,
                invalidateOnRefresh: true
            }
        });
        
        reelsTl.to(track, {
            x: -scrollLength,
            ease: "none"
        });
        
        // Slight parallax movement on videos inside horizontal cards
        const cards = document.querySelectorAll('.horizontal-card');
        cards.forEach(card => {
            const video = card.querySelector('.masonry-video');
            if (video) {
                gsap.fromTo(video, {
                    xPercent: -8
                }, {
                    xPercent: 8,
                    ease: "none",
                    scrollTrigger: {
                        trigger: card,
                        containerAnimation: reelsTl,
                        start: "left right",
                        end: "right left",
                        scrub: true
                    }
                });
            }
        });
    }
}

function initVideoSoundToggle() {
    const toggles = document.querySelectorAll('.sound-toggle-btn');
    const videos = document.querySelectorAll('.masonry-video');
    
    toggles.forEach((toggle, index) => {
        const video = videos[index];
        
        toggle.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const isMuted = video.muted;
            
            if (isMuted) {
                // Mute all other videos first
                videos.forEach((v, idx) => {
                    v.muted = true;
                    const otherIcon = toggles[idx].querySelector('.sound-icon');
                    if (otherIcon) otherIcon.textContent = '🔇';
                    toggles[idx].classList.remove('unmuted');
                });
                
                // Unmute this specific video
                video.muted = false;
                toggle.querySelector('.sound-icon').textContent = '🔊';
                toggle.classList.add('unmuted');
            } else {
                // Mute this video back
                video.muted = true;
                toggle.querySelector('.sound-icon').textContent = '🔇';
                toggle.classList.remove('unmuted');
            }
        });
    });
}

/* ==========================================================================
   HERO IDLE ANIMATIONS & HOVER EFFECTS
   ========================================================================== */
function initHeroIdleAnimations() {
    // 1. Portrait Floating (Slowly floats up 6px, down 6px, loop forever)
    gsap.to(".comp-portrait-mask", {
        y: -6,
        duration: 5.0,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1
    });

    // 2. Portrait Breathing Scale (Very slow scale breathe)
    gsap.to(".comp-portrait-img", {
        scale: 1.012,
        duration: 6.0,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1
    });

    // 3. Purple Glow Pulse behind portrait
    gsap.to([".comp-radial-light", ".comp-neon-glow"], {
        opacity: 0.7,
        scale: 1.04,
        duration: 4.0,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1
    });

    // 4. Background Grid Drift (Subtle horizontal movement)
    gsap.to(".hero-bg-grid", {
        x: -10,
        duration: 22.0,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1
    });

    // 5. Purple Particles Drift
    const particles = document.querySelectorAll(".hero-bg-particles .particle");
    particles.forEach((part, i) => {
        gsap.to(part, {
            x: () => (i % 2 === 0 ? "+=15" : "-=15"),
            y: () => (i % 3 === 0 ? "-=30" : "+=30"),
            duration: 8.0 + i * 2.0,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1
        });
    });

    // 6. Interactive CTA Buttons glow pulse
    gsap.to(".btn-portfolio", {
        boxShadow: "0 0 20px rgba(124, 92, 255, 0.45)",
        duration: 1.8,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        repeatDelay: 2.2
    });
    gsap.to(".btn-hire", {
        boxShadow: "0 0 15px rgba(255, 255, 255, 0.18)",
        duration: 1.8,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        repeatDelay: 2.7
    });

    // 7. Software Icons Unique Idle Animations (Very slow movement, no aggressive animation)
    const iconConfigs = [
        { selector: ".sc-1", yFloat: -4, rot: 1.5, scaleVal: 1.0, dur: 7.2 },   // Premiere Pro
        { selector: ".sc-2", yFloat: -6, rot: -1.2, scaleVal: 1.0, dur: 6.4 },  // After Effects
        { selector: ".sc-3", yFloat: -3, rot: 1.0, scaleVal: 1.0, dur: 8.0 },   // DaVinci Resolve
        { selector: ".sc-4", yFloat: -5, rot: -1.5, scaleVal: 1.0, dur: 6.8 },  // CapCut
        { selector: ".sc-5", yFloat: -4.5, rot: 0.8, scaleVal: 1.0, dur: 7.5 }  // Photoshop
    ];

    iconConfigs.forEach(cfg => {
        const card = document.querySelector(cfg.selector);
        if (card) {
            // Initial subtle float and rotate loop
            gsap.to(card, {
                y: `+=${cfg.yFloat}`,
                rotation: cfg.rot,
                duration: cfg.dur,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1
            });

            // Soft glowing border pulse
            gsap.to(card, {
                borderColor: "rgba(124, 92, 255, 0.18)",
                boxShadow: "0 15px 35px rgba(124, 92, 255, 0.08)",
                duration: cfg.dur * 0.8,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1
            });

            // Add Mouse Hover Effect
            card.addEventListener('mouseenter', () => {
                gsap.to(card, {
                    scale: 1.12,
                    borderColor: "rgba(124, 92, 255, 0.65)",
                    boxShadow: "0 20px 45px rgba(124, 92, 255, 0.45)",
                    y: "-=6", // Lift upward slightly
                    duration: 0.4,
                    ease: "power2.out",
                    overwrite: "auto"
                });
            });

            card.addEventListener('mouseleave', () => {
                gsap.to(card, {
                    scale: cfg.scaleVal,
                    borderColor: "rgba(255, 255, 255, 0.08)",
                    boxShadow: "0 15px 30px rgba(0, 0, 0, 0.5)",
                    y: 0,
                    duration: 0.6,
                    ease: "power2.out",
                    overwrite: "auto",
                    onComplete: () => {
                        // Resume the infinite idle loop smoothly from current coordinates
                        gsap.to(card, {
                            y: `+=${cfg.yFloat}`,
                            rotation: cfg.rot,
                            duration: cfg.dur,
                            ease: "sine.inOut",
                            yoyo: true,
                            repeat: -1,
                            overwrite: "auto"
                        });
                    }
                });
            });
        }
    });
}

/* ==========================================================================
   SCENE 03 OVERRIDES: SELECTED PROJECTS YOUTUBE SHOWCASE
   ========================================================================== */
const selectedProjectsState = {
    cards: [],
    players: [],
    activePlayerIndex: null,
    interactionUnlocked: false,
    autoplayPrimed: false,
    apiPromise: null,
    initialized: false
};

function initSelectedProjectsSection() {
    if (selectedProjectsState.initialized) return;

    const section = document.getElementById('projects');
    if (!section) return;

    const cards = Array.from(section.querySelectorAll('.project-video-card'));
    if (!cards.length) return;

    selectedProjectsState.initialized = true;
    selectedProjectsState.cards = cards;

    cards.forEach((card, index) => {
        const videoUrl = card.dataset.videoUrl || '';
        const videoId = extractYouTubeVideoId(videoUrl);
        if (!videoId) return;

        const iframeHost = 'https://www.youtube-nocookie.com';
        const iframeId = `project-player-${index + 1}`;
        const iframeSrc = `${iframeHost}/embed/${videoId}?enablejsapi=1&autoplay=1&mute=1&loop=1&playlist=${videoId}&playsinline=1&rel=0&modestbranding=1&controls=1`;
        const mountNode = card.querySelector('.project-player-frame');

        card.dataset.videoId = videoId;
        card.dataset.embedUrl = iframeSrc;

        if (mountNode) {
            mountNode.innerHTML = `
                <iframe
                    id="${iframeId}"
                    src="${iframeSrc}"
                    title="Selected project video ${index + 1}"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerpolicy="strict-origin-when-cross-origin"
                    allowfullscreen
                ></iframe>
            `;
        }

        const toggle = card.querySelector('.project-sound-toggle');
        if (toggle) {
            toggle.addEventListener('click', (event) => {
                event.preventDefault();
                event.stopPropagation();
                toggleProjectSound(index);
            });
        }

        card.addEventListener('pointermove', (event) => handleProjectCardTilt(card, event));
        card.addEventListener('pointerleave', () => resetProjectCardTilt(card));
    });

    bindSelectedProjectsAutoplayUnlock();
    loadYouTubePlayerApi().then(() => createSelectedProjectPlayers(cards));

    gsap.fromTo(cards, {
        opacity: 0,
        y: 56
    }, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: section,
            start: 'top 72%',
            toggleActions: 'play none none none'
        }
    });
}

function extractYouTubeVideoId(url) {
    try {
        const parsedUrl = new URL(url);
        if (parsedUrl.hostname.includes('youtu.be')) {
            return parsedUrl.pathname.replace('/', '').trim();
        }

        if (parsedUrl.searchParams.get('v')) {
            return parsedUrl.searchParams.get('v');
        }

        const pathMatch = parsedUrl.pathname.match(/\/embed\/([^/?]+)/);
        return pathMatch ? pathMatch[1] : '';
    } catch (error) {
        return '';
    }
}

function loadYouTubePlayerApi() {
    if (selectedProjectsState.apiPromise) {
        return selectedProjectsState.apiPromise;
    }

    selectedProjectsState.apiPromise = new Promise((resolve) => {
        if (window.YT && typeof window.YT.Player === 'function') {
            resolve(window.YT);
            return;
        }

        const existingScript = document.querySelector('script[data-youtube-api="true"]');
        if (!existingScript) {
            const script = document.createElement('script');
            script.src = 'https://www.youtube.com/iframe_api';
            script.async = true;
            script.dataset.youtubeApi = 'true';
            document.head.appendChild(script);
        }

        const previousReady = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
            if (typeof previousReady === 'function') {
                previousReady();
            }
            resolve(window.YT);
        };
    });

    return selectedProjectsState.apiPromise;
}

function createSelectedProjectPlayers(cards) {
    if (!(window.YT && typeof window.YT.Player === 'function')) return;

    selectedProjectsState.players = cards.map((card, index) => {
        const iframe = card.querySelector('iframe');
        const videoId = card.dataset.videoId;
        if (!iframe || !videoId) return null;

        return new window.YT.Player(iframe.id, {
            host: 'https://www.youtube-nocookie.com',
            events: {
                onReady: (event) => {
                    event.target.mute();
                    safePlayYouTubeVideo(event.target, index);
                    updateProjectSoundButton(index, false);
                },
                onStateChange: (event) => {
                    if (event.data === window.YT.PlayerState.ENDED) {
                        event.target.seekTo(0);
                        safePlayYouTubeVideo(event.target, index);
                    }
                },
                onError: () => {
                    card.dataset.playerError = 'true';
                }
            }
        });
    });
}

function safePlayYouTubeVideo(player, index) {
    try {
        player.playVideo();
    } catch (error) {
        markAutoplayFallback(index);
        return;
    }

    if (typeof index !== 'number') return;

    window.setTimeout(() => {
        const state = typeof player.getPlayerState === 'function' ? player.getPlayerState() : null;
        if (state !== window.YT.PlayerState.PLAYING && state !== window.YT.PlayerState.BUFFERING) {
            markAutoplayFallback(index);
        }
    }, 900);
}

function markAutoplayFallback(index) {
    const card = selectedProjectsState.cards[index];
    if (!card) return;
    card.dataset.autoplayFallback = 'true';
}

function bindSelectedProjectsAutoplayUnlock() {
    const unlockAutoplay = () => {
        if (selectedProjectsState.interactionUnlocked) return;
        selectedProjectsState.interactionUnlocked = true;
        primeSelectedProjectsAutoplay();
    };

    ['pointerdown', 'touchstart'].forEach((eventName) => {
        window.addEventListener(eventName, unlockAutoplay, { once: true, passive: true });
    });

    window.addEventListener('keydown', unlockAutoplay, { once: true });
}

function primeSelectedProjectsAutoplay() {
    const readyPlayers = selectedProjectsState.players.filter((player) => player && typeof player.playVideo === 'function');
    if (!readyPlayers.length) return;

    selectedProjectsState.autoplayPrimed = true;
    readyPlayers.forEach((player, index) => {
        player.mute();
        safePlayYouTubeVideo(player, index);
    });
}

function toggleProjectSound(index) {
    const player = selectedProjectsState.players[index];
    if (!player) return;

    const willUnmute = selectedProjectsState.activePlayerIndex !== index;

    selectedProjectsState.players.forEach((instance, playerIndex) => {
        if (!instance) return;
        instance.mute();
        updateProjectSoundButton(playerIndex, false);
    });

    if (willUnmute) {
        player.unMute();
        safePlayYouTubeVideo(player, index);
        selectedProjectsState.activePlayerIndex = index;
        updateProjectSoundButton(index, true);
    } else {
        player.mute();
        selectedProjectsState.activePlayerIndex = null;
        updateProjectSoundButton(index, false);
    }
}

function updateProjectSoundButton(index, isUnmuted) {
    const card = selectedProjectsState.cards[index];
    if (!card) return;

    const toggle = card.querySelector('.project-sound-toggle');
    const icon = toggle ? toggle.querySelector('.sound-icon') : null;
    if (!toggle || !icon) return;

    toggle.classList.toggle('is-unmuted', isUnmuted);
    icon.textContent = isUnmuted ? 'MUTE' : 'SOUND';
    toggle.setAttribute('aria-label', isUnmuted ? 'Mute project audio' : 'Unmute project audio');
}

function handleProjectCardTilt(card, event) {
    const bounds = card.getBoundingClientRect();
    const rotateY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 5;
    const rotateX = ((event.clientY - bounds.top) / bounds.height - 0.5) * -5;

    gsap.to(card, {
        rotateX,
        rotateY,
        transformPerspective: 1200,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto'
    });
}

function resetProjectCardTilt(card) {
    gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.45,
        ease: 'power3.out',
        overwrite: 'auto'
    });
}
const originalInitHeroIdleAnimations = initHeroIdleAnimations;
initHeroIdleAnimations = function () {
    initSelectedProjectsSection();
    return originalInitHeroIdleAnimations.apply(this, arguments);
};






