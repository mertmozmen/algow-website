/* ========================================
   ALGOW.NET — Main JavaScript
   Three.js 3D Star, Intro Animation,
   Scroll Tracking, Theme Toggle, UI
   ======================================== */

(function () {
    'use strict';

    // ===== INTRO ANIMATION =====
    const introOverlay = document.getElementById('intro-overlay');
    const introStar = document.getElementById('intro-star');
    const introTextContainer = document.getElementById('intro-text-container');
    const introGreeting = document.getElementById('intro-greeting');
    const introQuestion = document.getElementById('intro-question');
    const introButtons = document.getElementById('intro-buttons');
    const btnGood = document.getElementById('btn-good');
    const btnBad = document.getElementById('btn-bad');

    document.body.classList.add('no-scroll');

    // Animate intro star in
    const introTimeline = gsap.timeline({ delay: 0.3 });

    introTimeline
        .to(introStar, {
            opacity: 1,
            scale: 1,
            duration: 1.2,
            ease: 'elastic.out(1, 0.5)',
        })
        .to(introStar, {
            scale: 1.5,
            duration: 0.6,
            ease: 'power2.inOut',
            yoyo: true,
            repeat: 1,
        })
        .to(introStar, {
            scale: 1,
            rotation: 360,
            duration: 0.8,
            ease: 'power2.inOut',
        })
        .call(() => {
            introTextContainer.style.display = 'block';
        })
        .to(introGreeting, {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power3.out',
        })
        .to(introQuestion, {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: 'power3.out',
        }, '-=0.3')
        .to(introButtons, {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: 'power3.out',
        }, '-=0.2');

    // Prevent double-clicks on intro buttons
    let introChoiceMade = false;

    // Good button - happy animation then go to site (NO game)
    btnGood.addEventListener('click', () => {
        if (introChoiceMade) return;
        introChoiceMade = true;
        btnGood.style.pointerEvents = 'none';
        btnBad.style.pointerEvents = 'none';

        // Confetti effect
        launchConfetti();

        gsap.to(introStar, {
            scale: 2,
            rotation: 720,
            duration: 1,
            ease: 'power2.inOut',
        });

        gsap.to(introTextContainer, {
            opacity: 0,
            y: -30,
            duration: 0.4,
        });

        setTimeout(() => {
            gsap.to(introOverlay, {
                opacity: 0,
                duration: 0.8,
                ease: 'power2.inOut',
                onComplete: () => {
                    introOverlay.style.display = 'none';
                    document.body.classList.remove('no-scroll');
                    initSite();
                },
            });
        }, 1200);
    });

    // Bad button - show game
    btnBad.addEventListener('click', () => {
        if (introChoiceMade) return;
        introChoiceMade = true;
        btnGood.style.pointerEvents = 'none';
        btnBad.style.pointerEvents = 'none';
        gsap.to(introStar, {
            scale: 0.8,
            duration: 0.4,
            ease: 'power2.inOut',
        });

        gsap.to(introTextContainer, {
            opacity: 0,
            y: -20,
            duration: 0.3,
        });

        setTimeout(() => {
            const surpriseText = document.createElement('p');
            surpriseText.textContent = 'Sana bir sürprizimiz var! Küçük bir oyunla gününü güzelleştirelim...';
            surpriseText.style.cssText = 'color: #94a3b8; font-size: 1.1rem; opacity: 0; transform: translateY(20px); text-align:center; max-width:400px;';
            introTextContainer.innerHTML = '';
            introTextContainer.appendChild(surpriseText);
            introTextContainer.style.opacity = '1';

            gsap.to(surpriseText, {
                opacity: 1,
                y: 0,
                duration: 0.5,
                ease: 'power3.out',
            });

            setTimeout(() => {
                gsap.to(introOverlay, {
                    opacity: 0,
                    duration: 0.6,
                    onComplete: () => {
                        introOverlay.style.display = 'none';
                        showGame();
                    },
                });
            }, 1500);
        }, 400);
    });

    // ===== CONFETTI =====
    function launchConfetti() {
        const canvas = document.getElementById('confetti-canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const particles = [];
        const colors = ['#ffe600', '#fff44f', '#d4a017', '#00d4ff', '#7c3aed', '#ec4899', '#f1f5f9'];

        for (let i = 0; i < 150; i++) {
            particles.push({
                x: canvas.width / 2 + (Math.random() - 0.5) * 200,
                y: canvas.height / 2,
                vx: (Math.random() - 0.5) * 20,
                vy: Math.random() * -18 - 5,
                w: Math.random() * 8 + 4,
                h: Math.random() * 6 + 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 15,
                gravity: 0.4 + Math.random() * 0.3,
                opacity: 1,
            });
        }

        let frame = 0;
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            frame++;

            particles.forEach((p) => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += p.gravity;
                p.rotation += p.rotSpeed;
                p.vx *= 0.99;

                if (frame > 60) p.opacity -= 0.02;

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.globalAlpha = Math.max(0, p.opacity);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();
            });

            if (frame < 120) {
                requestAnimationFrame(animate);
            }
        }
        animate();
    }

    // ===== GAME =====
    function showGame() {
        const gameOverlay = document.getElementById('game-overlay');
        gameOverlay.style.display = 'flex';
        gameOverlay.style.opacity = '0';
        document.body.classList.add('no-scroll');

        gsap.to(gameOverlay, {
            opacity: 1,
            duration: 0.5,
            ease: 'power2.out',
        });

        if (typeof initFlappyStar === 'function') {
            initFlappyStar();
        }
    }

    // Close game button
    document.getElementById('btn-close-game').addEventListener('click', closeGame);
    document.getElementById('btn-to-site').addEventListener('click', closeGame);

    function closeGame() {
        const gameOverlay = document.getElementById('game-overlay');
        gsap.to(gameOverlay, {
            opacity: 0,
            duration: 0.5,
            onComplete: () => {
                gameOverlay.style.display = 'none';
                document.body.classList.remove('no-scroll');
                initSite();
            },
        });
    }

    // ===== INIT SITE (after intro) =====
    let siteInitialized = false;

    function initSite() {
        if (siteInitialized) return;
        siteInitialized = true;

        // Show navbar
        const navbar = document.getElementById('navbar');
        navbar.classList.add('visible');

        // Init Three.js star (hidden only on very small screens via CSS)
        if (window.innerWidth > 480) {
            initThreeStar();
        }

        // Init scroll animations
        initScrollAnimations();

        // Init stat counters
        initStatCounters();
    }

    // ===== MOBILE MENU =====
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.getElementById('nav-links');

    mobileMenuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('open');
    });

    // Close mobile menu on link click
    navLinks.querySelectorAll('.nav-link').forEach((link) => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
        });
    });

    // ===== NAVBAR SCROLL =====
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('navbar');
        if (!navbar) return;
        const scrollY = window.scrollY;
        navbar.classList.toggle('scrolled', scrollY > 50);
        lastScroll = scrollY;
    });

    // ===== THREE.JS 3D STAR =====
    function initThreeStar() {
        const canvas = document.getElementById('star-canvas');
        if (!canvas) return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
        camera.position.z = 6;

        const renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;

        // Create accurate 4-pointed star shape matching the Algow logo
        const shape = new THREE.Shape();
        const r = 1.0;
        const cp = 0.04;

        shape.moveTo(0, r);
        shape.quadraticCurveTo(cp, cp, r, 0);
        shape.quadraticCurveTo(cp, -cp, 0, -r);
        shape.quadraticCurveTo(-cp, -cp, -r, 0);
        shape.quadraticCurveTo(-cp, cp, 0, r);

        const extrudeSettings = {
            depth: 0.18,
            bevelEnabled: true,
            bevelThickness: 0.06,
            bevelSize: 0.04,
            bevelSegments: 12,
            curveSegments: 48,
        };

        const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
        geometry.center();

        const material = new THREE.MeshStandardMaterial({
            color: 0xffe600,
            metalness: 0.85,
            roughness: 0.15,
            emissive: 0xffe600,
            emissiveIntensity: 0.25,
        });

        const starMesh = new THREE.Mesh(geometry, material);
        const baseScale = 0.65;
        starMesh.scale.set(baseScale, baseScale, baseScale);
        scene.add(starMesh);

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        scene.add(ambientLight);

        const keyLight = new THREE.PointLight(0xfff44f, 2.0, 30);
        keyLight.position.set(3, 4, 6);
        scene.add(keyLight);

        const fillLight = new THREE.PointLight(0x7c3aed, 0.6, 25);
        fillLight.position.set(-4, -2, 4);
        scene.add(fillLight);

        const rimLight = new THREE.PointLight(0x00d4ff, 0.5, 25);
        rimLight.position.set(0, 3, -3);
        scene.add(rimLight);

        // Gold glow particles
        const particleCount = 60;
        const particlesGeometry = new THREE.BufferGeometry();
        const pPositions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            const rad = 0.8 + Math.random() * 1.2;
            pPositions[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
            pPositions[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
            pPositions[i * 3 + 2] = rad * Math.cos(phi);
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));

        const particlesMaterial = new THREE.PointsMaterial({
            color: 0xfff44f,
            size: 0.04,
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const particles = new THREE.Points(particlesGeometry, particlesMaterial);
        scene.add(particles);

        // === VISIBLE AREA HELPERS ===
        function getVisibleDimensions() {
            const vFov = (camera.fov * Math.PI) / 180;
            const visibleHeight = 2 * Math.tan(vFov / 2) * camera.position.z;
            const visibleWidth = visibleHeight * camera.aspect;
            return { w: visibleWidth, h: visibleHeight };
        }

        // Show canvas
        canvas.classList.add('visible');

        // Update glow aura element dynamically
        const glowAura = document.getElementById('star-glow-aura');

        // === SCROLL TRACKING ===
        let scrollY = 0;
        let prevScrollY = 0;
        let scrollVelocity = 0;
        let scrollProgress = 0;

        // Smooth current values
        let currentX = 0;
        let currentY = 0;

        window.addEventListener('scroll', () => {
            prevScrollY = scrollY;
            scrollY = window.scrollY;
            scrollVelocity = scrollY - prevScrollY;

            const docH = document.documentElement.scrollHeight - window.innerHeight;
            scrollProgress = scrollY / (docH || 1);
        });

        // === ANIMATION LOOP ===
        const clock = new THREE.Clock();

        function animate() {
            requestAnimationFrame(animate);
            const t = clock.getElapsedTime();
            const dims = getVisibleDimensions();
            const halfW = dims.w * 0.42; // Star can go almost to screen edges

            // === SERPENTINE PATH ===
            // Star traces a wide S-curve across the page as you scroll
            // It weaves dramatically left→right→left with each section
            // Using sin wave with high frequency so it crosses ~6-7 times over the full page

            const serpentineX = Math.sin(scrollProgress * Math.PI * 7) * halfW;

            // Add a secondary wave for asymmetry (so it's not perfectly predictable)
            const secondaryX = Math.sin(scrollProgress * Math.PI * 3.5 + 1.2) * halfW * 0.2;

            // Small time-based breathing oscillation (subtle ambient movement)
            const breatheX = Math.sin(t * 0.5) * 0.15 + Math.cos(t * 0.3) * 0.08;
            const breatheY = Math.sin(t * 0.4 + 0.7) * 0.12 + Math.cos(t * 0.6) * 0.08;

            // Target X: serpentine path + secondary wave + breathing
            const targetX = serpentineX + secondaryX + breatheX;

            // Target Y: follows scroll position + breathing
            const baseY = (0.5 - scrollProgress) * dims.h * 0.5;
            const targetY = baseY + breatheY;

            // Fast responsive lerp — star moves quickly to follow the path
            const lerpSpeed = 0.12;
            currentX += (targetX - currentX) * lerpSpeed;
            currentY += (targetY - currentY) * lerpSpeed;

            // Star position
            starMesh.position.x = currentX;
            starMesh.position.y = currentY;
            starMesh.position.z = Math.sin(t * 0.5) * 0.2 + Math.cos(t * 0.3) * 0.1;

            // Star rotation — organic spin + scroll tilt
            starMesh.rotation.y = t * 0.35 + Math.sin(t * 0.15) * 0.5;
            starMesh.rotation.x = Math.sin(t * 0.25) * 0.15 + scrollVelocity * 0.01;
            starMesh.rotation.z = Math.sin(t * 0.18) * 0.12 + Math.cos(t * 0.4) * 0.08;

            // Pulse breathing
            const pulse = baseScale * (1 + Math.sin(t * 1.2) * 0.05);
            starMesh.scale.set(pulse, pulse, pulse);

            // Particles follow star
            particles.position.x = currentX;
            particles.position.y = currentY;
            particles.rotation.y = t * 0.12;
            particles.rotation.x = t * 0.06;

            // Key light orbits around star
            keyLight.position.x = Math.sin(t * 0.6) * 3 + currentX;
            keyLight.position.y = Math.cos(t * 0.6) * 2.5 + currentY;

            // Update CSS glow aura to follow star in screen space
            if (glowAura) {
                // Convert world position to screen position
                const screenX = ((currentX / dims.w) + 0.5) * window.innerWidth;
                const screenY = ((-(currentY) / dims.h) + 0.5) * window.innerHeight;
                glowAura.style.left = screenX + 'px';
                glowAura.style.top = screenY + 'px';
            }

            // Decay scroll velocity
            scrollVelocity *= 0.92;

            renderer.render(scene, camera);
        }

        animate();

        // Resize handler
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    // ===== SCROLL ANIMATIONS =====
    function initScrollAnimations() {
        // Section headers get vertical reveal
        const headerElements = document.querySelectorAll('.section-header');
        headerElements.forEach((el) => el.classList.add('reveal'));

        // Cards get alternating horizontal slide-in (left/right)
        const cardGroups = [
            '.about-card', '.service-card', '.portfolio-card',
            '.pricing-card', '.team-card', '.testimonial-card'
        ];

        cardGroups.forEach((selector) => {
            document.querySelectorAll(selector).forEach((card, i) => {
                // Alternate: even index from left, odd from right
                card.classList.add(i % 2 === 0 ? 'reveal-left' : 'reveal-right');
                card.style.transitionDelay = `${i * 0.1}s`;
            });
        });

        // Contact form and info get left/right
        const contactForm = document.querySelector('.contact-form');
        const contactInfo = document.querySelector('.contact-info');
        if (contactForm) contactForm.classList.add('reveal-left');
        if (contactInfo) contactInfo.classList.add('reveal-right');

        // Observe all reveal elements
        const allRevealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    }
                });
            },
            {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px',
            }
        );

        allRevealElements.forEach((el) => observer.observe(el));
    }

    // ===== STAT COUNTERS =====
    function initStatCounters() {
        const statNumbers = document.querySelectorAll('.stat-number');

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const el = entry.target;
                        const target = parseInt(el.getAttribute('data-target'));
                        animateCounter(el, target);
                        observer.unobserve(el);
                    }
                });
            },
            { threshold: 0.5 }
        );

        statNumbers.forEach((el) => observer.observe(el));
    }

    function animateCounter(el, target) {
        let current = 0;
        const increment = target / 60;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                el.textContent = target;
                clearInterval(timer);
            } else {
                el.textContent = Math.floor(current);
            }
        }, 25);
    }

    // ===== CONTACT FORM =====
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;
            btn.innerHTML = 'Gönderildi!';
            btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';

            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.style.background = '';
                contactForm.reset();
            }, 3000);
        });
    }

    // ===== SMOOTH SCROLL FOR NAV LINKS =====
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

})();
