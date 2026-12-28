# Ninja Design Hub — Portfolio

> Premium freelance design & web agency portfolio. Built with vanilla HTML5, CSS3, and JavaScript — no framework required.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📋 Project Overview

**Ninja Design Hub** is a production-ready portfolio website for a high-end freelancing agency. It showcases web design, UI/UX, brand identity, and digital experience work using a **Black & Flame Orange** design system.

`index.html` is the main entry point for deployment.

---

## ✨ Features

- 🎨 **Premium dark UI** — Black & Flame Orange design system with CSS custom properties
- 🌀 **Smooth scrolling** — powered by [Lenis](https://github.com/darkroomengineering/lenis)
- ⚡ **Animated hero** — word-split title, typewriter terminal intro, parallax floating cards
- 📊 **Animated counters** — Intersection Observer-driven stat roll-up
- 🖱️ **3D card tilt** — `mousemove`-driven perspective tilt on project / testimonial cards
- 📱 **Fully responsive** — mobile-first layout across 375 px → 1440 px+
- ♿ **Accessible** — skip link, ARIA labels, `focus-visible` outlines, semantic HTML5
- 🔍 **SEO-ready** — unique titles, meta descriptions, Open Graph, Twitter Card, JSON-LD, sitemap, robots.txt
- 📨 **Contact form** — client-side validation with success state
- 🖼️ **Lazy-loaded images** — `loading="lazy"` + explicit `width`/`height` to prevent CLS
- ⚙️ **React component** — optional `ProjectShowcase.jsx` for Next.js / Vite projects

---

## 🛠️ Technologies Used

| Layer | Technology |
|-------|-----------|
| Markup | HTML5 (semantic elements) |
| Styling | CSS3 (custom properties, Grid, Flexbox, `clamp()`) |
| Scripting | Vanilla JavaScript ES6+ |
| Smooth scroll | [Lenis 1.1.20](https://github.com/darkroomengineering/lenis) (CDN) |
| Fonts | Google Fonts — Space Grotesk, Inter, Playfair Display, JetBrains Mono |
| React (optional) | React 18 + Framer Motion + Lenis |
| Version control | Git / GitHub |

---

## 📂 Folder Structure

```
ndj/                         ← repository root
├── index.html               ← Main entry point (Ninja Design Hub portfolio)
├── works.html               ← Filterable portfolio across all services
├── works.css                ← Gallery layout and responsive filters
├── styles.css               ← Shared site design system
├── script.js                ← All JS for index.html (scroll, menu, animations)
├── robots.txt               ← Search crawler directives
├── sitemap.xml              ← XML sitemap for SEO
├── LICENSE                  ← MIT License
├── README.md                ← This file
├── assets/
│   ├── logo-sm.png           ← Ninja Design Hub logo (optimized 220px)
│   ├── NDH.jpeg              ← OG / social preview image
│   ├── project-florist.jpg   ← The Secret Florist project screenshot (optimized)
│   ├── project-dashboard.png
│   ├── project-commerce.png
│   ├── project-mobile.png
│   └── project-brand.png
├── react/
│   ├── ProjectShowcase.jsx  ← Drop-in React component (Framer Motion)
│   └── README.md            ← React component usage guide
└── scripts/
    ├── static-server.mjs    ← Local dev server (Node.js)
    └── generate-assets.ps1  ← PowerShell asset generation helper
```

---

## 🚀 Installation

### Prerequisites

- A modern web browser (Chrome 90+, Firefox 88+, Edge 90+, Safari 14+)
- **Node.js 18+** — only required if you want a local dev server

### Clone the repository

```bash
git clone https://github.com/thushyanth12/ndj.git
cd ndj
```

---

## 💻 Running Locally

### Option A — Open directly (zero dependencies)

Double-click `index.html` — the site works entirely from the file system.

### Option B — Node.js dev server (recommended, avoids CORS issues)

```bash
node scripts/static-server.mjs
```

Then open **http://localhost:3000** in your browser.

### Option C — npm `serve` (install once globally)

```bash
npm install -g serve
serve .
```

Open the URL printed in the terminal (usually **http://localhost:3000**).

---

## 🌐 Deployment

The site consists of static files — deploy to any static host with zero build step.

### GitHub Pages (recommended)

```bash
# Push the main branch — GitHub Pages serves index.html automatically
git add .
git commit -m "feat: update portfolio"
git push origin main
```

Enable Pages under **Settings → Pages → Branch: main / root**.

Live URL: `https://thushyanth12.github.io/ndj/`

### Netlify

1. Connect the repository.
2. Set **Publish directory** to `.` (root).
3. No build command needed.
4. Set up the contact function below before publishing. A static file server alone cannot submit inquiries.

### Contact form and Google Sheets

The browser sends the four form fields and a retry ID to `/.netlify/functions/contact`. The function forwards valid inquiries to Google Apps Script. Google Sheets is the only submission store. Existing Netlify Forms records remain untouched.

1. Open the private CLIENT RESPONSE workbook. Its tab with ID 0 must be blank or have the six headers from [Contact.gs](apps-script/Contact.gs). Open Extensions → Apps Script, add the script to the bound project, save and run `setupContact` as the owner. Review the permissions. Setup creates the headers and a hidden ID column and stores the spreadsheet ID and a generated secret in Script Properties. Running setup again preserves the secret and existing rows.
2. Deploy a web app that executes as the owner and accepts requests from Anyone. The script rejects requests without the shared secret. Keep the spreadsheet itself private. Use the deployed URL ending in `/exec`. Deploy a new version when changing the script.
3. Configure `NDH_SCRIPT_URL` and `NDH_CONTACT_SECRET` in Netlify's environment settings for Functions. Use the deployed URL and the matching secret from Project Settings → Script Properties. Keep these values outside the published directory, browser code and Git. Configure only trusted deployment contexts. Use a test spreadsheet for untrusted previews.
4. Run `node --test tests/contact.unit.mjs` and `npm run test:e2e -- --grep "inquiry validation"` for offline checks. They simulate Google and never send a real inquiry. In a trusted preview, submit a labeled test, verify one row with the expected values, then confirm the popup and reset control. A missing or invalid confirmation should preserve the fields and offer a retry.

For a live local test with Node 22.13 or newer, run `npm run preview` and open [the contact section](http://127.0.0.1:4173/index.html#contact). This preview writes real inquiries to the configured sheet. Set the two variables in the server environment or, on Windows, in `%LOCALAPPDATA%\NDH\contact.env` outside the website. The preview does not configure the production Netlify site.

### Other hosts (AWS S3, Cloudflare Pages, Firebase Hosting)

Upload all files at the root level. Ensure `index.html` is served as the default document.

---

## 🎨 Customization

### Brand colours

Edit the CSS custom properties in `styles.css`:

```css
:root {
  --rustic-gold:     #e03000;  /* primary accent */
  --muted-rustic-gold: #ff4500;
  --deep-gold:       #c02800;
  --text-main:       #f5f0ee;
  --text-muted:      #a8a8a8;
  --black:           #050505;
}
```

### Typography

Swap Google Font families in the `<link>` tag inside `index.html` and update the `font-family` references in `styles.css`.

### Projects

Add each project to its service page and to the gallery in `works.html`. Use a single gallery card for a shared project. Its `data-category` can contain multiple space-separated filter values, such as `social content`.

For case studies, reuse the same `data-case` key as the service page. The dialog reads the project details and live URL from `caseStudiesData` in `script.js`. Update the gallery’s initial project count and the expected projects in `tests/site.spec.mjs` when adding or removing work.

### Contact email

The founder and studio email links in `index.html` are separate from the contact form. Update the fallback studio email in `script.js` if it changes.

### Social links

Update the `href` values in the contact section and footer of `index.html`.

---

## 📸 Screenshots

The portfolio itself is the screenshot — open `index.html` in a browser to see the live design.

Key sections: Hero → Why Us → Stats → Trusted Brands → Services → Results → Testimonials → Process → FAQ → Contact

---

## 📝 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

```
Copyright (c) 2026 Thushyanth
```

---

## 👤 Author

**Thushyanth**

- GitHub: [@thushyanth12](https://github.com/thushyanth12)
- Repository: [github.com/thushyanth12/ndj](https://github.com/thushyanth12/ndj)

---

*Crafting digital experiences for brands that refuse to be ordinary.*
