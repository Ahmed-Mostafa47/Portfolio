/**
 * Portfolio - Interactive behaviors
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initNavLinks();
  initWorkFilters();
  initContactForm();
});

// Header scroll effect
function initHeader() {
  const header = document.querySelector('.header');
  
  const toggleHeader = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', toggleHeader);
  toggleHeader();
}

// Active nav link on scroll
function initNavLinks() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const footerLinks = document.querySelectorAll('.footer-link');

  const setActiveLink = () => {
    const scrollY = window.scrollY;

    sections.forEach((section) => {
      const top = section.offsetTop - 100;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach((link) => {
          link.classList.remove('active');
          const href = link.getAttribute('href') || '';
          if (href === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };

  window.addEventListener('scroll', setActiveLink);
  setActiveLink();
}

// Work filter tabs
function initWorkFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const workCards = document.querySelectorAll('.work-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Update active button
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      // Filter cards (supports multiple categories, e.g. "flutter ui")
      workCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(' ');
        const matches = filter === 'all' || categories.includes(filter);
        card.classList.toggle('hidden', !matches);
      });
    });
  });
}

// Contact form - Formspree integration
function initContactForm() {
  const form = document.querySelector('.contact-form');
  const submitBtn = form.querySelector('.btn-submit');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'Sending...';

    try {
      const formData = new FormData(form);
      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' }
      });

      const data = await response.json();

      if (data.ok) {
        form.reset();
        showFormMessage('Thanks! Your message has been sent. I\'ll get back to you soon.', 'success');
      } else {
        throw new Error(data.error || 'Something went wrong');
      }
    } catch (err) {
      showFormMessage('Failed to send. Please try again or email me directly at ahmedmo1286631@gmail.com', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });
}

function showFormMessage(text, type) {
  const existing = document.querySelector('.form-message');
  if (existing) existing.remove();

  const msg = document.createElement('p');
  msg.className = `form-message form-message-${type}`;
  msg.textContent = text;
  document.querySelector('.contact-form').appendChild(msg);

  setTimeout(() => msg.remove(), 5000);
}
