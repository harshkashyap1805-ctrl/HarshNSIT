/* ============================================================
   ALEX MORGAN — PORTFOLIO
   script.js — Vanilla JS interactions
   ============================================================ */

'use strict';

/* ── DOM REFERENCES ──────────────────────────────────────────── */
const navbar       = document.getElementById('navbar');
const hamburger    = document.getElementById('hamburger');
const navLinks     = document.getElementById('navLinks');
const scrollTopBtn = document.getElementById('scrollTop');
const contactForm  = document.getElementById('contactForm');
const formSuccess  = document.getElementById('formSuccess');
const currentYear  = document.getElementById('currentYear');
const navLinkItems = document.querySelectorAll('.nav-link');
const skillFills   = document.querySelectorAll('.skill-fill');
const revealEls    = document.querySelectorAll('.section-reveal');

/* ── CURRENT YEAR IN FOOTER ──────────────────────────────────── */
if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

/* ── NAVBAR: SCROLL BEHAVIOUR & ACTIVE LINK ─────────────────── */
let lastScrollY = 0;

function handleNavbarScroll() {
  const scrollY = window.scrollY;

  // Add glass background after scrolling 80px
  navbar.classList.toggle('scrolled', scrollY > 80);

  lastScrollY = scrollY;
  updateActiveNavLink();
}

function updateActiveNavLink() {
  // Find which section is currently in view
  const sections = document.querySelectorAll('section[id]');
  let current = '';

  sections.forEach(section => {
    const sectionTop    = section.offsetTop - 120;
    const sectionHeight = section.offsetHeight;
    if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
      current = section.getAttribute('id');
    }
  });

  navLinkItems.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });
handleNavbarScroll(); // run once on load

/* ── HAMBURGER MENU TOGGLE ───────────────────────────────────── */
function openMenu() {
  hamburger.classList.add('active');
  navLinks.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  // Prevent body scroll while menu is open
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  hamburger.classList.remove('active');
  navLinks.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.contains('open');
  isOpen ? closeMenu() : openMenu();
});

// Close menu when a nav link is clicked
navLinkItems.forEach(link => {
  link.addEventListener('click', closeMenu);
});

// Close menu on escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navLinks.classList.contains('open')) {
    closeMenu();
    hamburger.focus();
  }
});

// Close menu on outside click
document.addEventListener('click', e => {
  if (navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target)) {
    closeMenu();
  }
});

/* ── SCROLL TO TOP BUTTON ────────────────────────────────────── */
function handleScrollTopVisibility() {
  scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
}

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

window.addEventListener('scroll', handleScrollTopVisibility, { passive: true });
handleScrollTopVisibility();

/* ── INTERSECTION OBSERVER: SECTION REVEAL ──────────────────── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target); // animate once
    }
  });
}, {
  threshold: 0.1,
  rootMargin: '0px 0px -60px 0px'
});

revealEls.forEach(el => revealObserver.observe(el));

/* ── SKILL BARS ANIMATION ────────────────────────────────────── */
// Animate skill bars when the About section enters the viewport
const skillBarObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      // Stagger each skill bar
      skillFills.forEach((fill, i) => {
        const targetWidth = fill.dataset.width + '%';
        setTimeout(() => {
          fill.style.width = targetWidth;
        }, i * 120);
      });
      skillBarObserver.disconnect();
    }
  });
}, { threshold: 0.3 });

const aboutSection = document.getElementById('about');
if (aboutSection) {
  skillBarObserver.observe(aboutSection);
}

/* ── CONTACT FORM VALIDATION & SUBMISSION ───────────────────── */
/**
 * Validates a single form field.
 * @param {HTMLElement} input  - The input element
 * @param {string}      errId  - ID of the error span
 * @returns {boolean}          - true if valid
 */
function validateField(input, errId) {
  const error  = document.getElementById(errId);
  const value  = input.value.trim();
  let   msg    = '';

  if (!value) {
    msg = 'This field is required.';
  } else if (input.type === 'email') {
    // Basic email regex
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(value)) msg = 'Please enter a valid email address.';
  } else if (input.id === 'name' && value.length < 2) {
    msg = 'Name must be at least 2 characters.';
  } else if (input.tagName === 'TEXTAREA' && value.length < 10) {
    msg = 'Message must be at least 10 characters.';
  }

  error.textContent = msg;
  input.classList.toggle('error', !!msg);
  return !msg;
}

// Real-time validation feedback
['name', 'email', 'message'].forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;

  // Validate on blur
  el.addEventListener('blur', () => {
    validateField(el, `${id}Error`);
  });

  // Clear error on input
  el.addEventListener('input', () => {
    if (el.classList.contains('error')) {
      validateField(el, `${id}Error`);
    }
  });
});

contactForm.addEventListener('submit', e => {
  e.preventDefault();

  const nameEl    = document.getElementById('name');
  const emailEl   = document.getElementById('email');
  const messageEl = document.getElementById('message');

  const nameValid    = validateField(nameEl,    'nameError');
  const emailValid   = validateField(emailEl,   'emailError');
  const messageValid = validateField(messageEl, 'messageError');

  if (!nameValid || !emailValid || !messageValid) return;

  // ── Simulate async form submission ──
  const submitBtn  = document.getElementById('submitBtn');
  const btnText    = submitBtn.querySelector('.btn-text');
  const origText   = btnText.textContent;

  submitBtn.disabled      = true;
  btnText.textContent     = 'Sending…';

  setTimeout(() => {
    // Reset form
    contactForm.reset();
    submitBtn.disabled  = false;
    btnText.textContent = origText;

    // Show success message
    formSuccess.classList.add('visible');
    formSuccess.removeAttribute('aria-hidden');

    // Hide after 6 seconds
    setTimeout(() => {
      formSuccess.classList.remove('visible');
      formSuccess.setAttribute('aria-hidden', 'true');
    }, 6000);
  }, 1200);
});

/* ── SMOOTH SCROLL FOR ALL ANCHOR LINKS ─────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      const navHeight = navbar ? navbar.offsetHeight : 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  });
});

/* ── HERO PARALLAX EFFECT ────────────────────────────────────── */
// Subtle parallax on the orbs for added depth
const orb1 = document.querySelector('.hero-orb--1');
const orb2 = document.querySelector('.hero-orb--2');

function handleParallax() {
  if (!orb1 || !orb2) return;
  const scrollY = window.scrollY;
  // Only animate within hero section
  if (scrollY < window.innerHeight) {
    const factor = scrollY * 0.25;
    orb1.style.transform = `translate(${factor * 0.3}px, ${-factor * 0.5}px)`;
    orb2.style.transform = `translate(${-factor * 0.2}px, ${factor * 0.4}px)`;
  }
}

window.addEventListener('scroll', handleParallax, { passive: true });

/* ── TYPING EFFECT (HERO TITLE) ──────────────────────────────── */
// Subtle animated cursor after the hero title
function initTypingCursor() {
  const titleEl = document.querySelector('.hero-title');
  if (!titleEl) return;

  const cursor = document.createElement('span');
  cursor.setAttribute('aria-hidden', 'true');
  cursor.style.cssText = `
    display: inline-block;
    width: 2px;
    height: 1em;
    background: var(--accent);
    margin-left: 4px;
    vertical-align: middle;
    border-radius: 2px;
    animation: blinkCursor 1.1s step-end infinite;
  `;

  // Inject keyframe dynamically
  const styleTag = document.createElement('style');
  styleTag.textContent = `
    @keyframes blinkCursor {
      0%, 100% { opacity: 1; }
      50%       { opacity: 0; }
    }
  `;
  document.head.appendChild(styleTag);
  titleEl.appendChild(cursor);
}

initTypingCursor();

/* ── CARD TILT EFFECT ON PROJECT CARDS ───────────────────────── */
// Subtle 3D tilt on hover for project cards (desktop only)
function initCardTilt() {
  if (window.matchMedia('(max-width: 768px)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const x      = e.clientX - rect.left;
      const y      = e.clientY - rect.top;
      const cx     = rect.width  / 2;
      const cy     = rect.height / 2;
      const rotateX = ((y - cy) / cy) * -6; // degrees
      const rotateY = ((x - cx) / cx) *  6;

      card.style.transform = `
        perspective(800px)
        rotateX(${rotateX}deg)
        rotateY(${rotateY}deg)
        translateY(-6px)
      `;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

initCardTilt();

/* ── RE-INIT TILT ON WINDOW RESIZE ──────────────────────────── */
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(initCardTilt, 200);
});
