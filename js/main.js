document.addEventListener("DOMContentLoaded", () => {
    // 页面样式已由 HTML head 中的 css/site.css 静态加载。
    // Page markup is delivered in index.html so crawlers can read the content without executing JavaScript.

    // ==========================================
    // 3. Execution Logic (Enhanced)
    // ==========================================
    initApp();
});

function initApp() {
    // ==========================================
    // Custom Cursor Glow
    // ==========================================
    const cursorGlow = document.getElementById('cursor-glow');
    if (cursorGlow && !window.matchMedia('(max-width:1024px)').matches) {
        let mouseX = 0, mouseY = 0, glowX = 0, glowY = 0;
        document.addEventListener('mousemove', e => {
            mouseX = e.clientX; mouseY = e.clientY;
            cursorGlow.style.opacity = '1';
        });
        document.addEventListener('mouseleave', () => cursorGlow.style.opacity = '0');
        
        function animateCursor() {
            glowX += (mouseX - glowX) * 0.08;
            glowY += (mouseY - glowY) * 0.08;
            cursorGlow.style.left = glowX + 'px';
            cursorGlow.style.top = glowY + 'px';
            requestAnimationFrame(animateCursor);
        }
        animateCursor();
    }

    // ==========================================
    // Magnetic Effect
    // ==========================================
    function initMagnetic(selector, strength = 0.25) {
        if (window.matchMedia('(max-width:768px)').matches) return;
        document.querySelectorAll(selector).forEach(el => {
            el.addEventListener('mousemove', e => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                el.style.transform = `translate(${x * strength}px, ${y * strength}px) translateY(-2px)`;
                el.style.transition = 'transform 0.15s cubic-bezier(0.16, 1, 0.3, 1)';
            });
            el.addEventListener('mouseleave', () => {
                el.style.transform = 'translate(0, 0)';
                el.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
            });
        });
    }
    initMagnetic('.btn, .btn-download, .lang-tag, .partner-logo, .nav-links a', 0.25);

    // ==========================================
    // Click Ripple Effect
    // ==========================================
    function createRipple(e) {
        const btn = e.currentTarget;
        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        const size = Math.max(rect.width, rect.height) * 2;
        ripple.style.cssText = `
            position: absolute; width: ${size}px; height: ${size}px;
            left: ${e.clientX - rect.left - size/2}px;
            top: ${e.clientY - rect.top - size/2}px;
            background: rgba(255,255,255,0.3); border-radius: 50%;
            transform: scale(0); opacity: 1; pointer-events: none;
            animation: rippleEffect 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            z-index: 10;
        `;
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    }
    document.querySelectorAll('.btn, .btn-download, .lang-btn, .dd-item, .nav-links a').forEach(btn => {
        btn.addEventListener('click', createRipple);
    });

    // The hero H1 is static HTML so its full text is always available to search crawlers.

    // ==========================================
    // Partner Crossfade Carousel
    // ==========================================
    const partnerGroups = document.querySelectorAll('.partner-group');
    if (partnerGroups.length > 0) {
        let currentGroup = 0;
        setInterval(() => {
            partnerGroups[currentGroup].classList.remove('active');
            currentGroup = (currentGroup + 1) % partnerGroups.length;
            partnerGroups[currentGroup].classList.add('active');
        }, 4000);
    }

    // ==========================================
    // Background Video
    // ==========================================
    const bgVideo = document.getElementById('anime-bg');
    if (bgVideo) {
        const isMobile = window.matchMedia('(max-width:768px)').matches;
        bgVideo.src = isMobile
            ? 'https://pub-f96a0dcbf19949a9a70e2d01b1808bd7.r2.dev/MobileWallpaper.mp4'
            : 'https://pub-f96a0dcbf19949a9a70e2d01b1808bd7.r2.dev/DesktopWallpaper.mp4';
    }

    // ==========================================
    // Navbar Scroll Enhancement
    // ==========================================
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('navbar');
        if (navbar) {
            navbar.classList.toggle('scrolled', window.scrollY > 50);
            if (window.scrollY > lastScroll && window.scrollY > 200) {
                navbar.style.transform = 'translateX(-50%) translateY(-120%)';
            } else {
                navbar.style.transform = 'translateX(-50%) translateY(0)';
            }
        }
        lastScroll = window.scrollY;
    });

    // ==========================================
    // Scroll Reveal (Blur Dissipation)
    // ==========================================
    const observer = new IntersectionObserver(entries => {
        entries.forEach((e, idx) => { 
            if (e.isIntersecting) { 
                setTimeout(() => e.target.classList.add('active'), idx * 60);
                observer.unobserve(e.target); 
            } 
        });
    }, { threshold: .08, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // ==========================================
    // 3D Mockup Parallax Physics Engine
    // ==========================================
    const mockupStage = document.getElementById('mockup-stage');
    const heroVisual = document.querySelector('.hero-visual');
    if (mockupStage && heroVisual && !window.matchMedia('(max-width:768px)').matches) {
        let targetRotateX = 0, targetRotateY = 0;
        let currentRotateX = 0, currentRotateY = 0;
        const ease = 0.08;

        window.addEventListener('mousemove', e => {
            const rect = heroVisual.getBoundingClientRect();
            const x = (e.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2);
            const y = (e.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2);
            targetRotateX = y * -12;
            targetRotateY = x * 16;
        });

        function renderMockup3D() {
            currentRotateX += (targetRotateX - currentRotateX) * ease;
            currentRotateY += (targetRotateY - currentRotateY) * ease;
            mockupStage.style.transform = `rotateX(${currentRotateX}deg) rotateY(${currentRotateY}deg)`;
            requestAnimationFrame(renderMockup3D);
        }
        renderMockup3D();
    }

    // ==========================================
    // Download Dropdown
    // ==========================================
    const wrap = document.getElementById('dlWrap');
    const btn = document.getElementById('dlBtn');
    if(btn && wrap) {
        btn.addEventListener('click', e => { 
            e.stopPropagation(); 
            wrap.classList.toggle('open'); 
        });
        document.addEventListener('click', e => { 
            if (!wrap.contains(e.target)) wrap.classList.remove('open'); 
        });
    }

    window.copyCurrentCode = function() {
        const pre = document.querySelector('.code-pane.active pre');
        if (pre) navigator.clipboard.writeText(pre.innerText).then(() => {
            const t = document.getElementById('toast');
            if(t){
                t.classList.add('show');
                setTimeout(() => t.classList.remove('show'), 2000);
            }
        });
    };
}
