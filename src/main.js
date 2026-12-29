import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initMotion } from './motion.js';

gsap.registerPlugin(ScrollTrigger);

initHeader();
initProjectFilters();
initContactForm();
const cleanupMotion = initMotion();
initHeroScene();

function initHeader() {
  const header = document.querySelector('.header');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (!header || !menuButton || !nav) return;

  const updateScrollState = () => header.classList.toggle('scrolled', window.scrollY > 18);
  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('is-open');
  };

  window.addEventListener('scroll', updateScrollState, { passive: true });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) closeMenu();
  });
  updateScrollState();

  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    nav.classList.toggle('is-open', !isOpen);
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('pointerdown', (event) => {
    if (!header.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const wasOpen = menuButton.getAttribute('aria-expanded') === 'true';
    closeMenu();
    if (wasOpen) menuButton.focus();
  });
}

function initProjectFilters() {
  const buttons = [...document.querySelectorAll('.filter-btn')];
  const cards = [...document.querySelectorAll('.work-card')];
  const status = document.querySelector('#works-status');
  if (!buttons.length || !cards.length) return;

  buttons.forEach((button) => button.addEventListener('click', () => {
    const category = button.dataset.filter;
    buttons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    let visible = 0;
    cards.forEach((card) => {
      const categories = (card.dataset.category || '').split(' ');
      const matches = category === 'all' || categories.includes(category);
      card.hidden = !matches;
      card.setAttribute('aria-hidden', String(!matches));
      if (matches) visible += 1;
    });

    if (status) {
      const label = category === 'all' ? 'projects' : `${category} projects`;
      status.textContent = `Showing ${visible} ${label}`;
    }
    ScrollTrigger.refresh();
  }));
}

function initContactForm() {
  const form = document.querySelector('.contact-form');
  const button = form?.querySelector('.btn-submit');
  if (!form || !button) return;
  const originalContent = button.innerHTML;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    button.disabled = true;
    button.textContent = 'Sending…';
    setFormMessage('');

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error('Message was not accepted');
      form.reset();
      setFormMessage('Thanks. Your message has been sent.', 'success');
    } catch (error) {
      console.error('Contact form submission failed:', error);
      setFormMessage('Could not send right now. Email ahmedmo1286631@gmail.com directly.', 'error');
    } finally {
      button.disabled = false;
      button.innerHTML = originalContent;
    }
  });

  function setFormMessage(message, type = '') {
    let status = form.querySelector('.form-message');
    if (!status) {
      status = document.createElement('p');
      status.className = 'form-message';
      status.setAttribute('aria-live', 'polite');
      form.append(status);
    }
    status.className = type ? `form-message form-message-${type}` : 'form-message';
    status.textContent = message;
  }
}

function initHeroScene() {
  const canvas = document.querySelector('.hero-scene');
  if (!canvas) return;

  let active = true;
  let cleanup = () => {};
  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const { initHeroScene: createScene } = await import('./scene.js');
        if (active) cleanup = createScene(canvas);
      } catch (error) {
        console.error('The hero background could not be loaded:', error);
      }
    })
    : null;

  if (observer) observer.observe(canvas);
  else import('./scene.js')
    .then(({ initHeroScene: createScene }) => {
      if (active) cleanup = createScene(canvas);
    })
    .catch((error) => console.error('The hero background could not be loaded:', error));

  window.addEventListener('pagehide', () => {
    active = false;
    observer?.disconnect();
    cleanupMotion();
    cleanup();
  }, { once: true });
}
