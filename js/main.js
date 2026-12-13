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
  if (!gsapReady) { revealEverything(); clearTimeout(safetyTimer); return; }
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
  if (!glow) return;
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
   MOBILE DRAWER ACTION
   ============================================================ */
function toggleDrawer() {
  document.getElementById('mobile-drawer').classList.toggle('open');
  document.getElementById('hamburger').classList.toggle('open');
}

/* ============================================================
   SCROLLSPY ACTIVE INDICATOR
   ============================================================ */
const sectionIds = ['about', 'skills', 'projects', 'architecture', 'pipeline', 'journey', 'certifications', 'github', 'contact'];
const navLinks = document.querySelectorAll('#sidebar-nav a');
const indicator = document.getElementById('snav-indicator');
const navBox = document.getElementById('sidebar-nav');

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
  
  navLinks.forEach(link => {
    const isActive = (link.dataset.sec === activeId);
    link.classList.toggle('active', isActive);
    if (isActive && navBox && indicator) {
      const lr = link.getBoundingClientRect();
      const cr = navBox.getBoundingClientRect();
      indicator.style.top = (lr.top - cr.top) + 'px';
      indicator.style.height = lr.height + 'px';
      indicator.style.opacity = '1';
    }
  });
}
window.addEventListener('scroll', updateActiveNav, { passive: true });
window.addEventListener('resize', updateActiveNav);
setTimeout(updateActiveNav, 400);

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
  try {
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
