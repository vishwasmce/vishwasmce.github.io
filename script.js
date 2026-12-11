const html = document.documentElement;
const themeIcon = document.getElementById('themeIcon');
const themeToggle = document.getElementById('themeToggle');
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const scrollTopBtn = document.getElementById('scrollTop');
const contactForm = document.getElementById('contactForm');
const canvas = document.getElementById('canvas3d');
const ctx = canvas ? canvas.getContext('2d') : null;
const scrollProgressBar = document.getElementById('scrollProgressBar');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const pointerQuery = window.matchMedia('(pointer: coarse)');
const navLinks = Array.from(document.querySelectorAll('.nav-links a, .mobile-menu a'));
const sections = Array.from(document.querySelectorAll('main section[id]'));

let currentTheme = getStoredTheme();
let particles = [];
let pageBgColor = '';
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let particleFrame = null;
let scrollTicking = false;
let resizeTimer = null;

function getStoredTheme() {
  try {
    const storedTheme = localStorage.getItem('vbs-theme');
    if (storedTheme === 'light' || storedTheme === 'dark') return storedTheme;
  } catch {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function storeTheme(theme) {
  try {
    localStorage.setItem('vbs-theme', theme);
  } catch {
    // Theme persistence is a convenience; the UI still works without storage.
  }
}

function canUseAmbientMotion() {
  // Check for reduced motion preferences
  if (motionQuery.matches) return false;
  
  // Check for touch devices
  if (pointerQuery.matches) return false;
  
  // Check screen size
  if (window.innerWidth < 768) return false;
  
  // Check for low memory devices (if available)
  if (navigator.deviceMemory && navigator.deviceMemory <= 2) return false;
  
  // Check for low performance (if available)
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return false;
  
  // Canvas is available
  if (!ctx || !canvas) return false;
  
  return true;
}

function addQueryListener(query, handler) {
  if (query.addEventListener) {
    query.addEventListener('change', handler);
    return;
  }

  if (query.addListener) {
    query.addListener(handler);
  }
}

function applyTheme(theme, persist = false) {
  html.setAttribute('data-theme', theme);
  pageBgColor = getComputedStyle(html).getPropertyValue('--page-bg').trim();
  if (themeIcon) {
    themeIcon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  }
  if (themeToggle) {
    themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', theme === 'dark' ? '#0b1017' : '#f8f5ec');
  }
  if (persist) storeTheme(theme);
  currentTheme = theme;
}

function updateScrollProgress() {
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrolledPercent = scrollHeight > 0 ? (window.scrollY / scrollHeight) * 100 : 0;

  if (scrollProgressBar) {
    scrollProgressBar.style.width = `${Math.min(scrolledPercent, 100)}%`;
  }

  if (scrollTopBtn) {
    scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
  }

  scrollTicking = false;
}

function requestScrollUpdate() {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(updateScrollProgress);
}

function closeMobileMenu() {
  if (!mobileMenu || !hamburger) return;
  mobileMenu.classList.remove('open');
  mobileMenu.hidden = true;
  hamburger.setAttribute('aria-expanded', 'false');
}

function openMobileMenu() {
  if (!mobileMenu || !hamburger) return;
  mobileMenu.hidden = false;
  mobileMenu.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
}

function toggleMobileMenu() {
  if (!mobileMenu) return;
  if (mobileMenu.classList.contains('open')) {
    closeMobileMenu();
    return;
  }
  openMobileMenu();
}

function animateSkillBars(scope) {
  scope.querySelectorAll('.skill-fill').forEach((bar) => {
    bar.style.width = `${bar.dataset.width}%`;
  });
}

function animateCounter(element) {
  if (element.classList.contains('counter-animated')) return;

  const text = element.textContent.trim();
  const numberMatch = text.match(/\d+/);
  if (!numberMatch) return;

  element.classList.add('counter-animated');

  if (motionQuery.matches) {
    element.textContent = text;
    return;
  }

  const endNumber = parseInt(numberMatch[0], 10);
  const prefix = text.substring(0, numberMatch.index);
  const suffix = text.substring(numberMatch.index + numberMatch[0].length);
  const duration = 600;
  const startedAt = performance.now();

  function updateCounter(now) {
    const progress = Math.min((now - startedAt) / duration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 3);
    const currentNumber = Math.round(endNumber * easedProgress);
    element.textContent = prefix + currentNumber + suffix;

    if (progress < 1) {
      requestAnimationFrame(updateCounter);
    }
  }

  requestAnimationFrame(updateCounter);
}

function animateHeroText() {
  const heroName = document.querySelector('.hero-name');
  if (!heroName || motionQuery.matches || pointerQuery.matches) return;

  const target = heroName.querySelector('a') || heroName;
  const text = target.textContent.trim();
  target.innerHTML = '';

  text.split('').forEach((char, index) => {
    const span = document.createElement('span');
    span.className = 'letter-animate';
    span.textContent = char === ' ' ? '\u00a0' : char;
    span.style.animationDelay = `${index * 0.04}s`;
    target.appendChild(span);
  });
}

function setupCanvas() {
  if (!ctx || !canvas || !canUseAmbientMotion()) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.hidden = false;
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const particleCount = window.innerWidth < 1024 ? 36 : 56;
  particles = Array.from({ length: particleCount }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.45,
    vy: (Math.random() - 0.5) * 0.45,
    radius: Math.random() * 1.8 + 0.6,
    opacity: Math.random() * 0.35 + 0.12
  }));
}

function stopParticles() {
  if (particleFrame) {
    cancelAnimationFrame(particleFrame);
    particleFrame = null;
  }
  particles = [];
  if (canvas) {
    canvas.hidden = true;
  }
}

function animateParticles() {
  if (!ctx || !canvas || !canUseAmbientMotion()) {
    stopParticles();
    return;
  }
  if (document.hidden) {
    particleFrame = null;
    return;
  }

  ctx.fillStyle = pageBgColor;
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

  const isLight = html.getAttribute('data-theme') === 'light';
  const particleColor = isLight ? '184, 146, 42' : '201, 168, 76';
  const connectionDistance = 120;
  const connectionDistanceSq = connectionDistance * connectionDistance;

  particles.forEach((particle, index) => {
    particle.x += particle.vx;
    particle.y += particle.vy;

    if (particle.x < 0) particle.x = window.innerWidth;
    if (particle.x > window.innerWidth) particle.x = 0;
    if (particle.y < 0) particle.y = window.innerHeight;
    if (particle.y > window.innerHeight) particle.y = 0;

    const dx = particle.x - mouseX;
    const dy = particle.y - mouseY;
    const distanceSq = dx * dx + dy * dy;
    const distance = Math.sqrt(distanceSq);
    const repulsion = Math.max(0, (180 - distance) / 180);

    if (repulsion > 0) {
      const invDistance = 1 / Math.max(distance, 1);
      particle.vx += dx * invDistance * repulsion * 0.025;
      particle.vy += dy * invDistance * repulsion * 0.025;
    }

    particle.vx *= 0.985;
    particle.vy *= 0.985;

    const size = particle.radius * (1 + repulsion * 0.5);
    ctx.fillStyle = `rgba(${particleColor}, ${particle.opacity})`;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
    ctx.fill();

    for (let otherIndex = index + 1; otherIndex < particles.length; otherIndex += 1) {
      const other = particles[otherIndex];
      const pdx = other.x - particle.x;
      const pdy = other.y - particle.y;
      const pdistSq = pdx * pdx + pdy * pdy;

      if (pdistSq >= connectionDistanceSq) continue;

      const opacity = (1 - Math.sqrt(pdistSq) / connectionDistance) * 0.22;
      ctx.strokeStyle = `rgba(${particleColor}, ${opacity})`;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(particle.x, particle.y);
      ctx.lineTo(other.x, other.y);
      ctx.stroke();
    }
  });

  particleFrame = requestAnimationFrame(animateParticles);
}

function startParticles() {
  stopParticles();
  if (!canUseAmbientMotion()) return;
  setupCanvas();
  animateParticles();
}

function setActiveNav(sectionId) {
  navLinks.forEach((link) => {
    const isActive = link.getAttribute('href') === `#${sectionId}`;
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
  updateNavHighlight();
}

function updateNavHighlight() {
  const nav = document.querySelector('#navbar');
  const links = document.querySelector('.nav-links');
  const indicator = document.querySelector('.nav-highlight');
  const activeLink = links?.querySelector('a[aria-current="page"]');
  if (!nav || !links || !indicator || !activeLink || links.offsetParent === null) {
    indicator?.classList.remove('is-visible');
    return;
  }

  const linksRect = links.getBoundingClientRect();
  const activeRect = activeLink.getBoundingClientRect();
  const height = activeRect.height + 12;
  indicator.style.width = `${activeRect.width + 20}px`;
  indicator.style.height = `${height}px`;
  indicator.style.transform = `translate3d(${activeRect.left - linksRect.left - 10}px, ${activeRect.top - linksRect.top + (activeRect.height - height) / 2}px, 0)`;
  indicator.classList.add('is-visible');
}

function initAppleNav() {
  let frame = null;
  const update = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      document.querySelector('#navbar')?.classList.toggle('is-compact', window.scrollY > 40);
      updateNavHighlight();
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

function initAboutWordLighting() {
  if (motionQuery.matches) return;
  const paragraphs = document.querySelectorAll('.about-text p');
  if (!paragraphs.length) return;

  const words = [];
  paragraphs.forEach((paragraph) => {
    const parts = paragraph.textContent.split(/(\s+)/);
    const fragment = document.createDocumentFragment();
    parts.forEach((part) => {
      if (!part.trim()) {
        fragment.appendChild(document.createTextNode(part));
        return;
      }
      const word = document.createElement('span');
      word.className = 'about-word';
      word.textContent = part;
      fragment.appendChild(word);
      words.push(word);
    });
    paragraph.replaceChildren(fragment);
  });

  html.classList.add('word-lighting-enabled');
  let wordPositions = [];
  const refreshWordPositions = () => {
    wordPositions = words.map((word) => {
      const rect = word.getBoundingClientRect();
      return { word, top: rect.top + window.scrollY };
    });
  };
  refreshWordPositions();
  let frame = null;
  const update = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      const lightLine = window.innerHeight * 0.52;
      const viewportLightLine = window.scrollY + lightLine;
      wordPositions.forEach(({ word, top }) => {
        word.classList.toggle('is-lit', top <= viewportLightLine);
      });
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', () => {
    refreshWordPositions();
    update();
  }, { passive: true });
  update();
}

function initTechDock() {
  if (pointerQuery.matches || motionQuery.matches) return;
  const grid = document.querySelector('.tech-grid');
  if (!grid) return;

  const chips = Array.from(grid.querySelectorAll('.tech-chip'));
  let chipRects = [];
  const refreshChipRects = () => {
    chipRects = chips.map((chip) => {
      const rect = chip.getBoundingClientRect();
      return {
        chip,
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height
      };
    });
  };
  refreshChipRects();
  let pointerX = 0;
  let pointerY = 0;
  let frame = null;
  const reset = () => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    chips.forEach((chip) => chip.style.setProperty('--dock-scale', '1'));
  };

  grid.addEventListener('mousemove', (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      chipRects.forEach(({ chip, left, top, width, height }) => {
        const dx = pointerX - (left + width / 2);
        const dy = pointerY - (top + height / 2);
        const distance = Math.hypot(dx, dy);
        const proximity = Math.max(0, 1 - distance / 140);
        const scale = 1 + proximity * proximity * 0.35;
        chip.style.setProperty('--dock-scale', scale.toFixed(3));
      });
    });
  }, { passive: true });
  grid.addEventListener('mouseleave', reset);
  window.addEventListener('blur', reset);
  window.addEventListener('resize', refreshChipRects, { passive: true });
}

function initHeroAurora() {
  const hero = document.getElementById('hero');
  const aurora = document.querySelector('.hero-aurora');
  if (!hero || !aurora || !('IntersectionObserver' in window)) {
    aurora?.classList.remove('is-paused');
    return;
  }

  const observer = new IntersectionObserver(([entry]) => {
    aurora.classList.toggle('is-paused', !entry.isIntersecting);
  }, { threshold: 0.05 });
  observer.observe(hero);
}

function initSectionObserver() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal, .timeline-item').forEach((element) => element.classList.add('visible'));
    const skills = document.getElementById('skills');
    if (skills) animateSkillBars(skills);
    return;
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add('visible');

      if (entry.target.classList.contains('timeline-item')) {
        const items = document.querySelectorAll('.timeline-item');
        const index = Array.prototype.indexOf.call(items, entry.target);
        setTimeout(() => entry.target.classList.add('visible'), Math.max(index, 0) * 70);
      }

      animateSkillBars(entry.target);
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.reveal, .timeline-item, #skills').forEach((element) => {
    revealObserver.observe(element);
  });

  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setActiveNav(entry.target.id);
      }
    });
  }, { rootMargin: '-42% 0px -50% 0px', threshold: 0 });

  sections.forEach((section) => activeObserver.observe(section));
}

function initCardSpotlights() {
  if (pointerQuery.matches || motionQuery.matches) return;

  document.querySelectorAll('.impact-card, .cert-card, .edu-card, .stat-card').forEach((card) => {
    let pointerX = 0;
    let pointerY = 0;
    let tiltFrame = null;

    card.addEventListener('mouseenter', () => {
      if (!motionQuery.matches && !pointerQuery.matches) card.classList.add('is-tilting');
    });

    card.addEventListener('mousemove', (event) => {
      if (motionQuery.matches || pointerQuery.matches) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (tiltFrame) return;

      tiltFrame = requestAnimationFrame(() => {
        tiltFrame = null;
        if (motionQuery.matches || pointerQuery.matches) return;
        const rect = card.getBoundingClientRect();
        const x = pointerX - rect.left;
        const y = pointerY - rect.top;
        const normalizedX = x / rect.width;
        const normalizedY = y / rect.height;
        card.style.setProperty('--tilt-x', `${(0.5 - normalizedY) * 12}deg`);
        card.style.setProperty('--tilt-y', `${(normalizedX - 0.5) * 12}deg`);
        card.style.setProperty('--mouse-x', `${normalizedX * 100}%`);
        card.style.setProperty('--mouse-y', `${normalizedY * 100}%`);
      });
    }, { passive: true });

    card.addEventListener('mouseleave', () => {
      card.classList.remove('is-tilting');
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
    });
  });
}

function initHeroOrbit() {
  const hero = document.getElementById('hero');
  const orbit = document.querySelector('.hero-orbit');
  if (!hero || !orbit || !('IntersectionObserver' in window)) {
    orbit?.classList.remove('is-paused');
    return;
  }

  const observer = new IntersectionObserver(([entry]) => {
    orbit.classList.toggle('is-paused', !entry.isIntersecting);
  }, { threshold: 0.05 });
  observer.observe(hero);
}

function initHeroDepthTilt() {
  const hero = document.getElementById('hero');
  const stage = document.querySelector('.hero-stage');
  if (!hero || !stage || pointerQuery.matches || motionQuery.matches) return;

  let latestX = 0;
  let latestY = 0;
  let tiltFrame = null;

  function applyTilt() {
    tiltFrame = null;
    if (pointerQuery.matches || motionQuery.matches) return;
    const rect = hero.getBoundingClientRect();
    const x = (latestX - rect.left) / rect.width - 0.5;
    const y = (latestY - rect.top) / rect.height - 0.5;
    stage.style.setProperty('--rx', `${-y * 20}deg`);
    stage.style.setProperty('--ry', `${x * 28}deg`);
  }

  hero.addEventListener('mousemove', (event) => {
    if (pointerQuery.matches || motionQuery.matches) return;
    latestX = event.clientX;
    latestY = event.clientY;
    if (!tiltFrame) tiltFrame = requestAnimationFrame(applyTilt);
  }, { passive: true });

  hero.addEventListener('mouseleave', () => {
    if (tiltFrame) cancelAnimationFrame(tiltFrame);
    tiltFrame = null;
    stage.style.setProperty('--rx', '0deg');
    stage.style.setProperty('--ry', '0deg');
  });

  addQueryListener(motionQuery, () => {
    if (!motionQuery.matches) return;
    stage.style.setProperty('--rx', '0deg');
    stage.style.setProperty('--ry', '0deg');
  });

  addQueryListener(pointerQuery, () => {
    if (!pointerQuery.matches) return;
    stage.style.setProperty('--rx', '0deg');
    stage.style.setProperty('--ry', '0deg');
  });
}

function initCounters() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.stat-number').forEach((number) => animateCounter(number));
    return;
  }

  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll('.stat-number').forEach((number) => animateCounter(number));
      statObserver.unobserve(entry.target);
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.about-stats').forEach((stats) => statObserver.observe(stats));
}

function initContactForm() {
  if (!contactForm) return;

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const name = (formData.get('fullName') || '').toString().trim();
    const email = (formData.get('email') || '').toString().trim();
    const message = (formData.get('message') || '').toString().trim();

    if (!name || !email || !message) {
      alert('Please fill in all fields.');
      return;
    }

    const submitBtn = contactForm.querySelector('.btn-primary');
    const originalButtonHtml = submitBtn ? submitBtn.innerHTML : '';

    if (submitBtn) {
      submitBtn.innerHTML = '<i class="fa-solid fa-envelope-open-text"></i> Opening email app...';
      submitBtn.disabled = true;
    }

    const subject = encodeURIComponent(`Portfolio Contact from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${email}`);
    window.location.href = `mailto:vishwasmtc27@gmail.com?subject=${subject}&body=${body}`;

    setTimeout(() => {
      contactForm.reset();
      if (submitBtn) {
        submitBtn.innerHTML = originalButtonHtml;
        submitBtn.disabled = false;
      }
    }, 1800);
  });
}

applyTheme(currentTheme);
updateScrollProgress();
initSectionObserver();
initCounters();
initCardSpotlights();
initHeroOrbit();
initHeroDepthTilt();
initAppleNav();
initAboutWordLighting();
initTechDock();
initHeroAurora();
initContactForm();

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark', true);
  });
}

if (hamburger) {
  hamburger.addEventListener('click', toggleMobileMenu);
}

if (mobileMenu) {
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });
}

if (scrollTopBtn) {
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: motionQuery.matches ? 'auto' : 'smooth' });
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileMenu?.classList.contains('open')) {
    closeMobileMenu();
    hamburger?.focus();
  }
});

document.addEventListener('mousemove', (event) => {
  mouseX = event.clientX;
  mouseY = event.clientY;
}, { passive: true });

window.addEventListener('scroll', requestScrollUpdate, { passive: true });

window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    updateScrollProgress();
    startParticles();
  }, 150);
}, { passive: true });

addQueryListener(motionQuery, () => {
  if (!motionQuery.matches) {
    animateHeroText();
  }
  startParticles();
});

addQueryListener(pointerQuery, startParticles);

window.addEventListener('load', () => {
  animateHeroText();
  startParticles();
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) startParticles();
  else stopParticles();
});
