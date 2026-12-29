import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initMotion() {
  const media = gsap.matchMedia();

  media.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set('.reveal', { clearProps: 'all' });
  });

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const intro = gsap.timeline({ delay: 0.12, defaults: { ease: 'power3.out' } });
    intro
      .fromTo('.hero-kicker', { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55 })
      .fromTo('.hero-name', { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.75 }, '-=0.28')
      .fromTo('.hero-statement, .hero-title', { y: 12, autoAlpha: 0 }, {
        y: 0,
        autoAlpha: 1,
        duration: 0.55,
        stagger: 0.08
      }, '-=0.35')
      .fromTo('.hero-cta, .hero-socials', { y: 10, autoAlpha: 0 }, {
        y: 0,
        autoAlpha: 1,
        duration: 0.5,
        stagger: 0.08
      }, '-=0.22');

    gsap.utils.toArray('.reveal').forEach((element) => {
      gsap.fromTo(element, { y: 16, autoAlpha: 0 }, {
        y: 0,
        autoAlpha: 1,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: { trigger: element, start: 'top 88%', once: true }
      });
    });

    gsap.fromTo('.nav-progress', { scaleX: 0 }, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.25 }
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
