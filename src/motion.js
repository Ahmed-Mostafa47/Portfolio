import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function splitHeroName() {
  const heading = document.querySelector('.hero-name');
  if (!heading) return [];

  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  const characters = [];
  textNodes.forEach((textNode) => {
    const fragment = document.createDocumentFragment();
    Array.from(textNode.textContent).forEach((character) => {
      const span = document.createElement('span');
      span.className = 'hero-char';
      span.textContent = character === ' ' ? '\u00a0' : character;
      span.setAttribute('aria-hidden', 'true');
      fragment.append(span);
      characters.push(span);
    });
    textNode.replaceWith(fragment);
  });

  return characters;
}

function splitHeadingLines() {
  const headings = [...document.querySelectorAll('.section-title')];

  headings.forEach((heading) => {
    const nodes = [...heading.childNodes];
    const lines = [[]];

    nodes.forEach((node) => {
      if (node.nodeName === 'BR') {
        lines.push([]);
      } else if (node.nodeType !== Node.TEXT_NODE || node.textContent.trim()) {
        lines.at(-1).push(node);
      }
    });

    if (lines.length < 2) return;

    const label = lines
      .map((nodesInLine) => nodesInLine.map((node) => node.textContent).join('').trim())
      .filter(Boolean)
      .join(' ');
    const fragments = lines.map((nodesInLine) => {
      const line = document.createElement('span');
      line.className = 'heading-line';
      line.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('span');
      inner.className = 'heading-line-inner';
      nodesInLine.forEach((node) => inner.append(node));
      line.append(inner);
      return line;
    });
    heading.replaceChildren(...fragments);
    heading.setAttribute('aria-label', label);
  });

  return headings.flatMap((heading) => [...heading.querySelectorAll('.heading-line-inner')]);
}

function revealGroup(elements, trigger, options = {}) {
  const items = gsap.utils.toArray(elements);
  if (!items.length) return;
  const { x = 0, y = 24, stagger = 0.1, duration = 0.75, start = 'top 84%' } = options;
  gsap.fromTo(items, { x, y, autoAlpha: 0 }, {
    x: 0,
    y: 0,
    autoAlpha: 1,
    duration,
    stagger,
    ease: 'power3.out',
    clearProps: 'transform,opacity,visibility',
    scrollTrigger: { trigger, start, once: true }
  });
}

export function initMotion() {
  splitHeadingLines();
  const heroCharacters = splitHeroName();
  const media = gsap.matchMedia();

  media.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set('.hero-char, .heading-line-inner', { clearProps: 'all' });
    document.querySelectorAll('.count[data-count]').forEach((element) => {
      element.textContent = element.dataset.count;
    });
  });

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const intro = gsap.timeline({ delay: 0.12, defaults: { ease: 'power3.out' } });
    intro
      .fromTo('.hero-kicker', { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4 })
      .fromTo(heroCharacters, { yPercent: 115, rotateX: -22, autoAlpha: 0 }, {
        yPercent: 0,
        rotateX: 0,
        autoAlpha: 1,
        duration: 0.68,
        stagger: 0.02,
        ease: 'power4.out'
      }, '-=0.2')
      .fromTo('.hero-statement, .hero-title', { y: 17, autoAlpha: 0 }, {
        y: 0,
        autoAlpha: 1,
        duration: 0.44,
        stagger: 0.07
      }, '-=0.3')
      .fromTo('.hero-cta .btn, .hero-socials a', { y: 14, autoAlpha: 0 }, {
        y: 0,
        autoAlpha: 1,
        duration: 0.4,
        stagger: 0.06
      }, '-=0.2');

    gsap.utils.toArray('.heading-line-inner').forEach((line) => {
      gsap.fromTo(line, { yPercent: 110, rotateX: -8 }, {
        yPercent: 0,
        rotateX: 0,
        duration: 0.9,
        ease: 'power4.out',
        scrollTrigger: { trigger: line.closest('.section-title'), start: 'top 82%', once: true }
      });
    });

    revealGroup('.about-copy p, .about-copy .text-link', '.about-copy', { stagger: 0.13, y: 20 });
    revealGroup('.about-stats .stat', '.about-stats', { stagger: 0.12, y: 18, start: 'top 90%' });
    document.querySelectorAll('.count[data-count]').forEach((element) => {
      const counter = { value: 0 };
      gsap.to(counter, {
        value: Number(element.dataset.count),
        duration: 1.25,
        ease: 'power2.out',
        scrollTrigger: { trigger: element, start: 'top 88%', once: true },
        onUpdate: () => { element.textContent = String(Math.round(counter.value)); }
      });
    });

    gsap.utils.toArray('.skills-column').forEach((column, index) => {
      const direction = index % 2 === 0 ? -18 : 18;
      const timeline = gsap.timeline({
        scrollTrigger: { trigger: column, start: 'top 86%', once: true }
      });
      timeline
        .fromTo(column, { x: direction, autoAlpha: 0 }, {
          x: 0,
          autoAlpha: 1,
          duration: 0.65,
          ease: 'power3.out'
        })
        .fromTo(column.querySelectorAll('.skill-list li'), { y: 10, autoAlpha: 0 }, {
          y: 0,
          autoAlpha: 1,
          duration: 0.42,
          stagger: 0.045,
          ease: 'power2.out'
        }, '-=0.22');
    });

    const cards = gsap.utils.toArray('.work-card');
    gsap.fromTo(cards, { y: 36, autoAlpha: 0 }, {
      y: 0,
      autoAlpha: 1,
      duration: 0.75,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: '.works-grid', start: 'top 82%', once: true }
    });
    cards.forEach((card) => {
      gsap.fromTo(card.querySelector('.work-card-image'), { clipPath: 'inset(12% 0 12% 0)' }, {
        clipPath: 'inset(0% 0 0% 0)',
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 84%', once: true }
      });
    });

    gsap.fromTo('.education-feature', { x: -28, autoAlpha: 0 }, {
      x: 0,
      autoAlpha: 1,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.experience-layout', start: 'top 84%', once: true }
    });
    gsap.fromTo('.timeline-rule span', { scaleY: 0 }, {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: { trigger: '.timeline-wrap', start: 'top 78%', end: 'bottom 60%', scrub: 0.7 }
    });
    gsap.utils.toArray('.timeline-item').forEach((item, index) => {
      gsap.fromTo(item, { x: 22, autoAlpha: 0 }, {
        x: 0,
        autoAlpha: 1,
        duration: 0.65,
        delay: index * 0.035,
        ease: 'power3.out',
        scrollTrigger: { trigger: item, start: 'top 88%', once: true }
      });
    });
    revealGroup('.training-line > *', '.training-line', { stagger: 0.12, y: 12 });

    revealGroup('.contact-copy > *, .contact-form .form-group, .contact-form .btn-submit', '.contact', {
      stagger: 0.1,
      y: 20,
      start: 'top 78%'
    });

    gsap.to('.hero-content', {
      y: -42,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.7 }
    });
    gsap.to('.hero-scene', {
      y: 62,
      xPercent: -3,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.9 }
    });

    gsap.fromTo('.nav-progress', { scaleX: 0 }, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.2 }
    });

    ['about', 'skills', 'works', 'experience', 'contact'].forEach((id) => {
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top 42%',
        end: 'bottom 42%',
        onToggle: ({ isActive }) => {
          if (!isActive) return;
          document.querySelectorAll('.nav-link').forEach((link) => {
            const active = link.hash === `#${id}`;
            link.classList.toggle('active', active);
            if (active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
          });
        }
      });
    });

    ScrollTrigger.refresh();
  });

  return () => media.revert();
}
