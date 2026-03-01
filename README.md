# Portfolio — Ahmed Mostafa

Digital Product Designer & Security Analyst portfolio.

## Structure

- **Hero** – Name, title, tagline, CTAs (Hire Me, Download CV)
- **About Me** – Bio
- **Skills** – Design, Development, Security, Soft skills
- **Recent Projects** – Filterable grid (Flutter, UI, Backend, Systems)
- **Contact** – Form (Name, Email, Message)
- **Footer** – Nav, LinkedIn, GitHub, Email

## Quick Customization

| Item | Location |
|------|----------|
| **Download CV** | Add your PDF file as `cv.pdf` in the project root (same folder as `index.html`) |
| **Contact form** | Replace `YOUR_FORM_ID` in the form `action` with your Formspree ID from [formspree.io](https://formspree.io) |
| **Project images** | Replace `.work-card-image` divs with `<img>` tags or background-image

### Styling

Edit `styles.css` – variables at the top:

- `--accent` – Teal accent (default `#20C997`)
- `--bg-dark` – Main background
- `--font-sans` – Font family

## Run locally

1. Open `index.html` in a browser, or
2. Use a local server: `npx serve` or `python -m http.server 8000`
