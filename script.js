'use strict';
// Navigation and reading progress. Content remains available without JavaScript.
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.getElementById('navigation');
function closeMenu() {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}
menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    closeMenu();
    menuButton.focus();
  }
});
const progress = document.querySelector('.scroll-progress');
function updateProgress() {
  const range = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${range > 0 ? Math.min(100, Math.max(0, window.scrollY / range * 100)) : 0}%`;
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();
// Project filters keep their active state available to assistive technology.
const filters = document.querySelectorAll('.filter');
const projects = document.querySelectorAll('.project-card');
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(filter => {
    const active = filter === button;
    filter.classList.toggle('active', active);
    filter.setAttribute('aria-pressed', String(active));
  });
  let count = 0;
  projects.forEach(project => {
    const visible = button.dataset.filter === 'all' || project.dataset.category === button.dataset.filter;
    project.hidden = !visible;
    if (visible) count++;
  });
  document.getElementById('project-count').textContent = `${count} PROJECT${count === 1 ? '' : 'S'}`;
  updateProgress();
}));
// A conceptual explainer, deliberately separate from real operational metrics.
const stages = {
  ingest: { label: '01 / INGEST', title: 'Start with the source.', description: 'Fetch paginated REST responses and capture source records. Scheduled collection turns repeated manual work into a predictable refresh cycle.', code: 'source: REST API\nstrategy: pagination\nschedule: hourly refresh\noutput: raw records' },
  validate: { label: '02 / VALIDATE', title: 'Trust is a quality check.', description: 'Validate required fields and types with Pydantic. Check Redis keys for duplicate payloads before writing, and keep invalid entries out of downstream storage.', code: 'schema: Pydantic models\ndeduplication: Redis key cache\ninvalid records: reject\noutput: validated records' },
  transform: { label: '03 / TRANSFORM', title: 'Give raw data structure.', description: 'Flatten nested JSON, normalize inconsistent fields, and apply transformations with Python, Pandas, or Spark. A consistent model makes the data easier to query.', code: 'input: validated records\noperations: flatten / normalize\nprocessing: Python / Spark\noutput: consistent schema' },
  deliver: { label: '04 / DELIVER', title: 'Make it useful. Keep it observable.', description: 'Persist records with bulk upserts or warehouse loads, then serve analytics and APIs. Logging, row-count checks, and alerts help reveal problems in each refresh.', code: 'storage: MongoDB / PostgreSQL\nwrite strategy: bulk upsert / load\nconsumers: SQL analytics / APIs\nobservability: logs / checks / alerts' }
};
const stageButtons = document.querySelectorAll('.stage');
stageButtons.forEach(button => button.addEventListener('click', () => {
  stageButtons.forEach(stage => {
    const active = stage === button;
    stage.classList.toggle('active', active);
    stage.setAttribute('aria-pressed', String(active));
  });
  const data = stages[button.dataset.stage];
  document.getElementById('stage-label').textContent = data.label;
  document.getElementById('stage-title').textContent = data.title;
  document.getElementById('stage-desc').textContent = data.description;
  document.getElementById('stage-code').textContent = data.code;
}));
const copyButton = document.getElementById('copy-email');
const copyStatus = document.getElementById('copy-status');
copyButton.addEventListener('click', async () => {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText('csesrimathi@gmail.com');
    copyStatus.textContent = 'Email copied!';
  } catch {
    copyStatus.textContent = 'Select and copy: csesrimathi@gmail.com';
  }
});

// Native project dialogs preserve ordinary repository links when JS is unavailable.
const projectDialog = document.querySelector('.project-dialog');
let dialogOpener = null;
if (typeof projectDialog.showModal === 'function') {
  document.querySelectorAll('.project-open').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const card = button.closest('.project-card');
      document.getElementById('dialog-category').textContent = `PROJECT ${button.dataset.project.padStart(2, '0')} / ${card.querySelector('.project-meta span').textContent}`;
      document.getElementById('dialog-title').textContent = card.querySelector('h3').textContent;
      document.getElementById('dialog-description').textContent = card.querySelector('.project-info > p').textContent;
      document.getElementById('dialog-impact').textContent = card.querySelector('.impact').textContent.replace(/^↳\s*/, '');
      document.getElementById('dialog-tags').replaceChildren(...Array.from(card.querySelectorAll('.tags span'), tag => tag.cloneNode(true)));
      const source = card.querySelector('.project-link');
      const link = document.getElementById('dialog-link');
      link.href = source.getAttribute('href');
      const external = link.getAttribute('href').startsWith('https://');
      link.textContent = external ? 'View code on GitHub ↗' : 'Read the featured case study ↗';
      if (external) { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      else { link.removeAttribute('target'); link.removeAttribute('rel'); }
      dialogOpener = button;
      projectDialog.showModal();
      document.body.classList.add('dialog-open');
      projectDialog.querySelector('.dialog-close').focus();
    });
  });
  projectDialog.querySelector('.dialog-close').addEventListener('click', () => projectDialog.close());
  projectDialog.addEventListener('click', event => {
    if (event.target !== projectDialog) return;
    const box = projectDialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) projectDialog.close();
  });
  projectDialog.addEventListener('close', () => { document.body.classList.remove('dialog-open'); dialogOpener?.focus(); });
  document.getElementById('dialog-link').addEventListener('click', () => projectDialog.close());
}

// Motion is optional. Operating-system preference wins; the control can pause it too.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const motionButton = document.querySelector('.motion-toggle');
let userPaused = false;
try { userPaused = localStorage.getItem('portfolio-motion-paused') === 'true'; } catch { /* Storage may be unavailable. */ }
let paused = reduceMotion.matches || userPaused;
let animateUniverse = () => {};
function syncMotion() {
  paused = reduceMotion.matches || userPaused;
  document.documentElement.classList.toggle('motion-paused', paused);
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.setAttribute('aria-label', paused ? 'Resume animations' : 'Pause animations');
  motionButton.querySelector('.motion-label').textContent = paused ? 'Motion off' : 'Motion on';
  motionButton.disabled = reduceMotion.matches;
  motionButton.title = reduceMotion.matches ? 'Animations are disabled by your system reduced-motion setting' : 'Toggle decorative animation';
  animateUniverse();
}
motionButton.hidden = false;
syncMotion();
motionButton.addEventListener('click', () => {
  userPaused = !userPaused;
  try { localStorage.setItem('portfolio-motion-paused', String(userPaused)); } catch { /* No persistence required. */ }
  syncMotion();
});
reduceMotion.addEventListener('change', syncMotion);

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-inview'); revealObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.section-heading, .feature, .project-card, .about-copy, .about-art, .timeline article, .pipeline-shell').forEach(element => {
    element.classList.add('reveal');
    if (!paused) element.classList.add('is-ready');
    revealObserver.observe(element);
  });
  // Do not keep card animation running far off screen.
  const cardObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    entry.target.querySelectorAll('.art-bars i').forEach(bar => { bar.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused'; });
  }), { rootMargin: '100px' });
  projects.forEach(card => cardObserver.observe(card));
}
projects.forEach(card => {
  card.addEventListener('pointermove', event => {
    if (paused || !finePointer.matches) return;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    card.style.setProperty('--rx', `${(0.5 - y) * 4}deg`);
    card.style.setProperty('--ry', `${(x - 0.5) * 5}deg`);
    card.style.setProperty('--mx', `${x * 100}%`);
    card.style.setProperty('--my', `${y * 100}%`);
  });
  card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
});

// Small, dependency-free 3D projection. Animation pauses off screen and in background tabs.
(() => {
  const canvas = document.getElementById('data-universe');
  const host = canvas.parentElement;
  const context = canvas.getContext('2d');
  if (!context) return;
  let width = 0, height = 0, scale = 1, frame = 0, lastTime = 0, angle = 0, visible = true;
  let pointerX = 0, pointerY = 0, easedX = 0, easedY = 0;
  const dots = [];
  for (let row = 0; row < 17; row++) {
    const latitude = (row + 1) * Math.PI / 18;
    for (let column = 0; column < 36; column++) {
      const longitude = column / 36 * Math.PI * 2;
      dots.push({ x: Math.sin(latitude) * Math.cos(longitude), y: Math.cos(latitude), z: Math.sin(latitude) * Math.sin(longitude), row, column });
    }
  }
  function project(x, y, z, rotation) {
    const a = rotation + easedX;
    const tx = x * Math.cos(a) - z * Math.sin(a);
    const tz = x * Math.sin(a) + z * Math.cos(a);
    const tilt = -.22 + easedY;
    const ty = y * Math.cos(tilt) - tz * Math.sin(tilt);
    const depth = y * Math.sin(tilt) + tz * Math.cos(tilt);
    const perspective = 3.7 / (3.7 - depth);
    return { x: width / 2 + tx * scale * perspective, y: height / 2 + ty * scale * perspective, z: depth, size: perspective };
  }
  function draw() {
    context.clearRect(0, 0, width, height);
    const glow = context.createRadialGradient(width / 2, height / 2, 5, width / 2, height / 2, scale * 1.55);
    glow.addColorStop(0, 'rgba(160,210,95,.10)'); glow.addColorStop(1, 'rgba(160,210,95,0)');
    context.fillStyle = glow; context.fillRect(0, 0, width, height);
    const points = dots.map(d => ({ ...project(d.x, d.y, d.z, angle), row: d.row, column: d.column }));
    points.forEach((p, i) => {
      const neighbor = points[p.column === 35 ? i - 35 : i + 1];
      context.beginPath(); context.moveTo(p.x, p.y); context.lineTo(neighbor.x, neighbor.y);
      context.strokeStyle = `rgba(193,225,141,${.055 + (p.z + 1) * .035})`; context.lineWidth = .6; context.stroke();
      if (p.column % 3 === 0 && p.row < 16) {
        const down = points[i + 36]; context.beginPath(); context.moveTo(p.x, p.y); context.lineTo(down.x, down.y); context.stroke();
      }
    });
    points.sort((a,b) => a.z - b.z).forEach(p => {
      context.beginPath();context.arc(p.x, p.y, Math.max(.55, p.size * (p.z > .2 ? 1.6 : 1)), 0, Math.PI * 2);
      context.fillStyle = `rgba(212,246,128,${.2 + (p.z + 1) * .33})`; context.fill();
    });
    // Three distinct tilted orbital paths with moving packets.
    for (let ring = 0; ring < 3; ring++) {
      const radius = scale * (1.36 + ring * .03), flat = .38 + ring * .1, tilt = -.6 + ring * .65;
      function orbit(t) { const x = Math.cos(t) * radius, y = Math.sin(t) * radius * flat; return {x:width/2+x*Math.cos(tilt)-y*Math.sin(tilt),y:height/2+x*Math.sin(tilt)+y*Math.cos(tilt)}; }
      context.beginPath();
      for (let n=0;n<=100;n++) { const p=orbit(n/100*Math.PI*2); if(n===0)context.moveTo(p.x,p.y);else context.lineTo(p.x,p.y); }
      context.strokeStyle = ring === 1 ? 'rgba(184,157,227,.25)' : 'rgba(186,219,138,.22)'; context.lineWidth=.75; context.stroke();
      const packet=orbit(angle*(ring+1)*1.7+ring*2);
      context.beginPath();context.arc(packet.x,packet.y,3,0,Math.PI*2);context.fillStyle=ring===1?'#c8b1f0':'#d4f680';context.shadowColor=context.fillStyle;context.shadowBlur=12;context.fill();context.shadowBlur=0;
    }
  }
  function resize() {
    const box=host.getBoundingClientRect(); width=box.width;height=box.height;scale=Math.min(width,height)*.29;
    const ratio=Math.min(window.devicePixelRatio || 1, 2);canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);context.setTransform(ratio,0,0,ratio,0,0);draw();
  }
  function tick(time) {
    frame=0;
    if (paused || !visible || document.hidden) return;
    const delta=Math.min(time-(lastTime||time),50);lastTime=time;angle+=delta*.00012;
    easedX+=(pointerX-easedX)*.04;easedY+=(pointerY-easedY)*.04;draw();frame=requestAnimationFrame(tick);
  }
  animateUniverse=()=>{
    if(frame)cancelAnimationFrame(frame);frame=0;lastTime=0;
    draw();if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
  };
  host.addEventListener('pointermove',event=>{
    if(paused||!finePointer.matches)return;
    const box=host.getBoundingClientRect();pointerX=((event.clientX-box.left)/box.width-.5)*.5;pointerY=((event.clientY-box.top)/box.height-.5)*.4;
  });
  host.addEventListener('pointerleave',()=>{pointerX=0;pointerY=0;});
  document.addEventListener('visibilitychange',animateUniverse);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;animateUniverse();}).observe(host);
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(host);else window.addEventListener('resize',resize);
  resize();host.classList.add('canvas-ready');animateUniverse();
})();
