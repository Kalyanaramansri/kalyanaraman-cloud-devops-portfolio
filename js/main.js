/* ============================================================
   INITIALIZATION & SAFETY ARCHITECTURE
   ============================================================ */
try { lucide.createIcons(); } catch(e) { console.warn('Lucide init failed:', e); }

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const gsapReady = (typeof window.gsap !== 'undefined');

function revealEverything() {
  document.querySelectorAll('.rv, .rv-scale, .rv-blur').forEach(el => {
    el.classList.remove('js-anim');
    el.style.opacity = '1';
    el.style.transform = 'none';
    el.style.filter = 'none';
  });
  document.querySelectorAll('.hero-stat-num').forEach(el => {
    if (el.dataset.count) el.textContent = el.dataset.count + '+';
  });
  const loader = document.getElementById('loader');
  if (loader) loader.style.display = 'none';
}

document.documentElement.classList.add('js-ready');

/* ============================================================
   SCROLL PROGRESS INDICATOR
   ============================================================ */
(function(){
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  function updateProgress() {
    const h = document.documentElement;
    const scrolled = h.scrollTop || document.body.scrollTop;
    const height = (h.scrollHeight || document.body.scrollHeight) - h.clientHeight;
    const pct = height > 0 ? (scrolled / height) * 100 : 0;
    bar.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();
})();

/* ============================================================
   LOADER TIMING
   ============================================================ */
const safetyTimer = setTimeout(revealEverything, 4000);

window.addEventListener('load', () => {
  if (!gsapReady || reduceMotion) { revealEverything(); clearTimeout(safetyTimer); initScrollAnimations(); return; }
  try {
    gsap.to('#loader-fill', { width: '100%', duration: 1.0, ease: 'power2.out' });
    setTimeout(() => {
      try {
        gsap.to('#loader', { opacity: 0, duration: 0.5, onComplete: () => {
          const lEl = document.getElementById('loader');
          if (lEl) lEl.style.display = 'none';
          initScrollAnimations();
          clearTimeout(safetyTimer);
        }});
      } catch(e) { revealEverything(); clearTimeout(safetyTimer); }
    }, 1200);
  } catch(e) { revealEverything(); clearTimeout(safetyTimer); }
});

/* ============================================================
   SMOOTH SCROLLING (LENIS)
   ============================================================ */
let scrollTriggerReady = false;
let lenis = null;

if (gsapReady) {
  try {
    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      scrollTriggerReady = true;
    }
  } catch(e) { console.warn('ScrollTrigger register failed:', e); }
  
  if (!reduceMotion) {
    try {
      if (typeof Lenis !== 'undefined' && scrollTriggerReady) {
        lenis = new Lenis({ duration: 1.2, smoothWheel: true });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((t) => { lenis.raf(t * 1000); });
        gsap.ticker.lagSmoothing(0);
      }
    } catch(e) { console.warn('Lenis scroll system failed, native scroll active.', e); }
  }
}

// Synchronize smooth anchors
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const tId = this.getAttribute('href');
    if (tId === '#') return;
    const tEl = document.querySelector(tId);
    if (tEl) {
      if (lenis) {
        lenis.scrollTo(tEl, { offset: -20 });
      } else {
        tEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});

/* ============================================================
   AMBIENT NET PARTICLES CANVAS ENGINE
   ============================================================ */
(function(){
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  
  let W, H;
  let nodes = [];
  let packets = [];
  const maxNodes = 45;
  const maxDistance = 115;
  const mouse = { x: null, y: null, r: 140 };
  
  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);
  
  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });
  
  const colors = ['#3B82F6', '#06B6D4', '#8B5CF6'];
  class Node {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.25;
      this.vy = (Math.random() - 0.5) * 0.25;
      this.r = Math.random() * 1.3 + 0.6;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.colorRgb = this.color === '#3B82F6' ? '59,130,246' : this.color === '#06B6D4' ? '6,182,212' : '139,92,246';
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) {
        this.reset();
      }
      
      if (mouse.x !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < mouse.r) {
          const force = (mouse.r - dist) / mouse.r;
          this.x -= (dx / dist) * force * 0.6;
          this.y -= (dy / dist) * force * 0.6;
        }
      }
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI*2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }
  
  for(let i=0; i<maxNodes; i++) nodes.push(new Node());
  
  function drawConnections() {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < maxDistance) {
          const alpha = (1 - dist / maxDistance) * 0.08;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(${nodes[i].colorRgb}, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }
  
  function triggerPackets() {
    if (packets.length < 8 && Math.random() < 0.015) {
      const i = Math.floor(Math.random() * nodes.length);
      const targets = [];
      for (let j = 0; j < nodes.length; j++) {
        if (i === j) continue;
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < maxDistance) targets.push(nodes[j]);
      }
      if (targets.length > 0) {
        const target = targets[Math.floor(Math.random() * targets.length)];
        packets.push({
          start: nodes[i],
          end: target,
          progress: 0,
          speed: Math.random() * 0.008 + 0.004,
          color: nodes[i].color
        });
      }
    }
  }
  
  function drawPackets() {
    packets = packets.filter(p => {
      p.progress += p.speed;
      if (p.progress >= 1) return false;
      const px = p.start.x + (p.end.x - p.start.x) * p.progress;
      const py = p.start.y + (p.end.y - p.start.y) * p.progress;
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI*2);
      ctx.fillStyle = p.color;
      ctx.fill();
      return true;
    });
  }
  
  let tabVisible = true;
  document.addEventListener('visibilitychange', () => {
    tabVisible = (document.visibilityState === 'visible');
  });
  
  function loop() {
    if (!reduceMotion && tabVisible) {
      ctx.clearRect(0, 0, W, H);
      nodes.forEach(n => { n.update(); n.draw(); });
      drawConnections();
      triggerPackets();
      drawPackets();
    }
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ============================================================
   CURSOR GLOW FOLLOW
   ============================================================ */
(function(){
  const glow = document.getElementById('cursor-glow');
  if (!glow || reduceMotion) return;
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let cx = mx, cy = my;
  window.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  });
  function updateGlow() {
    cx += (mx - cx) * 0.1;
    cy += (my - cy) * 0.1;
    glow.style.left = cx + 'px';
    glow.style.top = cy + 'px';
    requestAnimationFrame(updateGlow);
  }
  updateGlow();
})();

/* ============================================================
   TILT HOVER ANIMATION BINDINGS
   ============================================================ */
function bindTilt(el) {
  if (reduceMotion) return;
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const cx = x / r.width - 0.5;
    const cy = y / r.height - 0.5;
    el.style.transform = `perspective(800px) rotateX(${cy * -5}deg) rotateY(${cx * 5}deg) translateY(-2px)`;
    el.style.setProperty('--mx', x + 'px');
    el.style.setProperty('--my', y + 'px');
  });
  el.addEventListener('mouseleave', () => {
    el.style.transform = '';
  });
}
document.querySelectorAll('.glass-panel').forEach(bindTilt);

/* ============================================================
   MOBILE DRAWER ACTION (GSAP SLIDE-IN)
   ============================================================ */
let drawerOpen = false;
function toggleDrawer(forceState) {
  const drawer = document.getElementById('mobile-drawer');
  const panel = document.getElementById('mobile-panel');
  const hamburger = document.getElementById('hamburger');
  if (!drawer || !panel || !hamburger) return;

  const nextState = (typeof forceState === 'boolean') ? forceState : !drawerOpen;
  if (nextState === drawerOpen) return;
  drawerOpen = nextState;

  hamburger.classList.toggle('open', drawerOpen);
  hamburger.setAttribute('aria-expanded', String(drawerOpen));
  drawer.classList.toggle('open', drawerOpen);

  if (drawerOpen) {
    if (lenis) lenis.stop();
    if (gsapReady && !reduceMotion) {
      gsap.killTweensOf(panel);
      gsap.fromTo(panel, { x: '100%' }, { x: '0%', duration: 0.38, ease: 'power3.out' });
      gsap.fromTo(panel.querySelectorAll(':scope > a, :scope > .nav-more, :scope > .mobile-resume-actions'),
        { x: 18, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.32, stagger: 0.03, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    } else {
      panel.style.transform = 'translateX(0)';
    }
  } else {
    if (lenis && !resumeModalOpen) lenis.start();
    if (gsapReady && !reduceMotion) {
      gsap.killTweensOf(panel);
      gsap.to(panel, { x: '100%', duration: 0.28, ease: 'power2.in' });
    } else {
      panel.style.transform = 'translateX(100%)';
    }
  }
}

let lightboxOpen = false;
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && drawerOpen && !resumeModalOpen && !lightboxOpen) {
    toggleDrawer(false);
    const hamburger = document.getElementById('hamburger');
    if (hamburger) hamburger.focus();
  }
});

/* ============================================================
   "MORE" NAV DROPDOWN GROUPS
   ============================================================ */
document.querySelectorAll('[data-more-group]').forEach(group => {
  const toggle = group.querySelector('.nav-more-toggle');
  const menu = group.querySelector('.nav-more-menu');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    const next = !expanded;
    toggle.setAttribute('aria-expanded', String(next));
    if (next) {
      menu.hidden = false;
      if (gsapReady && !reduceMotion) {
        gsap.fromTo(menu, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out', clearProps: 'transform,opacity' });
      }
    } else {
      menu.hidden = true;
    }
    if (typeof updateActiveNav === 'function') setTimeout(updateActiveNav, 10);
  });
});

/* ============================================================
   SCROLLSPY ACTIVE INDICATOR
   ============================================================ */
const sectionIds = ['about', 'skills', 'projects', 'architecture', 'pipeline', 'journey', 'certifications', 'github', 'contact'];
const navLinks = document.querySelectorAll('#sidebar-nav a, #mobile-panel a[data-sec]');
const indicator = document.getElementById('snav-indicator');
const navBox = document.getElementById('sidebar-nav');
const sidebarMoreToggle = document.querySelector('#sidebar-nav .nav-more-toggle');

function updateActiveNav() {
  let activeId = null;
  const triggerPoint = 160;
  for (const id of sectionIds) {
    const el = document.getElementById(id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top <= triggerPoint && rect.bottom > triggerPoint) {
      activeId = id;
      break;
    }
  }

  let activeElForIndicator = null;
  navLinks.forEach(link => {
    const isActive = (link.dataset.sec === activeId);
    link.classList.toggle('active', isActive);
    if (isActive && link.closest('#sidebar-nav')) {
      const hiddenParent = link.closest('.nav-more-menu[hidden]');
      activeElForIndicator = hiddenParent ? sidebarMoreToggle : link;
    }
  });

  document.querySelectorAll('.nav-more-toggle').forEach(toggle => {
    const groupSecs = (toggle.dataset.secGroup || 'certifications,github').split(',');
    toggle.classList.toggle('active', groupSecs.includes(activeId));
  });

  if (activeElForIndicator && navBox && indicator) {
    const lr = activeElForIndicator.getBoundingClientRect();
    const cr = navBox.getBoundingClientRect();
    indicator.style.top = (lr.top - cr.top) + 'px';
    indicator.style.height = lr.height + 'px';
    indicator.style.opacity = '1';
  } else if (indicator && !activeId) {
    indicator.style.opacity = '0';
  }
}
window.addEventListener('scroll', updateActiveNav, { passive: true });
window.addEventListener('resize', updateActiveNav);
setTimeout(updateActiveNav, 400);

/* ============================================================
   HERO ROTATING ROLE LINE (GSAP TEXT SWAP)
   ============================================================ */
(function(){
  const target = document.getElementById('hero-role-swap');
  if (!target || reduceMotion || !gsapReady) return;
  const roles = ['AWS Architect', 'Terraform', 'Docker', 'CI/CD', 'Linux'];
  let idx = 0;
  setInterval(() => {
    idx = (idx + 1) % roles.length;
    gsap.to(target, {
      y: -8,
      opacity: 0,
      duration: 0.25,
      ease: 'power2.in',
      onComplete: () => {
        target.textContent = roles[idx];
        gsap.fromTo(target,
          { y: 8, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.3, ease: 'power2.out' }
        );
      }
    });
  }, 2600);
})();

/* ============================================================
   LIVE UTC TIMESTAMP (ARCHITECTURE & PIPELINE CONSOLES)
   ============================================================ */
(function(){
  const nodes = document.querySelectorAll('.live-utc-time');
  if (!nodes.length) return;
  function tick() {
    const iso = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
    nodes.forEach(n => { n.textContent = iso; });
  }
  tick();
  setInterval(tick, 1000);
})();

/* ============================================================
   ACCESSIBLE RESUME VIEWER MODAL
   ============================================================ */
let resumeModalOpen = false;
(function(){
  const modal = document.getElementById('resume-modal');
  if (!modal) return;
  const dialog = modal.querySelector('.resume-modal-dialog');
  const backdrop = modal.querySelector('.resume-modal-backdrop');
  const closeBtn = modal.querySelector('.resume-modal-close');
  let lastTrigger = null;

  const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function getFocusable() {
    return Array.from(modal.querySelectorAll(focusableSelector))
      .filter(el => el.offsetParent !== null);
  }

  function openModal(triggerEl) {
    if (resumeModalOpen) return;
    resumeModalOpen = true;
    lastTrigger = triggerEl || document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();

    if (gsapReady && !reduceMotion) {
      gsap.killTweensOf([backdrop, dialog]);
      gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' });
      gsap.fromTo(dialog,
        { opacity: 0, scale: 0.94, y: 12 },
        { opacity: 1, scale: 1, y: 0, duration: 0.34, ease: 'power3.out' }
      );
    }

    setTimeout(() => { if (closeBtn) closeBtn.focus(); }, 30);
  }

  function closeModal() {
    if (!resumeModalOpen) return;
    const finish = () => {
      modal.hidden = true;
      document.body.style.overflow = '';
      resumeModalOpen = false;
      if (lenis && !drawerOpen && !lightboxOpen) lenis.start();
      if (lastTrigger && lastTrigger.offsetParent !== null && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      } else {
        const fallback = document.getElementById('hamburger') || document.querySelector('[data-open-resume]');
        if (fallback && fallback.offsetParent !== null) fallback.focus();
      }
    };

    if (gsapReady && !reduceMotion) {
      gsap.killTweensOf([backdrop, dialog]);
      gsap.to(backdrop, { opacity: 0, duration: 0.2, ease: 'power2.in' });
      gsap.to(dialog, { opacity: 0, scale: 0.96, y: 8, duration: 0.22, ease: 'power2.in', onComplete: finish });
    } else {
      finish();
    }
  }

  document.querySelectorAll('[data-open-resume]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn));
  });
  modal.querySelectorAll('[data-close-resume]').forEach(el => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', e => {
    if (!resumeModalOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === 'Tab') {
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();

/* ============================================================
   SKILLS DATA & CONSTELLATION INTERACTIVE LOGIC
   ============================================================ */
const skillDetails = {
  'EC2': {
    desc: 'Amazon Elastic Compute Cloud. Provisions secure, resizable compute nodes. Extensively utilized in multi-AZ, auto-scaling deployment target groups behind Application Load Balancers.',
    meta: 'AWS MODULE // TYPE: COMPUTE // HEALTH: STEADY // PORT: 80/443'
  },
  'S3': {
    desc: 'Amazon Simple Storage Service. Object storage infrastructure configured for encrypted static assets. Injected with OAC security policies to keep object retrieval completely isolated from public access.',
    meta: 'AWS MODULE // TYPE: STORAGE // DURABILITY: 99.999999999%'
  },
  'RDS': {
    desc: 'Amazon Relational Database Service. Managed DB architectures running PostgreSQL and MySQL. Set up with private subnet groups, Multi-AZ replication pipelines, and runtime secret synchronization.',
    meta: 'AWS MODULE // TYPE: DATABASE // ENGINE: RELATIONAL // SLOTS: 20'
  },
  'CloudFront': {
    desc: 'Amazon CloudFront global CDN. Distributes edge-cached assets to global zones. Implements TLS termination, custom headers, and OAC validation to minimize server roundtrip overhead.',
    meta: 'AWS MODULE // TYPE: EDGE CACHE // LOCATIONS: GLOBAL // SPEED: HIGH'
  },
  'Lambda': {
    desc: 'AWS Lambda serverless compute. Executes backend scripts in response to event triggers without persistent operating system resources. Integrated with Secrets Manager for key rotation.',
    meta: 'AWS MODULE // TYPE: SERVERLESS // RUNTIME: PYTHON / NODE.JS'
  },
  'Route 53': {
    desc: 'Amazon Route 53 cloud DNS system. Resolves domain lookups, handles DNS routing, checks ALB node availability, and triggers failovers in highly available configuration maps.',
    meta: 'AWS MODULE // TYPE: ROUTING // RESOLUTION: <8ms // STATUS: OK'
  },
  'Docker': {
    desc: 'Containerization framework. Packages applications, dependencies, and environment parameters into isolated runtime containers. Ensures code parity from local setups to production ECS layers.',
    meta: 'DEVOPS MODULE // TYPE: CONTAINER // PLATFORM: LINUX // CACHE: ACTIVE'
  },
  'Terraform': {
    desc: 'HashiCorp Infrastructure as Code engine. Standardizes AWS environments using declarative templates. Manages state locks via Remote S3 backends for collaborative, versioned changes.',
    meta: 'DEVOPS MODULE // TYPE: PROVISIONER // ENGINE: IAC // DRIFT: 0%'
  },
  'Jenkins': {
    desc: 'CI/CD automation compiler. Listens to code hooks, triggers compilation workflows, launches Docker build scripts, validates test suites, and pushes built nodes into cloud environments.',
    meta: 'DEVOPS MODULE // TYPE: BUILD RUNNER // TRIGGER: GIT_WEBHOOK'
  },
  'GitHub Actions': {
    desc: 'Cloud runner workflows. Automates package builds, unit testing pipelines, style linting, and infrastructure triggers directly from commit updates.',
    meta: 'DEVOPS MODULE // TYPE: AUTOMATION // INTEGRATION: VCS_NATIVE'
  },
  'Git': {
    desc: 'Git version control standards. Structured deployment branch logic (main/staging/features), code reviews, hook triggers, and metadata tag management.',
    meta: 'DEVOPS MODULE // TYPE: VERSION_CONTROL // INTEGRATION: SOURCE'
  },
  'Linux': {
    desc: 'Linux operating systems administration. Custom shell automation scripts, user permissions management, SSH credential rotation, and system service monitoring.',
    meta: 'SYS MODULE // SHELL: BASH // CORE: LINUX KERNEL // ACCESS: ROOT'
  },
  'Nginx': {
    desc: 'Reverse proxy and web server. Configured as a front edge proxy routing traffic to Python Flask sockets, terminating SSL certificates, and throttling request rates.',
    meta: 'SYS MODULE // TYPE: PROXY // PORT: 80 / 443 // RATELIMIT: ON'
  },
  'Systemd': {
    desc: 'System init daemon. Configures and supervises application processes. Ensures backend services automatically restart on crashes and compile boot logs.',
    meta: 'SYS MODULE // TYPE: DAEMON MANAGER // SERVICE: FLASK_WSGI'
  },
  'ALB': {
    desc: 'Application Load Balancer. Distributes web traffic using round-robin routing strategies across subnets. Terminates SSL and monitors target node health flags.',
    meta: 'SYS MODULE // TYPE: TRAFFIC DISTRIBUTOR // HEALTH_CHECK: ON'
  },
  'Auto Scaling': {
    desc: 'AWS EC2 Auto Scaling groups. Monitors CPU parameters and scales EC2 target numbers on demand to optimize performance limits and cloud billings.',
    meta: 'SYS MODULE // TYPE: DYNAMIC SCALE // COOLDOWN: 300s // LEVEL: STABLE'
  },
  'VPC': {
    desc: 'AWS Virtual Private Cloud. Custom subnet masks, private database ranges, NAT Gateways, routing tables, and security groups enforcing absolute isolation.',
    meta: 'SYS MODULE // TYPE: ISOLATION NET // CIDR: 10.0.0.0/16'
  },
  'Python': {
    desc: 'Scripting and application development. Powering cloud automation scripts, system tools, and REST API frameworks. Highly optimized for AWS SDK (Boto3).',
    meta: 'CODE MODULE // LANGUAGE: PYTHON 3.x // COMPILER: CPYTHON'
  },
  'Flask': {
    desc: 'Python web micro-framework. Builds secure API backends, processes relational database records, and exposes system telemetry readouts.',
    meta: 'CODE MODULE // TYPE: FRAMEWORK // ENGINE: WSGI // ROUTING: ACTIVE'
  },
  'PHP': {
    desc: 'Server-side scripting engine. Configured for dynamic template rendering, backend query processing, and employee metadata updates.',
    meta: 'CODE MODULE // LANGUAGE: PHP 8.x // ACCESS: STRETCHED'
  },
  'JavaScript': {
    desc: 'Dynamic scripting compiler. Handles interface modifications, canvas simulations, GSAP timelines, and real-time page coordinate calculations.',
    meta: 'CODE MODULE // TYPE: JS CLIENT // PARSER: V8 // MODE: ES6+'
  },
  'SQL': {
    desc: 'Relational Database Queries. Structuring relational schemas, writing indexing logic, optimize nested queries, and managing ACID transaction constraints.',
    meta: 'CODE MODULE // TYPE: DATABASE QUERY // DIALECT: POSTGRES / MYSQL'
  },
  'MySQL': {
    desc: 'Open-source relational database. Structured storage tier housing relational tables, indexed for fast retrieval in web applications.',
    meta: 'DB MODULE // ENGINE: InnoDB // PORT: 3306 // LOCKS: NORMAL'
  },
  'HTML/CSS': {
    desc: 'Web page layout structure and graphic tokens. Semantic HTML5 tags, flex/grid systems, and fluid layout rules designed for various display sizes.',
    meta: 'DB MODULE // TYPE: RENDERING // MEDIA: RESPONSIVE // STANDARDS: W3C'
  },
  'Secrets Manager': {
    desc: 'AWS Secrets Manager. Securely stores, encrypts, and auto-rotates database passwords and SSH keys, injected dynamically at system launch.',
    meta: 'DB MODULE // TYPE: SECURE VAULT // ENCRYPTION: AES-256'
  }
};

function setupSkillsInteractive() {
  const svg = document.getElementById('constellation-svg');
  const container = document.querySelector('.constellation-canvas-container');
  const consoleDesc = document.getElementById('console-desc');
  const consoleMeta = document.getElementById('console-meta');
  
  if (!svg || !container) return;
  
  function drawLines() {
    svg.innerHTML = '';
    const rectParent = container.getBoundingClientRect();
    const clusters = document.querySelectorAll('.constellation-cluster');
    
    clusters.forEach(cluster => {
      const hub = cluster.querySelector('.hub-node');
      const nodes = cluster.querySelectorAll('.skill-node');
      if (!hub) return;
      
      const rHub = hub.getBoundingClientRect();
      const hx = rHub.left - rectParent.left + rHub.width / 2;
      const hy = rHub.top - rectParent.top + rHub.height / 2;
      
      nodes.forEach(node => {
        const rNode = node.getBoundingClientRect();
        const nx = rNode.left - rectParent.left + rNode.width / 2;
        const ny = rNode.top - rectParent.top + rNode.height / 2;
        
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', hx);
        line.setAttribute('y1', hy);
        line.setAttribute('x2', nx);
        line.setAttribute('y2', ny);
        line.setAttribute('class', 'constellation-line');
        line.setAttribute('data-from', hub.id);
        line.setAttribute('data-to', node.dataset.id);
        svg.appendChild(line);
      });
    });
    
    // Connect adjacent hubs
    const hubs = Array.from(document.querySelectorAll('.hub-node'));
    for (let i = 0; i < hubs.length - 1; i++) {
      const rA = hubs[i].getBoundingClientRect();
      const rB = hubs[i+1].getBoundingClientRect();
      const ax = rA.left - rectParent.left + rA.width / 2;
      const ay = rA.top - rectParent.top + rA.height / 2;
      const bx = rB.left - rectParent.left + rB.width / 2;
      const by = rB.top - rectParent.top + rB.height / 2;
      
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', ax);
      line.setAttribute('y1', ay);
      line.setAttribute('x2', bx);
      line.setAttribute('y2', by);
      line.setAttribute('class', 'constellation-line hub-link-line');
      svg.appendChild(line);
    }
  }
  
  drawLines();
  window.addEventListener('resize', drawLines);
  
  // Hover events
  document.querySelectorAll('.skill-node').forEach(node => {
    node.addEventListener('mouseenter', () => {
      const id = node.dataset.id;
      const grp = node.dataset.group;
      const related = node.dataset.related ? node.dataset.related.split(',') : [];
      
      node.classList.add('active');
      const hub = document.getElementById(`hub-${grp}`);
      if (hub) hub.classList.add('active');
      
      const l = svg.querySelector(`line[data-to="${id}"]`);
      if (l) l.classList.add('active');
      
      related.forEach(relId => {
        const rEl = document.querySelector(`.skill-node[data-id="${relId}"]`);
        if (rEl) rEl.classList.add('related-active');
        const rl = svg.querySelector(`line[data-to="${relId}"]`);
        if (rl) rl.classList.add('active');
      });
      
      // Update console
      const data = skillDetails[id];
      if (data) {
        consoleDesc.textContent = data.desc;
        consoleMeta.innerHTML = data.meta + `<br>INTEGRATION: CONNECTED`;
      }
    });
    
    node.addEventListener('mouseleave', () => {
      const id = node.dataset.id;
      const grp = node.dataset.group;
      const related = node.dataset.related ? node.dataset.related.split(',') : [];
      
      node.classList.remove('active');
      const hub = document.getElementById(`hub-${grp}`);
      if (hub) hub.classList.remove('active');
      
      const l = svg.querySelector(`line[data-to="${id}"]`);
      if (l) l.classList.remove('active');
      
      related.forEach(relId => {
        const rEl = document.querySelector(`.skill-node[data-id="${relId}"]`);
        if (rEl) rEl.classList.remove('related-active');
        const rl = svg.querySelector(`line[data-to="${relId}"]`);
        if (rl) rl.classList.remove('active');
      });
      
      // Reset console
      consoleDesc.textContent = 'System idle. Hover any technology node in the constellation diagram to display integration details, architectural dependencies, and virtual machine status readouts.';
      consoleMeta.innerHTML = `MODULE: NULL<br>STATUS: STABLE // IDLE<br>INTEGRATION: GLOBAL`;
    });
  });
}

/* ============================================================
   LIVING FLOW DATA GENERATORS
   ============================================================ */
const archStages = [
  { name: 'Users', sub: 'HTTPS request initiated', icon: 'users', log: 'GET /index.html HTTP/2 - Client IP: 198.51.100.42' },
  { name: 'CloudFront CDN', sub: 'Edge cache lookup', icon: 'globe', log: 'CloudFront: cache HIT // TTL: 3600 // Region: BLR50-P1' },
  { name: 'AWS WAF', sub: 'Malicious traffic filter', icon: 'shield-alert', log: 'WAF: security check PASSED // SQLi: negative // XSS: negative' },
  { name: 'Application Load Balancer', sub: 'Round-robin distribution', icon: 'scale', log: 'ALB: routing traffic to target group app-tg' },
  { name: 'EC2 Instances', sub: 'Elastic compute cluster', icon: 'server', log: 'EC2: request processed by container instance i-071a9bf // Latency: 4.2ms' },
  { name: 'RDS Instance', sub: 'Database queries', icon: 'database', log: 'RDS PostgreSQL: query EXEC // active connections normal // Latency: 1.1ms' },
  { name: 'S3 Private Storage', sub: 'Secure static storage', icon: 'archive', log: 'S3: static assets retrieved via Origin Access Control policy' },
  { name: 'Amazon CloudWatch', sub: 'Logs & system alarms', icon: 'activity', log: 'CloudWatch: stream updated // CPU: 12% // Status: operational' }
];

const pipelineStages = [
  { name: 'Developer Commit', sub: 'Git version control push', icon: 'user', log: 'Local: git commit -m "feat: optimize edge caching" && git push origin main' },
  { name: 'GitHub Webhook', sub: 'Webhook payload triggered', icon: 'github', brandIcon: 'github', log: 'GitHub: webhook processed // repo: aws-portfolio-proj // branch: main' },
  { name: 'GitHub Actions', sub: 'Pipeline runner initiated', icon: 'git-pull-request', log: 'Workflow: linter PASSED // unit tests PASSED // build machine online' },
  { name: 'Docker Build', sub: 'Microservices containerized', icon: 'box', log: 'Docker: compiling container image app:latest // layers cached: 85%' },
  { name: 'Amazon ECR', sub: 'Secure registry upload', icon: 'container', log: 'ECR: pushing container image to registry tag v1.2.0 // upload: completed' },
  { name: 'Terraform Plan', sub: 'Infrastructure delta scan', icon: 'layers', log: 'Terraform: plan generated // resources: 0 add, 1 modify, 0 destroy' },
  { name: 'Terraform Apply', sub: 'AWS target provisioning', icon: 'server', log: 'Terraform: apply completed // provisioning target resources in us-east-1' },
  { name: 'AWS Production Live', sub: 'Zero-downtime traffic shift', icon: 'rocket', log: 'AWS ALB: rolling update target groups swap // deploy SUCCESS // Live' }
];

function buildFlowHTML(containerId, stages) {
  const container = document.getElementById(containerId);
  if (!container) return;
  stages.forEach((s, i) => {
    const item = document.createElement('div');
    item.className = 'flow-item';
    item.innerHTML = `
      <div class="flow-icon-col">
        <div class="flow-icon-box">${s.brandIcon === 'github' ? `<span class="custom-brand-icon" aria-hidden="true" style="-webkit-mask-image: url('https://cdn.jsdelivr.net/npm/simple-icons@13.0.0/icons/github.svg'); mask-image: url('https://cdn.jsdelivr.net/npm/simple-icons@13.0.0/icons/github.svg'); width: 16px; height: 16px;"></span>` : `<i data-lucide="${s.icon}"></i>`}</div>
        ${i < stages.length - 1 ? '<div class="flow-connector"><div class="flow-connector-fill"></div><div class="flow-connector-packet"></div></div>' : ''}
      </div>
      <div class="flow-text">
        <div class="flow-name">${s.name}</div>
        <div class="flow-sub">${s.sub}</div>
      </div>
    `;
    container.appendChild(item);
  });
}
buildFlowHTML('arch-flow', archStages);
buildFlowHTML('pipeline-flow', pipelineStages);
try { lucide.createIcons(); } catch(e) {}

function wireFlowDiagnostics(containerId, logContainerId, stages) {
  const container = document.getElementById(containerId);
  const logBox = document.getElementById(logContainerId);
  if (!container || !logBox) return;
  const items = container.querySelectorAll('.flow-item');
  
  if (!gsapReady || !scrollTriggerReady || reduceMotion) {
    items.forEach(it => it.classList.add('active'));
    stages.forEach(s => {
      const l = document.createElement('div');
      l.className = 'log-line success';
      l.textContent = `[SUCCESS] ` + s.log;
      logBox.appendChild(l);
    });
    return;
  }
  
  // Set first item active on section approach
  ScrollTrigger.create({
    trigger: container,
    start: 'top 85%',
    once: true,
    onEnter: () => {
      items[0].classList.add('active');
      addLogLine(stages[0].log, true);
    }
  });
  
  function addLogLine(txt, isActive = false) {
    const l = document.createElement('div');
    l.className = `log-line ${isActive ? 'active' : 'success'}`;
    l.textContent = `[OK] ` + txt;
    // Clear previous active line highlight
    const oldAct = logBox.querySelector('.log-line.active');
    if (oldAct) {
      oldAct.classList.remove('active');
      oldAct.classList.add('success');
    }
    logBox.appendChild(l);
    logBox.scrollTop = logBox.scrollHeight;
  }
  
  container.querySelectorAll('.flow-connector').forEach((conn, i) => {
    const fill = conn.querySelector('.flow-connector-fill');
    const packet = conn.querySelector('.flow-connector-packet');
    
    gsap.timeline({
      scrollTrigger: {
        trigger: conn,
        start: 'top 80%',
        end: 'bottom 50%',
        scrub: 0.5
      }
    })
    .fromTo(fill, { height: '0%' }, { height: '100%', ease: 'none' }, 0)
    .fromTo(packet, { top: '0%', opacity: 1 }, {
      top: '100%', opacity: 1, ease: 'none',
      onUpdate: function() {
        if (this.progress() > 0.95 && !items[i+1].classList.contains('active')) {
          items[i+1].classList.add('active');
          addLogLine(stages[i+1].log, true);
        }
      }
    }, 0)
    .to(packet, { opacity: 0, duration: 0.05 }, 0.98);
  });
}

/* ============================================================
   JOURNEY & TIMELINE DATA GENERATOR
   ============================================================ */
const journeyEvents = [
  { tag: '2022 — Present · SYSTEM FOUNDATIONS', mark: '✓', title: 'Computer Science &amp; Systems Engineering', desc: 'Integrated M.Tech pathway covering database management, compilers, operating systems internals, data structures, TCP/IP configurations, and network algorithms.' },
  { tag: 'BACKEND SERVICES', mark: '✓', title: 'Dynamic Application Architectures', desc: 'Designed custom relational schemas in MySQL, built session management portals in PHP, and built Python Flask API layers.' },
  { tag: '2024 — Present · CLOUD OPERATIONS', mark: '↻', title: 'AWS Infrastructure Specialization', desc: 'Mapping private VPC subnets, configuring Route 53 domain tables, setting up security boundaries, and designing S3 CloudFront CDN endpoints.' },
  { tag: 'PLANNED MODULE', mark: '4', title: 'Containers & Infrastructure as Code', desc: 'Automating AWS infrastructure setups using Terraform configs, package services into Docker files, and executing builds via Jenkins engines.' }
];

(function(){
  const container = document.getElementById('tl-items');
  if (!container) return;
  // Render the existing milestones from final stage (top) to foundation (bottom)
  // so the visual journey deploys upward without changing any milestone content.
  journeyEvents.slice().reverse().forEach(e => {
    const item = document.createElement('div');
    item.className = 'tl-item';
    item.setAttribute('style', '--flow-color: var(--blue)');
    item.innerHTML = `
      <div class="tl-dot">${e.mark}</div>
      <div class="tl-badge">${e.tag}</div>
      <div class="tl-title font-display">${e.title}</div>
      <div class="tl-desc">${e.desc}</div>
    `;
    container.appendChild(item);
  });
})();

/* ============================================================
   CERTIFICATIONS DATA GENERATOR
   ============================================================ */
const brandIconUrls = {
  'python': 'https://cdn.jsdelivr.net/npm/simple-icons@13.0.0/icons/python.svg',
  'html5': 'https://cdn.jsdelivr.net/npm/simple-icons@13.0.0/icons/html5.svg',
  'mysql': 'https://cdn.jsdelivr.net/npm/simple-icons@13.0.0/icons/mysql.svg',
  'amazonwebservices': 'https://cdn.jsdelivr.net/npm/simple-icons@13.0.0/icons/amazonwebservices.svg',
  'docker': 'https://cdn.jsdelivr.net/npm/simple-icons@13.0.0/icons/docker.svg',
  'react': 'https://cdn.jsdelivr.net/npm/simple-icons@13.0.0/icons/react.svg',
  'php': 'https://cdn.jsdelivr.net/npm/simple-icons@13.0.0/icons/php.svg',
  'javascript': 'https://cdn.jsdelivr.net/npm/simple-icons@13.0.0/icons/javascript.svg'
};

const certs = [
  { title: 'Python Programming Fundamentals', issuer: 'NPTEL / Coursera', year: '2023', icon: 'python', status: 'done' },
  { title: 'Web Development Bootcamp', issuer: 'Udemy Academy', year: '2023', icon: 'html5', status: 'done' },
  { title: 'SQL &amp; Database Design', issuer: 'Coursera', year: '2023', icon: 'mysql', status: 'done' },
  { title: 'AWS Cloud Practitioner Essentials', issuer: 'AWS Training Services', year: '2024', icon: 'amazonwebservices', status: 'progress' },
  { title: 'Docker &amp; Containers Fundamentals', issuer: 'Docker Inc / Udemy', year: '2024', icon: 'docker', status: 'done' },
  { title: 'React JS — Complete Guide', issuer: 'Udemy', year: '2025', icon: 'react', status: 'progress' }
];

(function(){
  const container = document.getElementById('cert-grid');
  if (!container) return;
  certs.forEach(c => {
    const card = document.createElement('div');
    card.className = 'glass-panel cert-card rv-scale';
    const iconHtml = brandIconUrls[c.icon]
      ? `<span class="custom-brand-icon" style="-webkit-mask-image: url('${brandIconUrls[c.icon]}'); mask-image: url('${brandIconUrls[c.icon]}'); width: 16px; height: 16px;"></span>`
      : `<i data-lucide="${c.icon}"></i>`;
    card.innerHTML = `
      <div class="cert-head">
        <div class="cert-icon">${iconHtml}</div>
        <span class="cert-year">${c.year}</span>
      </div>
      <div class="cert-body">
        <div class="cert-title">${c.title}</div>
        <div class="cert-issuer">${c.issuer}</div>
      </div>
      <span class="cert-status ${c.status}">${c.status === 'done' ? 'Completed' : 'In Progress'}</span>
    `;
    container.appendChild(card);
  });
})();

/* ============================================================
   GITHUB REPOSITORIES DATA GENERATOR
   ============================================================ */
const repos = [
  { name: 'aws-employee-management-portal', desc: 'Secure, load-balanced employee template distributed on EC2 nodes behind an AWS ALB target group.', lang: 'PHP', color: 'var(--violet)', icon: 'php' },
  { name: 'aws-portfolio-proj', desc: 'Global cloud delivery definition using static S3 hosting served securely via CloudFront CDN OAC locks.', lang: 'HTML', color: 'var(--blue)', icon: 'amazonwebservices' },
  { name: 'Product-Comparison', desc: 'Elastic Beanstalk microservice executing a Flask app connected to secure, Multi-AZ Amazon RDS instance.', lang: 'Python', color: 'var(--cyan)', icon: 'python' },
  { name: 'Portfolio-WebTech-Stack-', desc: 'Standard client sandbox files containing vanilla layouts, CSS positioning rules, and DOM adjustments.', lang: 'JavaScript', color: 'var(--orange)', icon: 'javascript' }
];

(function(){
  const container = document.getElementById('repo-grid');
  if (!container) return;
  repos.forEach(r => {
    const card = document.createElement('a');
    card.href = `https://github.com/Kalyanaramansri/${r.name}`;
    card.target = '_blank';
    card.rel = 'noopener';
    card.className = 'glass-panel repo-card rv-scale';
    const iconHtml = brandIconUrls[r.icon]
      ? `<span class="custom-brand-icon" style="-webkit-mask-image: url('${brandIconUrls[r.icon]}'); mask-image: url('${brandIconUrls[r.icon]}'); width: 15px; height: 15px;"></span>`
      : `<i data-lucide="folder-git-2"></i>`;
    card.innerHTML = `
      <div class="repo-head">
        <div class="repo-icon-box">${iconHtml}</div>
        <i data-lucide="external-link" style="width: 14px; height: 14px; color: var(--muted2)"></i>
      </div>
      <div class="repo-name font-mono">${r.name}</div>
      <div class="repo-desc">${r.desc}</div>
      <div class="repo-foot">
        <span class="repo-lang"><span class="repo-lang-dot" style="background: ${r.color}"></span>${r.lang}</span>
        <span style="display:flex;align-items:center;gap:4px"><i data-lucide="github" style="width:12px;height:12px"></i>Inspect</span>
      </div>
    `;
    container.appendChild(card);
  });
})();

/* ============================================================
   SCROLL TRIGGERS & REVEAL SYSTEM
   ============================================================ */
function initScrollAnimations() {
  if (!gsapReady || !scrollTriggerReady) { revealEverything(); return; }
  if (reduceMotion) {
    revealEverything();
    document.querySelectorAll('.proj-card').forEach(card => card.classList.add('active'));
    wireFlowDiagnostics('arch-flow', 'arch-logs', archStages);
    wireFlowDiagnostics('pipeline-flow', 'pipeline-logs', pipelineStages);
    const tlItems = document.getElementById('tl-items');
    const tlFill = document.getElementById('tl-fill');
    const tlPacket = document.getElementById('tl-packet');
    if (tlItems && tlFill && tlPacket) {
      gsap.set(tlFill, { scaleY: 1, transformOrigin: 'bottom center' });
      gsap.set(tlPacket, { autoAlpha: 0 });
      tlItems.querySelectorAll('.tl-item').forEach(item => item.classList.add('active'));
    }
    return;
  }
  
  // Set starting state for animations
  document.querySelectorAll('.rv').forEach(el => el.classList.add('js-anim'));
  document.querySelectorAll('.rv-scale').forEach(el => el.classList.add('js-anim'));
  document.querySelectorAll('.rv-blur').forEach(el => el.classList.add('js-anim'));
  
  // Trigger single animations
  gsap.utils.toArray('.rv').forEach(el => {
    gsap.to(el, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  
  gsap.utils.toArray('.rv-scale').forEach(el => {
    gsap.to(el, { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  
  gsap.utils.toArray('.rv-blur').forEach(el => {
    gsap.to(el, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  
  // Hero section staggered reveal
  try {
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTl.to('#hero .hero-badge', { opacity: 1, y: 0, duration: 0.6 })
          .to('#hero .hero-h1', { opacity: 1, y: 0, duration: 0.8 }, '-=0.4')
          .to('#hero .hero-p', { opacity: 1, y: 0, duration: 0.7 }, '-=0.5')
          .to('#hero .hero-ctas', { opacity: 1, y: 0, duration: 0.6 }, '-=0.45')
          .to('#hero .hero-stats', { opacity: 1, y: 0, duration: 0.6, onComplete: triggerStatsCounter }, '-=0.4');
  } catch(e) {
    revealEverything();
    triggerStatsCounter();
  }
  
  // Constellation SVG Lines drawing scroll trigger
  try {
    gsap.fromTo('.constellation-line', {
      strokeDasharray: 300,
      strokeDashoffset: 300
    }, {
      strokeDashoffset: 0,
      duration: 1.6,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.skills-constellation-wrap',
        start: 'top 80%'
      }
    });
  } catch(e) {}
  
  // Projects active states triggering SVG path drawings and keyframe packets
  document.querySelectorAll('.proj-card').forEach(card => {
    ScrollTrigger.create({
      trigger: card,
      start: 'top 75%',
      onEnter: () => card.classList.add('active')
    });
  });
  
  // Flow diagram scripts execution
  wireFlowDiagnostics('arch-flow', 'arch-logs', archStages);
  wireFlowDiagnostics('pipeline-flow', 'pipeline-logs', pipelineStages);
  
  // Journey scroll path trigger
  try {
    const tlItems = document.getElementById('tl-items');
    const tlFill = document.getElementById('tl-fill');
    const tlPacket = document.getElementById('tl-packet');
    if (tlItems && tlFill && tlPacket) {
      const items = Array.from(tlItems.querySelectorAll('.tl-item'));

      if (reduceMotion) {
        gsap.set(tlFill, { scaleY: 1, transformOrigin: 'bottom center' });
        gsap.set(tlPacket, { autoAlpha: 0 });
        gsap.set(items, { autoAlpha: 1, y: 0, scale: 1 });
        items.forEach(item => item.classList.add('active'));
      } else {
        const state = { activated: -1, target: -1, playing: false };
        const line = tlFill.parentElement;

        gsap.set(tlFill, { scaleY: 0, transformOrigin: 'bottom center' });
        gsap.set(tlPacket, { autoAlpha: 0, xPercent: -50, yPercent: 50, y: 0 });
        gsap.set(items, { autoAlpha: 0.48, y: 18, scale: 0.985 });

        function getStagePosition(stage) {
          const item = items[items.length - 1 - stage];
          const dot = item.querySelector('.tl-dot');
          const lineRect = line.getBoundingClientRect();
          const dotRect = dot.getBoundingClientRect();
          const dotCenter = dotRect.top + (dotRect.height / 2);
          const fromBottom = Math.max(0, Math.min(1, (lineRect.bottom - dotCenter) / lineRect.height));
          return { item, dot, fromBottom, packetY: -fromBottom * lineRect.height };
        }

        function alignActivatedJourney() {
          if (state.activated < 0) return;
          const position = getStagePosition(state.activated);
          gsap.set(tlFill, { scaleY: position.fromBottom });
          gsap.set(tlPacket, { y: position.packetY });
        }

        function activateNextStage() {
          const next = state.activated + 1;
          if (next > state.target || next >= items.length) {
            state.playing = false;
            return;
          }

          const position = getStagePosition(next);
          state.activated = next;
          position.item.classList.add('active');

          gsap.timeline({ defaults: { ease: 'power2.out' }, onComplete: activateNextStage })
            .to(tlPacket, { autoAlpha: 1, y: position.packetY, duration: 0.42, ease: 'power2.inOut' })
            .to(tlFill, { scaleY: position.fromBottom, duration: 0.42, ease: 'power2.inOut' }, '<')
            .to(position.item, { autoAlpha: 1, y: 0, scale: 1, duration: 0.28 }, '<+0.14')
            .to(position.dot, { scale: 1.1, duration: 0.14, yoyo: true, repeat: 1, ease: 'power1.out' }, '<');
        }

        function advanceJourneyTo(stage) {
          state.target = Math.max(state.target, Math.min(items.length - 1, stage));
          if (!state.playing) {
            state.playing = true;
            activateNextStage();
          }
        }

        ScrollTrigger.create({
          trigger: tlItems,
          start: 'top 75%',
          end: 'bottom 50%',
          invalidateOnRefresh: true,
          onEnter: () => advanceJourneyTo(0),
          onEnterBack: () => advanceJourneyTo(0),
          onUpdate: self => {
            if (self.direction > 0) advanceJourneyTo(Math.floor(self.progress * items.length));
          }
        });

        ScrollTrigger.addEventListener('refresh', alignActivatedJourney);
      }

      ScrollTrigger.refresh();
    }
  } catch(e) { console.warn('Journey animation trigger error:', e); }

  // Magnetic button effects
  if (!reduceMotion) try {
    document.querySelectorAll('.magnetic').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width/2) * 0.2;
        const y = (e.clientY - r.top - r.height/2) * 0.25;
        gsap.to(btn, { x, y, duration: 0.35, ease: 'power2.out' });
      });
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1.1, 0.4)' });
      });
    });
  } catch(e) {}

  ScrollTrigger.refresh();
}

function triggerStatsCounter() {
  document.querySelectorAll('.hero-stat-num').forEach(el => {
    const target = +el.dataset.count;
    if (gsapReady) {
      try {
        const o = { val: 0 };
        gsap.to(o, { val: target, duration: 1.8, ease: 'power2.out',
          onUpdate: () => { el.textContent = Math.ceil(o.val) + '+'; }
        });
        return;
      } catch(e) {}
    }
    el.textContent = target + '+';
  });
}

// Bind constellation interactions on ready
setupSkillsInteractive();

/* ============================================================
   PROJECT ARCHITECTURE DIAGRAMS, TABS & LIGHTBOX
   ============================================================ */
(function(){
  const tabs = document.querySelectorAll('[data-arch-tab]');
  const refView = document.getElementById('arch-view-reference');
  const projView = document.getElementById('arch-view-project');
  const splitLayout = document.querySelector('#architecture .flow-split-layout');
  const stage = document.getElementById('arch-svg-stage');
  const tooltip = document.getElementById('arch-node-tooltip');
  const projTitle = document.getElementById('arch-proj-title');
  const projSub = document.getElementById('arch-proj-sub');
  const exportImg = document.getElementById('arch-export-img');
  const exportPath = document.getElementById('arch-export-path');
  const consoleTitle = document.getElementById('arch-console-title');
  const consolePrompt = document.getElementById('arch-console-prompt');
  const consoleTarget = document.getElementById('arch-console-target');
  const consoleHealth = document.getElementById('arch-console-health');
  const archLogs = document.getElementById('arch-logs');

  if (!tabs.length || !refView || !projView || !stage) return;

  const pulse = (path, color, dur, delay = '0s') => reduceMotion ? '' :
    `<circle r="3.6" fill="${color}"><animateMotion dur="${dur}" begin="${delay}" repeatCount="indefinite" path="${path}" /></circle>`;

  const archProjects = {
    jenkins: {
      title: 'Jenkins GitHub Webhook CI/CD',
      sub: 'Git push triggers automated Jenkins builds inside a Terraform-provisioned AWS VPC & EC2.',
      asset: 'assets/architecture/jenkins-github-webhook-cicd.svg',
      consoleTitle: '// JENKINS_WEBHOOK_LOG',
      prompt: '> tail -f /var/log/jenkins/jenkins.log',
      target: 'JENKINS EC2 // WEBHOOK_TRIGGER',
      health: 'HEALTHY // BUILD_READY',
      logs: [
        'GitHub: push event received on branch main (commit a4f9c21)',
        'Webhook: POST /github-webhook/ -> HTTP 200 OK',
        'Terraform: verified VPC, multi-AZ subnets & EC2 state (0 drift)',
        'Jenkins: pipeline job #42 queued on EC2 runner',
        'Build: executing automated pipeline stages...',
        'Status: Build #42 PASSED // reported back to GitHub'
      ],
      svg: () => `
        <svg class="arch-inline-svg" viewBox="0 0 760 360" role="img" aria-label="Jenkins GitHub Webhook CI/CD interactive diagram">
          <rect x="330" y="34" width="404" height="236" rx="12" fill="rgba(255,153,0,0.03)" stroke="rgba(255,153,0,0.38)" stroke-dasharray="5 4"/>
          <text x="348" y="54" font-family="JetBrains Mono, monospace" font-size="9" fill="#FF9900" letter-spacing="0.08em">AWS VPC // MULTI-AZ SUBNETS (TERRAFORM)</text>

          <path class="arch-draw-line" d="M 122 126 L 178 126" stroke="#06B6D4" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 294 126 L 350 126" stroke="#06B6D4" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 466 126 L 522 126" stroke="#8B5CF6" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 606 156 L 606 196" stroke="#8B5CF6" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 522 224 L 466 224" stroke="#10B981" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 190 302 H 390 V 272" stroke="#FF9900" stroke-width="1.6" stroke-dasharray="5 4" fill="none"/>

          ${pulse('M 122 126 L 178 126 L 294 126 L 350 126 L 466 126 L 522 126 L 606 126 L 606 224 L 408 224', '#06B6D4', '5.5s')}
          ${pulse('M 190 302 L 390 302 L 390 272', '#FF9900', '3.5s', '1s')}

          <g class="arch-node-group" tabindex="0" data-tip-title="Developer" data-tip-desc="Commits code changes and pushes directly to the GitHub repository branch.">
            <rect x="20" y="96" width="102" height="60" rx="8" fill="#07111F" stroke="#06B6D4" stroke-width="1.8"/>
            <text x="71" y="123" font-family="Space Grotesk, sans-serif" font-size="11" font-weight="600" fill="#F3F4F6" text-anchor="middle">Developer</text>
            <text x="71" y="139" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#9CA3AF" text-anchor="middle">Git Push</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="GitHub Repository" data-tip-desc="Hosts source code and emits webhook HTTP payloads whenever commits are pushed.">
            <rect x="178" y="96" width="116" height="60" rx="8" fill="#07111F" stroke="#3B82F6" stroke-width="1.8"/>
            <text x="236" y="123" font-family="Space Grotesk, sans-serif" font-size="11" font-weight="600" fill="#F3F4F6" text-anchor="middle">GitHub Repo</text>
            <text x="236" y="139" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#9CA3AF" text-anchor="middle">Commit Event</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="GitHub Webhook" data-tip-desc="Instant HTTP POST callback notifying Jenkins to trigger the CI/CD job without polling.">
            <rect x="350" y="96" width="116" height="60" rx="8" fill="#07111F" stroke="#06B6D4" stroke-width="1.8"/>
            <text x="408" y="123" font-family="Space Grotesk, sans-serif" font-size="11" font-weight="600" fill="#F3F4F6" text-anchor="middle">Webhook</text>
            <text x="408" y="139" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#9CA3AF" text-anchor="middle">HTTP POST</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="Jenkins Server (EC2)" data-tip-desc="Self-hosted Jenkins automation server running on Terraform-provisioned AWS EC2.">
            <rect x="522" y="96" width="168" height="60" rx="8" fill="#07111F" stroke="#8B5CF6" stroke-width="1.8"/>
            <text x="606" y="123" font-family="Space Grotesk, sans-serif" font-size="11" font-weight="600" fill="#F3F4F6" text-anchor="middle">Jenkins Server</text>
            <text x="606" y="139" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#9CA3AF" text-anchor="middle">EC2 Instance :8080</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="Pipeline Execution" data-tip-desc="Runs automated pipeline stages triggered by the incoming webhook event.">
            <rect x="522" y="196" width="168" height="56" rx="8" fill="#07111F" stroke="#8B5CF6" stroke-width="1.8"/>
            <text x="606" y="221" font-family="Space Grotesk, sans-serif" font-size="11" font-weight="600" fill="#F3F4F6" text-anchor="middle">Pipeline Build</text>
            <text x="606" y="237" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#9CA3AF" text-anchor="middle">Automated Trigger</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="Build Status" data-tip-desc="Publishes pass/fail feedback for every commit so teams catch regressions early.">
            <rect x="350" y="196" width="116" height="56" rx="8" fill="rgba(16,185,129,0.08)" stroke="#10B981" stroke-width="1.8"/>
            <text x="408" y="221" font-family="Space Grotesk, sans-serif" font-size="11" font-weight="600" fill="#10B981" text-anchor="middle">Build Status</text>
            <text x="408" y="237" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#9CA3AF" text-anchor="middle">Pass / Fail</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="Terraform IaC" data-tip-desc="Provisions the underlying AWS VPC, multi-AZ subnets, and EC2 compute via code.">
            <rect x="20" y="276" width="170" height="52" rx="8" fill="#07111F" stroke="#FF9900" stroke-width="1.8"/>
            <text x="105" y="299" font-family="Space Grotesk, sans-serif" font-size="11" font-weight="600" fill="#F3F4F6" text-anchor="middle">Terraform IaC</text>
            <text x="105" y="315" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#9CA3AF" text-anchor="middle">VPC • Subnets • EC2</text>
          </g>
        </svg>
      `
    },
    ecs: {
      title: 'AWS ECS Fargate Production CI/CD',
      sub: 'Keyless OIDC pipeline building Docker images to ECR and rolling out Flask containers on ECS Fargate.',
      asset: 'assets/architecture/aws-ecs-production-cicd.svg',
      consoleTitle: '// ECS_FARGATE_DEPLOY',
      prompt: '> tail -f /aws/ecs/flask-service/stream',
      target: 'ECS FARGATE // ALB + PRIVATE VPC',
      health: 'ACTIVE // /health 200 OK',
      logs: [
        'GitHub Actions: workflow triggered on push to main',
        'Docker: build & checks completed // image sha256:9b3e...',
        'OIDC: exchanging short-lived token for AWS IAM Role',
        'ECR: pushed image to repository flask-prod:v2.4.1',
        'ECS Fargate: rolling update started across multi-AZ private subnets',
        'ALB: target health check GET /health -> 200 OK',
        'CloudWatch: logs streaming normally // autoscaling ready'
      ],
      svg: () => `
        <svg class="arch-inline-svg" viewBox="0 0 760 400" role="img" aria-label="AWS ECS Fargate Production CI/CD interactive diagram">
          <rect x="16" y="18" width="728" height="104" rx="10" fill="rgba(139,92,246,0.03)" stroke="rgba(139,92,246,0.35)" stroke-dasharray="5 4"/>
          <text x="32" y="36" font-family="JetBrains Mono, monospace" font-size="9" fill="#8B5CF6" letter-spacing="0.08em">CI/CD WORKFLOW // GITHUB ACTIONS + OIDC</text>

          <rect x="16" y="150" width="728" height="226" rx="12" fill="rgba(255,153,0,0.03)" stroke="rgba(255,153,0,0.38)" stroke-dasharray="5 4"/>
          <text x="32" y="170" font-family="JetBrains Mono, monospace" font-size="9" fill="#FF9900" letter-spacing="0.08em">AWS VPC (MULTI-AZ) // PUBLIC &amp; PRIVATE SUBNETS // SECURITY GROUPS</text>

          <path class="arch-draw-line" d="M 134 80 L 166 80" stroke="#06B6D4" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 282 80 L 314 80" stroke="#8B5CF6" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 432 80 L 464 80" stroke="#FF9900" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 580 80 L 612 80" stroke="#FF9900" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 670 108 V 136 H 316 V 206" stroke="#FF9900" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 176 238 L 238 238" stroke="#06B6D4" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 394 238 L 434 238" stroke="#10B981" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 572 238 L 610 238" stroke="#8B5CF6" stroke-width="1.8" stroke-dasharray="4 3" fill="none"/>

          ${pulse('M 76 80 L 670 80 L 670 136 L 316 136 L 316 238', '#FF9900', '5.5s')}
          ${pulse('M 110 238 L 500 238 L 670 238', '#10B981', '4.2s', '1.4s')}

          <g class="arch-node-group" tabindex="0" data-tip-title="Developer / GitHub Push" data-tip-desc="Code push triggers the automated GitHub Actions deployment workflow.">
            <rect x="30" y="52" width="104" height="56" rx="8" fill="#07111F" stroke="#06B6D4" stroke-width="1.8"/>
            <text x="82" y="77" font-family="Space Grotesk, sans-serif" font-size="10.5" font-weight="600" fill="#F3F4F6" text-anchor="middle">Developer</text>
            <text x="82" y="93" font-family="JetBrains Mono, monospace" font-size="8" fill="#9CA3AF" text-anchor="middle">GitHub Push</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="GitHub Actions" data-tip-desc="Runs validation checks, linting, and orchestrates the container build pipeline.">
            <rect x="166" y="52" width="116" height="56" rx="8" fill="#07111F" stroke="#8B5CF6" stroke-width="1.8"/>
            <text x="224" y="77" font-family="Space Grotesk, sans-serif" font-size="10.5" font-weight="600" fill="#F3F4F6" text-anchor="middle">GH Actions</text>
            <text x="224" y="93" font-family="JetBrains Mono, monospace" font-size="8" fill="#9CA3AF" text-anchor="middle">Build &amp; Checks</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="Docker Build" data-tip-desc="Packages the Python Flask application and dependencies into an immutable image.">
            <rect x="314" y="52" width="118" height="56" rx="8" fill="#07111F" stroke="#8B5CF6" stroke-width="1.8"/>
            <text x="373" y="77" font-family="Space Grotesk, sans-serif" font-size="10.5" font-weight="600" fill="#F3F4F6" text-anchor="middle">Docker Build</text>
            <text x="373" y="93" font-family="JetBrains Mono, monospace" font-size="8" fill="#9CA3AF" text-anchor="middle">Container Image</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="AWS OIDC + IAM Role" data-tip-desc="Keyless federation exchanges a short-lived GitHub OIDC token for scoped IAM credentials.">
            <rect x="464" y="52" width="116" height="56" rx="8" fill="#07111F" stroke="#FF9900" stroke-width="1.8"/>
            <text x="522" y="77" font-family="Space Grotesk, sans-serif" font-size="10.5" font-weight="600" fill="#F3F4F6" text-anchor="middle">OIDC / IAM</text>
            <text x="522" y="93" font-family="JetBrains Mono, monospace" font-size="8" fill="#9CA3AF" text-anchor="middle">Keyless Auth</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="Amazon ECR" data-tip-desc="Private managed container registry storing versioned images ready for ECS Fargate.">
            <rect x="612" y="52" width="116" height="56" rx="8" fill="#07111F" stroke="#FF9900" stroke-width="1.8"/>
            <text x="670" y="77" font-family="Space Grotesk, sans-serif" font-size="10.5" font-weight="600" fill="#F3F4F6" text-anchor="middle">Amazon ECR</text>
            <text x="670" y="93" font-family="JetBrains Mono, monospace" font-size="8" fill="#9CA3AF" text-anchor="middle">Image Registry</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="Application Load Balancer" data-tip-desc="Public-subnet ingress distributing traffic across healthy ECS Fargate tasks.">
            <rect x="36" y="206" width="140" height="64" rx="8" fill="#07111F" stroke="#3B82F6" stroke-width="1.8"/>
            <text x="106" y="234" font-family="Space Grotesk, sans-serif" font-size="10.5" font-weight="600" fill="#F3F4F6" text-anchor="middle">ALB (Public)</text>
            <text x="106" y="250" font-family="JetBrains Mono, monospace" font-size="8" fill="#9CA3AF" text-anchor="middle">Load Balancer</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="ECS Fargate Service" data-tip-desc="Serverless container cluster & service running in private subnets with autoscaling.">
            <rect x="238" y="206" width="156" height="64" rx="8" fill="#07111F" stroke="#FF9900" stroke-width="1.8"/>
            <text x="316" y="234" font-family="Space Grotesk, sans-serif" font-size="10.5" font-weight="600" fill="#F3F4F6" text-anchor="middle">ECS Fargate</text>
            <text x="316" y="250" font-family="JetBrains Mono, monospace" font-size="8" fill="#9CA3AF" text-anchor="middle">Private + Autoscaling</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="Flask App (/health)" data-tip-desc="Containerized Python Flask microservice exposing a /health probe for zero-downtime swaps.">
            <rect x="434" y="206" width="138" height="64" rx="8" fill="rgba(16,185,129,0.08)" stroke="#10B981" stroke-width="1.8"/>
            <text x="503" y="234" font-family="Space Grotesk, sans-serif" font-size="10.5" font-weight="600" fill="#10B981" text-anchor="middle">Flask App</text>
            <text x="503" y="250" font-family="JetBrains Mono, monospace" font-size="8" fill="#9CA3AF" text-anchor="middle">GET /health</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="CloudWatch Logs" data-tip-desc="Centralized container logs, metrics, and alarms monitoring task health and latency.">
            <rect x="610" y="206" width="118" height="64" rx="8" fill="#07111F" stroke="#8B5CF6" stroke-width="1.8"/>
            <text x="669" y="234" font-family="Space Grotesk, sans-serif" font-size="10.5" font-weight="600" fill="#F3F4F6" text-anchor="middle">CloudWatch</text>
            <text x="669" y="250" font-family="JetBrains Mono, monospace" font-size="8" fill="#9CA3AF" text-anchor="middle">Logs &amp; Alarms</text>
          </g>

          <rect x="36" y="302" width="160" height="44" rx="7" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.1)"/>
          <text x="116" y="328" font-family="JetBrains Mono, monospace" font-size="8.8" fill="#9CA3AF" text-anchor="middle">Terraform IaC</text>

          <rect x="214" y="302" width="164" height="44" rx="7" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.1)"/>
          <text x="296" y="328" font-family="JetBrains Mono, monospace" font-size="8.8" fill="#9CA3AF" text-anchor="middle">Public &amp; Private Subnets</text>

          <rect x="396" y="302" width="164" height="44" rx="7" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.1)"/>
          <text x="478" y="328" font-family="JetBrains Mono, monospace" font-size="8.8" fill="#9CA3AF" text-anchor="middle">Security Groups</text>

          <rect x="578" y="302" width="150" height="44" rx="7" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.1)"/>
          <text x="653" y="328" font-family="JetBrains Mono, monospace" font-size="8.8" fill="#9CA3AF" text-anchor="middle">Multi-AZ VPC</text>
        </svg>
      `
    },
    terraform: {
      title: 'AWS Infrastructure Provisioning — Terraform',
      sub: 'Declarative HCL configuration managing the full EC2 lifecycle from init to apply, verify, and destroy.',
      asset: 'assets/architecture/terraform-tier1-aws-project.svg',
      consoleTitle: '// TERRAFORM_CLI_STREAM',
      prompt: '> terraform apply -auto-approve',
      target: 'AWS PROVIDER // EC2 INSTANCE',
      health: 'STATE SYNCED // 0 DRIFT',
      logs: [
        'terraform init: initialized AWS provider plugin',
        'terraform validate: Success! The configuration is valid.',
        'terraform plan: Plan: 1 to add, 0 to change, 0 to destroy.',
        'aws_instance.app: Creating EC2 instance...',
        'aws_instance.app: Creation complete after 32s',
        'Verify: EC2 instance running & reachable',
        'Lifecycle ready: terraform destroy cleans up all resources'
      ],
      svg: () => `
        <svg class="arch-inline-svg" viewBox="0 0 760 320" role="img" aria-label="Terraform AWS EC2 provisioning interactive diagram">
          <rect x="462" y="42" width="276" height="122" rx="10" fill="rgba(255,153,0,0.03)" stroke="rgba(255,153,0,0.38)" stroke-dasharray="5 4"/>
          <text x="478" y="60" font-family="JetBrains Mono, monospace" font-size="9" fill="#FF9900" letter-spacing="0.08em">AWS INFRASTRUCTURE</text>

          <path class="arch-draw-line" d="M 140 112 L 176 112" stroke="#06B6D4" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 294 112 L 328 112" stroke="#8B5CF6" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 442 112 L 478 112" stroke="#3B82F6" stroke-width="2" fill="none"/>
          <path class="arch-draw-line" d="M 590 112 L 616 112" stroke="#FF9900" stroke-width="2" fill="none"/>

          ${pulse('M 80 112 L 670 112', '#8B5CF6', '4.2s')}

          <g class="arch-node-group" tabindex="0" data-tip-title="Developer" data-tip-desc="Authors declarative HCL files defining the desired AWS EC2 infrastructure state.">
            <rect x="22" y="82" width="118" height="60" rx="8" fill="#07111F" stroke="#06B6D4" stroke-width="1.8"/>
            <text x="81" y="109" font-family="Space Grotesk, sans-serif" font-size="11" font-weight="600" fill="#F3F4F6" text-anchor="middle">Developer</text>
            <text x="81" y="125" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#9CA3AF" text-anchor="middle">HCL Config</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="Terraform CLI" data-tip-desc="Orchestrates init, validate, plan, apply, and destroy operations against state.">
            <rect x="176" y="82" width="118" height="60" rx="8" fill="#07111F" stroke="#8B5CF6" stroke-width="1.8"/>
            <text x="235" y="109" font-family="Space Grotesk, sans-serif" font-size="11" font-weight="600" fill="#F3F4F6" text-anchor="middle">Terraform CLI</text>
            <text x="235" y="125" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#9CA3AF" text-anchor="middle">IaC Engine</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="AWS Provider" data-tip-desc="Translates HCL declarations into authenticated AWS EC2 API calls.">
            <rect x="328" y="82" width="114" height="60" rx="8" fill="#07111F" stroke="#3B82F6" stroke-width="1.8"/>
            <text x="385" y="109" font-family="Space Grotesk, sans-serif" font-size="11" font-weight="600" fill="#F3F4F6" text-anchor="middle">AWS Provider</text>
            <text x="385" y="125" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#9CA3AF" text-anchor="middle">API Plugin</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="AWS Infrastructure" data-tip-desc="Target AWS region hosting the provisioned compute resources and state metadata.">
            <rect x="478" y="84" width="112" height="58" rx="8" fill="#07111F" stroke="#FF9900" stroke-width="1.8"/>
            <text x="534" y="110" font-family="Space Grotesk, sans-serif" font-size="10.5" font-weight="600" fill="#F3F4F6" text-anchor="middle">AWS Cloud</text>
            <text x="534" y="126" font-family="JetBrains Mono, monospace" font-size="8" fill="#9CA3AF" text-anchor="middle">Target Region</text>
          </g>

          <g class="arch-node-group" tabindex="0" data-tip-title="EC2 Instance" data-tip-desc="Compute instance created, verified, and cleanly torn down via Terraform.">
            <rect x="616" y="84" width="106" height="58" rx="8" fill="rgba(16,185,129,0.08)" stroke="#10B981" stroke-width="1.8"/>
            <text x="669" y="110" font-family="Space Grotesk, sans-serif" font-size="10.5" font-weight="600" fill="#10B981" text-anchor="middle">EC2 Node</text>
            <text x="669" y="126" font-family="JetBrains Mono, monospace" font-size="8" fill="#9CA3AF" text-anchor="middle">Managed VM</text>
          </g>

          <rect x="22" y="198" width="716" height="92" rx="10" fill="rgba(255,255,255,0.015)" stroke="rgba(255,255,255,0.08)"/>
          <text x="40" y="220" font-family="JetBrains Mono, monospace" font-size="9" fill="#06B6D4" letter-spacing="0.08em">TERRAFORM WORKFLOW LIFECYCLE</text>

          ${[
            { x: 40, label: 'init', c: '#8B5CF6' },
            { x: 156, label: 'validate', c: '#8B5CF6' },
            { x: 272, label: 'plan', c: '#3B82F6' },
            { x: 388, label: 'apply', c: '#10B981' },
            { x: 504, label: 'verify', c: '#06B6D4' },
            { x: 620, label: 'destroy', c: '#FF9900' }
          ].map((s, i) => `
            <rect x="${s.x}" y="236" width="98" height="36" rx="7" fill="rgba(7,17,31,0.9)" stroke="${s.c}" stroke-width="1.4"/>
            <text x="${s.x + 49}" y="258" font-family="JetBrains Mono, monospace" font-size="10" fill="#F3F4F6" text-anchor="middle">${s.label}</text>
            ${i < 5 ? `<path class="arch-draw-line" d="M ${s.x + 98} 254 L ${s.x + 116} 254" stroke="#06B6D4" stroke-width="1.5" fill="none"/>` : ''}
          `).join('')}
        </svg>
      `
    }
  };

  let activeKey = 'reference';
  let logTimer = null;

  function clearLogTimer() {
    if (logTimer) {
      clearInterval(logTimer);
      logTimer = null;
    }
  }

  function streamLogs(lines) {
    clearLogTimer();
    if (!archLogs) return;
    archLogs.innerHTML = '';
    if (reduceMotion) {
      lines.forEach(txt => {
        const div = document.createElement('div');
        div.className = 'log-line success';
        div.textContent = `[OK] ${txt}`;
        archLogs.appendChild(div);
      });
      return;
    }
    let idx = 0;
    function pushNext() {
      if (idx >= lines.length) {
        clearLogTimer();
        return;
      }
      const prev = archLogs.querySelector('.log-line.active');
      if (prev) {
        prev.classList.remove('active');
        prev.classList.add('success');
      }
      const div = document.createElement('div');
      div.className = 'log-line active';
      div.textContent = `[OK] ${lines[idx]}`;
      archLogs.appendChild(div);
      archLogs.scrollTop = archLogs.scrollHeight;
      idx++;
    }
    pushNext();
    logTimer = setInterval(pushNext, 420);
  }

  function bindNodeTooltips() {
    if (!tooltip) return;
    stage.querySelectorAll('.arch-node-group').forEach(node => {
      function show() {
        const title = node.dataset.tipTitle || '';
        const desc = node.dataset.tipDesc || '';
        tooltip.innerHTML = `<strong>${title}</strong>${desc}`;
        tooltip.hidden = false;
        const stageRect = stage.getBoundingClientRect();
        const nodeRect = node.getBoundingClientRect();
        const left = Math.min(
          Math.max(8, nodeRect.left - stageRect.left + stage.scrollLeft + nodeRect.width / 2 - 120),
          Math.max(8, stage.scrollWidth - 268)
        );
        const top = (nodeRect.top - stageRect.top > 90)
          ? nodeRect.top - stageRect.top - 72
          : nodeRect.bottom - stageRect.top + 8;
        tooltip.style.left = `${left}px`;
        tooltip.style.top = `${Math.max(8, top)}px`;
      }
      function hide() {
        tooltip.hidden = true;
      }
      node.addEventListener('mouseenter', show);
      node.addEventListener('focus', show);
      node.addEventListener('mouseleave', hide);
      node.addEventListener('blur', hide);
    });
  }

  function animateInlineSvg() {
    if (!gsapReady || reduceMotion) return;
    stage.querySelectorAll('.arch-draw-line').forEach(path => {
      try {
        const len = path.getTotalLength();
        gsap.fromTo(path,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.9, ease: 'power2.out' }
        );
      } catch (e) {}
    });
    const nodes = stage.querySelectorAll('.arch-node-group');
    if (nodes.length) {
      gsap.fromTo(nodes,
        { opacity: 0, scale: 0.92, transformOrigin: 'center center' },
        { opacity: 1, scale: 1, duration: 0.45, stagger: 0.06, ease: 'back.out(1.4)', clearProps: 'transform,opacity' }
      );
    }
  }

  function activateArchTab(key) {
    activeKey = key;
    tabs.forEach(btn => {
      const isMatch = btn.dataset.archTab === key;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    if (tooltip) tooltip.hidden = true;

    if (key === 'reference') {
      projView.hidden = true;
      refView.hidden = false;
      if (splitLayout) splitLayout.classList.remove('arch-wide');
      if (consoleTitle) consoleTitle.textContent = '// REQUEST_DIAGNOSTICS';
      if (consolePrompt) consolePrompt.textContent = '> tail -f /var/log/nginx/access.log';
      if (consoleTarget) consoleTarget.textContent = 'AWS ALB // AUTO-SCALE';
      if (consoleHealth) consoleHealth.textContent = '100% OK // STABLE';
      streamLogs(archStages.map(s => s.log));
      if (gsapReady && !reduceMotion) {
        gsap.fromTo(refView, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out', clearProps: 'transform,opacity' });
      }
      return;
    }

    const data = archProjects[key];
    if (!data) return;
    refView.hidden = true;
    projView.hidden = false;
    if (splitLayout) splitLayout.classList.add('arch-wide');
    if (projTitle) projTitle.textContent = data.title;
    if (projSub) projSub.textContent = data.sub;
    if (exportImg) {
      exportImg.src = data.asset;
      exportImg.alt = `${data.title} exported architecture diagram`;
    }
    if (exportPath) exportPath.textContent = data.asset;
    if (consoleTitle) consoleTitle.textContent = data.consoleTitle;
    if (consolePrompt) consolePrompt.textContent = data.prompt;
    if (consoleTarget) consoleTarget.textContent = data.target;
    if (consoleHealth) consoleHealth.textContent = data.health;

    // Keep tooltip element alive while replacing SVG
    const oldSvg = stage.querySelector('svg');
    if (oldSvg) oldSvg.remove();
    stage.insertAdjacentHTML('afterbegin', data.svg());
    bindNodeTooltips();
    streamLogs(data.logs);

    if (gsapReady && !reduceMotion) {
      gsap.fromTo(projView, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out', clearProps: 'transform,opacity' });
    }
    animateInlineSvg();
  }

  tabs.forEach(btn => {
    btn.addEventListener('click', () => activateArchTab(btn.dataset.archTab));
  });

  // Project card "View Architecture" buttons -> Lenis scroll + activate tab
  document.querySelectorAll('[data-view-arch]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.viewArch;
      const archSection = document.getElementById('architecture');
      if (archSection) {
        if (lenis) lenis.scrollTo(archSection, { offset: -20 });
        else archSection.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      activateArchTab(targetTab);
    });
  });

  // Accessible fullscreen architecture lightbox
  const lightbox = document.getElementById('arch-lightbox');
  const lbImg = document.getElementById('arch-lightbox-img');
  const lbTitle = document.getElementById('arch-lightbox-title');
  const lbDownload = document.getElementById('arch-lightbox-download');
  const lbOpen = document.getElementById('arch-lightbox-open');
  const lbDialog = lightbox ? lightbox.querySelector('.arch-lightbox-dialog') : null;
  const lbBackdrop = lightbox ? lightbox.querySelector('.resume-modal-backdrop') : null;
  const lbClose = lightbox ? lightbox.querySelector('.resume-modal-close') : null;
  let lastLbTrigger = null;

  function openLightbox(triggerEl) {
    if (!lightbox || lightboxOpen) return;
    const data = archProjects[activeKey];
    if (!data) return;
    lightboxOpen = true;
    lastLbTrigger = triggerEl || document.activeElement;
    if (lbImg) {
      lbImg.src = data.asset;
      lbImg.alt = `${data.title} fullscreen architecture diagram`;
    }
    if (lbTitle) lbTitle.textContent = data.title;
    if (lbDownload) lbDownload.href = data.asset;
    if (lbOpen) lbOpen.href = data.asset;

    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();

    if (gsapReady && !reduceMotion) {
      gsap.killTweensOf([lbBackdrop, lbDialog]);
      gsap.fromTo(lbBackdrop, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: 'power2.out' });
      gsap.fromTo(lbDialog, { opacity: 0, scale: 0.94, y: 10 }, { opacity: 1, scale: 1, y: 0, duration: 0.32, ease: 'power3.out' });
    }
    setTimeout(() => { if (lbClose) lbClose.focus(); }, 30);
  }

  function closeLightbox() {
    if (!lightbox || !lightboxOpen) return;
    const finish = () => {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      lightboxOpen = false;
      if (lenis && !drawerOpen && !resumeModalOpen) lenis.start();
      if (lastLbTrigger && typeof lastLbTrigger.focus === 'function') lastLbTrigger.focus();
    };
    if (gsapReady && !reduceMotion) {
      gsap.killTweensOf([lbBackdrop, lbDialog]);
      gsap.to(lbBackdrop, { opacity: 0, duration: 0.18, ease: 'power2.in' });
      gsap.to(lbDialog, { opacity: 0, scale: 0.96, duration: 0.2, ease: 'power2.in', onComplete: finish });
    } else {
      finish();
    }
  }

  const openLbBtn = document.getElementById('arch-open-lightbox');
  const exportTrigger = document.getElementById('arch-export-trigger');
  if (openLbBtn) openLbBtn.addEventListener('click', () => openLightbox(openLbBtn));
  if (exportTrigger) exportTrigger.addEventListener('click', () => openLightbox(exportTrigger));
  if (lightbox) {
    lightbox.querySelectorAll('[data-close-lightbox]').forEach(el => {
      el.addEventListener('click', closeLightbox);
    });
  }

  document.addEventListener('keydown', e => {
    if (!lightboxOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
      return;
    }
    if (e.key === 'Tab') {
      const focusable = Array.from(lightbox.querySelectorAll('a[href], button:not([disabled])')).filter(el => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();
