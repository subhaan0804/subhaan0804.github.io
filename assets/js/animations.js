/**
 * GSAP-powered animations — ClickUp / Framer-inspired.
 * GSAP ScrollTrigger adds .is-visible (CSS handles transitions).
 * Direct GSAP tweens only on elements that don't have .reveal class.
 */
document.addEventListener('portfolio:ready', () => {
  const hasGSAP = typeof gsap !== 'undefined';

  // Dismiss the page loader after 3 seconds for effect
  const loader = document.getElementById('page-loader');
  if (loader) {
    setTimeout(() => {
      loader.classList.add('is-hidden');
      // Remove from DOM after transition to free memory
      loader.addEventListener('transitionend', () => loader.remove(), { once: true });
    }, 3200); // 3.2s delay as requested
  }

  if (hasGSAP) {
    initHeroEntrance();
    initHeroLottie();
    initLenis();
    initSmoothNavLinks();
    initCustomCursor();
    
    // Delay other sections rendering by 600ms for gradual loading effect
    setTimeout(() => {
      initScrollReveal();
      initCountUp();
      initParallax();
      initTimelineFlowLines();
    }, 600);
  } else {
    setTimeout(initFallbackReveal, 600);
  }

  initNavScroll();
  initSlidingNavIndicator();
  initCursorGlow();
  initParticleNetwork();
  initMagneticButtons();
  initRoleCycle();
  initArchitectureDraw();

  document.addEventListener('portfolio:cert-filter-changed', () => {
    if (hasGSAP) initTimelineFlowLines();
  });

  // Pause all GSAP tweens when tab is hidden — saves CPU/GPU
  document.addEventListener('visibilitychange', () => {
    if (typeof gsap === 'undefined') return;
    if (document.hidden) {
      gsap.globalTimeline.pause();
      if (window._lenis) window._lenis.stop();
    } else {
      gsap.globalTimeline.resume();
      if (window._lenis) window._lenis.start();
    }
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (hasGSAP) initTimelineFlowLines();
    }, 150);
  });
});

/* ══════════════════════════════════════════════════════════════
   CORE REVEAL — add is-visible via ScrollTrigger
   CSS transitions handle the visual (no opacity conflict)
   ══════════════════════════════════════════════════════════════ */
function initScrollReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { 
        e.target.classList.add('is-visible'); 
        obs.unobserve(e.target); 
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

/* ══════════════════════════════════════════════════════════════
   LENIS SMOOTH SCROLL & CUSTOM CURSOR
   ══════════════════════════════════════════════════════════════ */
function initLenis() {
  if (typeof Lenis === 'undefined') return;

  // Store lenis globally so nav clicks can use it
  window._lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    touchMultiplier: 1.2,
  });

  if (typeof ScrollTrigger !== 'undefined') {
    window._lenis.on('scroll', ScrollTrigger.update);
  }

  // RAF loop
  function raf(time) {
    window._lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
}

function initSmoothNavLinks() {
  // Intercept all anchor clicks site-wide and route through Lenis
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || !window._lenis) return;

    const targetId = link.getAttribute('href');
    const easing = (t) => 1 - Math.pow(1 - t, 4);

    if (!targetId || targetId === '#') {
      e.preventDefault();
      const dist = Math.abs(window.scrollY);
      const dur = Math.min(2.0, Math.max(0.6, dist / 2000));
      window._lenis.scrollTo(0, { duration: dur, easing });
      return;
    }

    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();
    const targetY = target.getBoundingClientRect().top + window.scrollY;
    const dist = Math.abs(targetY - window.scrollY);
    // Clamp: min 0.8s for short hops, max 2.2s for full-page travel
    const dur = Math.min(2.2, Math.max(0.8, dist / 1800));
    window._lenis.scrollTo(target, { offset: -80, duration: dur, easing });
  });
}

function initCustomCursor() {
  if (typeof gsap === 'undefined' || window.matchMedia('(hover: none)').matches) return;

  const cursor = document.createElement('div');
  cursor.className = 'custom-cursor';
  document.body.appendChild(cursor);

  // QuickTo — duration 0.08 = near-instant, feels responsive but not snappy
  const xTo = gsap.quickTo(cursor, 'left', { duration: 0.08, ease: 'power2.out' });
  const yTo = gsap.quickTo(cursor, 'top',  { duration: 0.08, ease: 'power2.out' });

  window.addEventListener('mousemove', (e) => {
    xTo(e.clientX);
    yTo(e.clientY);
  }, { passive: true });

  // Event delegation — works on dynamic DOM (navbar links rendered after load)
  const CLICKABLE = 'a, button, .cta-btn, .filter-btn, input, select, textarea, [role="button"]';
  document.addEventListener('mouseenter', (e) => {
    if (e.target.closest(CLICKABLE)) {
      cursor.classList.add('cursor-hover');
      // Magnetic effect only on buttons
      const btn = e.target.closest('.cta-btn, .filter-btn');
      if (btn) {
        const rect = btn.getBoundingClientRect();
        const hx = rect.left + rect.width / 2;
        const hy = rect.top + rect.height / 2;
        gsap.to(btn, { x: (e.clientX - hx) * 0.15, y: (e.clientY - hy) * 0.15, duration: 0.3, ease: 'power2.out' });
      }
    }
  }, true);

  document.addEventListener('mouseleave', (e) => {
    if (e.target.closest(CLICKABLE)) {
      cursor.classList.remove('cursor-hover');
      // Reset magnetic offset
      const btn = e.target.closest('.cta-btn, .filter-btn');
      if (btn) gsap.to(btn, { x: 0, y: 0, duration: 0.4, ease: 'elastic.out(1, 0.5)' });
    }
  }, true);

  document.addEventListener('mousemove', (e) => {
    const btn = e.target.closest('.cta-btn, .filter-btn');
    if (btn) {
      const rect = btn.getBoundingClientRect();
      const hx = rect.left + rect.width / 2;
      const hy = rect.top + rect.height / 2;
      gsap.to(btn, { x: (e.clientX - hx) * 0.15, y: (e.clientY - hy) * 0.15, duration: 0.3, ease: 'power2.out' });
    }
  }, { passive: true });
}

/* ══════════════════════════════════════════════════════════════
   HERO ENTRANCE — sequential stagger (elements have no .reveal)
   ══════════════════════════════════════════════════════════════ */
function initHeroEntrance() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const tl = gsap.timeline({ delay: 0.08 });
  const addIf = (sel, anim, offset) => {
    if (document.querySelector(sel)) tl.from(sel, anim, offset);
  };

  addIf('.availability-badge', { y: 28, opacity: 0, duration: 0.65, ease: 'power3.out' });
  addIf('.hero-eyebrow',       { y: 22, opacity: 0, duration: 0.55, ease: 'power3.out' }, '-=0.38');
  addIf('#homepage-main h1',  { y: 32, opacity: 0, duration: 0.75, ease: 'power3.out' }, '-=0.4');
  addIf('.hero-role',          { y: 20, opacity: 0, duration: 0.55, ease: 'power3.out' }, '-=0.42');
  addIf('.hero-tagline',       { y: 16, opacity: 0, duration: 0.52, ease: 'power2.out' }, '-=0.36');
  addIf('.hero-ctas > *',      { y: 14, opacity: 0, duration: 0.4,  ease: 'power2.out', stagger: 0.1 }, '-=0.3');
  addIf('.hero-visual',        { x: 48, opacity: 0, duration: 0.85, ease: 'power2.out' }, '-=0.6');
}

/* ══════════════════════════════════════════════════════════════
   COUNT-UP — achievement stats
   ══════════════════════════════════════════════════════════════ */
function initCountUp() {
  const stats = document.querySelectorAll('[data-count-to]');
  if (!stats.length) return;

  const obs = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseFloat(el.dataset.countTo);
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
        const isInt  = Number.isInteger(target);
        const dir    = el.dataset.countDir === 'down';

        // For countdown: start higher (e.g. 1.5x) and animate down to target
        const startVal = dir ? Math.round(target * 2.5) : 0;

        gsap.to({ val: startVal }, {
          val: target,
          duration: dir ? 2.2 : 1.8,
          ease: dir ? 'power1.in' : 'power2.out',
          onUpdate() {
            const v = isInt ? Math.round(this.targets()[0].val) : this.targets()[0].val.toFixed(1);
            el.textContent = prefix + v + suffix;
          },
          onComplete() {
            el.textContent = prefix + (isInt ? target : target.toFixed(1)) + suffix;
          },
        });
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.1 });

  stats.forEach(el => obs.observe(el));
}

/* ══════════════════════════════════════════════════════════════
   PARALLAX — hero text drifts at different speeds on scroll
   ══════════════════════════════════════════════════════════════ */
function initParallax() {
  // Disabled per user request: stops section headers from gliding on Y axis on scroll
}

/* ══════════════════════════════════════════════════════════════
   FALLBACK (no GSAP)
   ══════════════════════════════════════════════════════════════ */
function initFallbackReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

/* ══════════════════════════════════════════════════════════════
   NAV: .is-scrolled glass deepens after 60px
   ══════════════════════════════════════════════════════════════ */
function initNavScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;
  let last = false;
  const check = () => {
    const scrolled = window.scrollY > 60;
    if (scrolled !== last) { last = scrolled; header.classList.toggle('is-scrolled', scrolled); }
  };
  window.addEventListener('scroll', check, { passive: true });
  check();
}

/* ══════════════════════════════════════════════════════════════
   SLIDING NAV INDICATOR — moves under the active link
   ══════════════════════════════════════════════════════════════ */
function initSlidingNavIndicator() {
  const pill = document.getElementById('sidebar');
  if (!pill) return;

  let indicator = pill.querySelector('.nav-indicator');
  if (!indicator) {
    indicator = document.createElement('li');
    indicator.className = 'nav-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    pill.prepend(indicator);
  }

  let hoverTarget = null;

  function moveIndicator(element) {
    if (!element) {
      indicator.style.opacity = '0';
      return;
    }
    const li = element.closest('li');
    if (!li || li.classList.contains('nav-indicator')) {
      indicator.style.opacity = '0';
      return;
    }
    indicator.style.width   = li.offsetWidth  + 'px';
    indicator.style.height  = li.offsetHeight + 'px';
    indicator.style.left    = li.offsetLeft   + 'px';
    indicator.style.top     = li.offsetTop    + 'px';
    indicator.style.opacity = '1';
  }

  const observer = new MutationObserver(() => {
    if (!hoverTarget) {
      const active = pill.querySelector('.nav-active');
      moveIndicator(active);
    }
  });
  observer.observe(pill, { attributes: true, subtree: true, attributeFilter: ['class'] });

  const links = pill.querySelectorAll('li a');
  links.forEach(link => {
    link.addEventListener('mouseenter', () => {
      hoverTarget = link;
      moveIndicator(link);
    });
  });

  pill.addEventListener('mouseleave', () => {
    hoverTarget = null;
    const active = pill.querySelector('.nav-active');
    moveIndicator(active);
  });

  setTimeout(() => {
    const active = pill.querySelector('.nav-active');
    moveIndicator(active);
  }, 120);

  window.addEventListener('resize', () => {
    const active = hoverTarget || pill.querySelector('.nav-active');
    moveIndicator(active);
  }, { passive: true });
}

/* ══════════════════════════════════════════════════════════════
   CURSOR GLOW — warm light follows mouse on hero
   ══════════════════════════════════════════════════════════════ */
function initCursorGlow() {
  const hero = document.getElementById('homepage-main');
  if (!hero) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(hover: none)').matches) return; // skip touch devices

  let raf;
  let tx = -999, ty = -999;

  hero.addEventListener('mousemove', e => {
    if (window.gsap) gsap.killTweensOf(hero);
    tx = e.clientX;
    ty = e.clientY + window.scrollY;
    if (!raf) {
      raf = requestAnimationFrame(() => {
        hero.style.setProperty('--gx', tx + 'px');
        hero.style.setProperty('--gy', ty + 'px');
        raf = null;
      });
    }
  });

  hero.addEventListener('mouseleave', () => {
    const rect = hero.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.top + window.scrollY + (rect.height / 2);
    
    if (window.gsap) {
      gsap.to(hero, {
        '--gx': cx + 'px',
        '--gy': cy + 'px',
        duration: 1.2,
        ease: 'power2.out'
      });
    } else {
      hero.style.setProperty('--gx', cx + 'px');
      hero.style.setProperty('--gy', cy + 'px');
    }
  });
}

/* ══════════════════════════════════════════════════════════════
   MAGNETIC BUTTONS — CTAs drift slightly toward cursor
   ══════════════════════════════════════════════════════════════ */
function initMagneticButtons() {
  if (window.matchMedia('(hover: none)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('.primary-btn').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) * 0.28;
      const dy = (e.clientY - cy) * 0.28;
      btn.style.transform = `translate(${dx}px, ${dy}px) translateY(-1px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

/* ══════════════════════════════════════════════════════════════
   ROLE CYCLE
   ══════════════════════════════════════════════════════════════ */
function initRoleCycle() {
  const node = document.getElementById('role-cycle');
  if (!node) return;
  const roles = (node.dataset.roles || '').split('|').filter(Boolean);
  if (roles.length <= 1) return;
  let i = 0;
  node.textContent = roles[0];
  node.style.display = 'inline-block'; // Ensure transforms work
  setInterval(() => {
    if (window.gsap) {
      gsap.to(node, { opacity: 0, filter: 'blur(12px)', y: -4, duration: 0.32, onComplete: () => {
        i = (i + 1) % roles.length;
        node.textContent = roles[i];
        gsap.fromTo(node, { opacity: 0, filter: 'blur(12px)', y: 4 }, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.44 });
      }});
    } else {
      node.classList.add('role-fade-out');
      setTimeout(() => {
        i = (i + 1) % roles.length;
        node.textContent = roles[i];
        node.classList.remove('role-fade-out');
        node.classList.add('role-fade-in');
        setTimeout(() => node.classList.remove('role-fade-in'), 300);
      }, 280);
    }
  }, 3200);
}

/* ══════════════════════════════════════════════════════════════
   LOTTIE HERO
   ══════════════════════════════════════════════════════════════ */
function initHeroLottie() {
  const container = document.getElementById('hero-lottie');
  if (!container || typeof lottie === 'undefined') return;
}

/* ══════════════════════════════════════════════════════════════
   ARCHITECTURE SVG DRAW
   ══════════════════════════════════════════════════════════════ */
function initArchitectureDraw() {
  const draw = (root = document) => {
    root.querySelectorAll('.arch-path').forEach(path => {
      const len = path.getTotalLength?.() || 100;
      path.style.strokeDasharray = len;
      path.style.strokeDashoffset = len;
      requestAnimationFrame(() => path.classList.add('is-drawn'));
    });
  };
  draw();
  document.addEventListener('portfolio:deepdive-open', e => draw(e.detail.panel));
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { draw(e.target); obs.unobserve(e.target); } });
  }, { threshold: 0.3 });
  document.querySelectorAll('.arch-diagram-wrap').forEach(el => obs.observe(el));
}

document.addEventListener('visibilitychange', () => {
  document.body.classList.toggle('is-tab-hidden', document.hidden);
});

/* ══════════════════════════════════════════════════════════════
   TIMELINE SVG FLOW LINES (Google Stitch & Sketch Pen drawing)
   ══════════════════════════════════════════════════════════════ */
function initTimelineFlowLines() {
  const setupLine = (containerId, pathClassActive, pathClassPulse) => {
    const wrap = document.getElementById(containerId);
    if (!wrap) return;

    // Clear any existing svg inside the flow line container
    wrap.innerHTML = '';

    const height = wrap.offsetHeight;
    if (!height) return; // container is hidden or collapsed

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', height);
    svg.style.position = 'absolute';
    svg.style.left = '0';
    svg.style.top = '0';
    svg.style.height = height + 'px';
    svg.style.width = '20px';
    svg.style.overflow = 'visible';

    // Defs for gradients
    const defs = document.createElementNS(svgNS, 'defs');
    const grad = document.createElementNS(svgNS, 'linearGradient');
    const gradId = `timeline-grad-${containerId}`;
    grad.setAttribute('id', gradId);
    grad.setAttribute('x1', '0%');
    grad.setAttribute('y1', '0%');
    grad.setAttribute('x2', '0%');
    grad.setAttribute('y2', '100%');

    const stops = [
      { offset: '0%', color: 'var(--clr-gold)' },
      { offset: '50%', color: 'var(--clr-orange)' },
      { offset: '100%', color: 'var(--clr-red)' }
    ];
    stops.forEach(s => {
      const stop = document.createElementNS(svgNS, 'stop');
      stop.setAttribute('offset', s.offset);
      stop.setAttribute('stop-color', s.color);
      grad.appendChild(stop);
    });
    defs.appendChild(grad);
    svg.appendChild(defs);

    const d = `M 10 0 L 10 ${height}`;

    // Background line (path)
    const bg = document.createElementNS(svgNS, 'path');
    bg.setAttribute('d', d);
    bg.setAttribute('stroke', 'rgba(244, 211, 94, 0.08)');
    bg.setAttribute('stroke-width', '2');
    bg.setAttribute('fill', 'none');
    svg.appendChild(bg);

    // Active drawn line (path)
    const active = document.createElementNS(svgNS, 'path');
    active.setAttribute('d', d);
    active.setAttribute('stroke', `url(#${gradId})`);
    active.setAttribute('stroke-width', '2.5');
    active.setAttribute('fill', 'none');
    active.setAttribute('class', pathClassActive);
    svg.appendChild(active);

    // Pulse line (continuous flow animation)
    const pulse = document.createElementNS(svgNS, 'path');
    pulse.setAttribute('d', d);
    pulse.setAttribute('stroke', 'var(--clr-orange)');
    pulse.setAttribute('stroke-width', '3.5');
    pulse.setAttribute('stroke-linecap', 'round');
    pulse.setAttribute('fill', 'none');
    pulse.setAttribute('class', pathClassPulse);
    pulse.setAttribute('filter', 'drop-shadow(0 0 4px var(--clr-orange))');
    svg.appendChild(pulse);

    wrap.appendChild(svg);

    // Setup GSAP scroll trigger for active path (Sketch Pen drawing effect)
    const pathLength = height;
    active.style.strokeDasharray = pathLength;
    active.style.strokeDashoffset = pathLength;

    gsap.to(active, {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: wrap,
        start: 'top 70%',
        end: 'bottom 60%',
        scrub: 0.5,
        invalidateOnRefresh: true
      }
    });
  };

  setupLine('experience-flow-line', 'exp-active', 'exp-pulse');
  setupLine('cert-flow-line', 'cert-active', 'cert-pulse');
}

/* ══════════════════════════════════════════════════════════════
   HERO CANVAS PARTICLE NETWORK
   ══════════════════════════════════════════════════════════════ */
function initParticleNetwork() {
  const hero = document.getElementById('homepage-main');
  if (!hero) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(hover: none)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-particles-canvas';
  hero.appendChild(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });
  let width = 0;
  let height = 0;
  let points = [];
  let animationFrameId = null;
  let isIntersecting = false;

  const mouse = { x: -1000, y: -1000, active: false };

  const spacing = 35; // Distance between grid points
  const mouseRadius = 260; // Interaction radius

  const resize = () => {
    width = canvas.width = hero.offsetWidth;
    height = canvas.height = hero.offsetHeight;
    generateGrid();
  };

  const generateGrid = () => {
    points = [];
    const cols = Math.floor(width / spacing) + 2;
    const rows = Math.floor(height / spacing) + 2;

    const offsetX = (width - (cols - 1) * spacing) / 2;
    const offsetY = (height - (rows - 1) * spacing) / 2;

    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const baseX = offsetX + i * spacing;
        const baseY = offsetY + j * spacing;
        
        points.push({
          baseX: baseX,
          baseY: baseY,
          x: baseX,
          y: baseY,
          vx: 0,
          vy: 0,
          col: i,
          row: j
        });
      }
    }
  };

  const update = () => {
    points.forEach(p => {
      // Magnetic interaction
      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      // Repulsion force (Fluid & Gentle)
      if (mouse.active && dist < mouseRadius) {
        const force = Math.pow((mouseRadius - dist) / mouseRadius, 2);
        const angle = Math.atan2(dy, dx);
        
        // Push points away
        const push = force * -3.5;
        p.vx += Math.cos(angle) * push;
        p.vy += Math.sin(angle) * push;
      }

      // Spring back to base position
      const bx = p.baseX - p.x;
      const by = p.baseY - p.y;
      
      // Spring constant
      p.vx += bx * 0.05; // Softer spring
      p.vy += by * 0.05;
      
      // Friction
      p.vx *= 0.85; // More glide
      p.vy *= 0.85;

      p.x += p.vx;
      p.y += p.vy;
    });
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    
    // Draw only fluid point dots (Stitch style)
    for (let i = 0; i < points.length; i++) {
      const p1 = points[i];
      
      const mdx = mouse.x - p1.baseX;
      const mdy = mouse.y - p1.baseY;
      const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
      
      let pointIntensity = 0;
      if (mouse.active) {
        pointIntensity = Math.max(0, 1 - (mdist / mouseRadius));
      }
      
      // Base subtle grid
      let baseAlpha = 0.15;
      let baseSize = 1.2;
      
      if (pointIntensity > 0) {
        baseAlpha = 0.15 + (pointIntensity * 0.7);
        baseSize = 1.2 + (pointIntensity * 1.5);
      }
      
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, baseSize, 0, Math.PI * 2);
      
      if (pointIntensity > 0.7) {
        ctx.fillStyle = `rgba(0, 229, 255, ${baseAlpha})`; // Cyan glow
      } else if (pointIntensity > 0.3) {
        ctx.fillStyle = `rgba(162, 50, 255, ${baseAlpha})`; // Purple glow
      } else {
        ctx.fillStyle = `rgba(255, 255, 255, ${baseAlpha})`; // Subtle white
      }
      
      ctx.fill();
    }
  };

  const loop = () => {
    if (!isIntersecting) return;
    update();
    draw();
    animationFrameId = requestAnimationFrame(loop);
  };

  const observer = new IntersectionObserver(entries => {
    isIntersecting = entries[0].isIntersecting;
    if (isIntersecting) {
      loop();
    } else if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
    }
  }, { threshold: 0.01 });
  observer.observe(hero);

  hero.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
  });

  hero.addEventListener('mouseleave', () => {
    mouse.active = false;
    mouse.x = -1000;
    mouse.y = -1000;
  });

  resize();
  window.addEventListener('resize', resize, { passive: true });
}

