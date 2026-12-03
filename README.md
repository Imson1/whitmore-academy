# Whitmore Academy — Homepage

A minimal, black-and-white homepage template for a boarding and day middle school (grades 6–8).
Whitmore Academy is a fictional school used to demonstrate the template.

**Live site:** https://imson1.github.io/whitmore-academy/

## What's inside

- `index.html` — page markup
- `styles.css` — layout and styles; every size is in `rem`, and the base size scales with the screen width
- `main.js` — interactions: loader, smooth scroll (Lenis), parallax, sticky grade cards, text reveals and hover effects (GSAP + ScrollTrigger)
- `assets/` — web-sized photos

No build step: it's plain HTML, CSS and JavaScript. GSAP, ScrollTrigger and Lenis load from public CDNs.
Visitors who prefer reduced motion get a still version of the page.

## Run locally

Open `index.html` in a browser, or serve the folder with any static server, for example:

```
npx serve .
```

## Before going live

- The contact form only validates in the browser; connect it to a form service or backend.
- Most links are placeholders.
- Replace the demo photos with licensed school photography.
