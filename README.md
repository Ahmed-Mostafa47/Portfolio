# Ahmed Mostafa — Portfolio

A cinematic portfolio for cybersecurity and software engineering, built with semantic HTML, CSS, vanilla JavaScript, GSAP/ScrollTrigger, Three.js, and Vite.

## Structure

- `index.html` contains the portfolio content, navigation, project links, experience timeline, and Formspree contact form.
- `src/main.js` initializes accessible navigation, project filters, contact form, magnetic controls, card tilt, and the lazy-loaded hero scene.
- `src/motion.js` coordinates the GSAP typography entrance, section-specific ScrollTrigger reveals, parallax, counters, and active navigation state.
- `src/scene.js` creates and disposes the mouse-responsive Three.js starfield and rotating hero sculpture.
- `src/portfolio.css` contains the visual system, responsive layout, and reduced-motion fallbacks.

## Commands

- `npm install` installs dependencies.
- `npm run dev` starts the local Vite server.
- `npm run build` creates the production site in `dist/`.
- `npm run preview` serves the production build locally.

The current CV is `cv.pdf`; the contact form keeps its existing Formspree endpoint. Project links and portfolio copy are maintained in `index.html`.
