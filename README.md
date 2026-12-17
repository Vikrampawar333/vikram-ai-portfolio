# ⚡ Vikram.ai — AI Automation Engineer Portfolio

Dark futuristic, 3D-animated, multi-page portfolio built with **pure HTML/CSS/JS** — no build step, no framework needed.

## 📂 Structure

```
portfolio/
├── index.html        → Home (3D hero, stats, services, featured projects)
├── projects.html     → All projects + category filters
├── about.html        → Bio, skills, experience timeline, certifications
├── contact.html      → Contact info + form
├── css/
│   └── style.css     → Full design system
└── js/
    ├── hero3d.js     → Three.js particle network background
    └── main.js       → All interactions (typing, counters, tilt, filters…)
```

## ▶️ How to Run

Just double-click `index.html` — it opens in your browser. Done.

For a local dev server (optional):
```bash
npx serve portfolio
```

## 🌐 How to Host (Free)

| Platform | Steps |
|---|---|
| **Netlify** | Go to netlify.com → drag & drop the `portfolio` folder → live URL in seconds |
| **Vercel** | `npx vercel` inside the folder |
| **GitHub Pages** | Push to a repo → Settings → Pages → select branch |

## ✏️ How to Customize

All placeholder content is plain HTML text — search & replace:

| Placeholder | Where | Replace with |
|---|---|---|
| `Vikram` / `Vikram.ai` | All pages | Your real name |
| `hello@vikram.ai` | contact.html + js/main.js | Your email |
| `#` links | social icons | Your LinkedIn/GitHub/X URLs |
| `Placeholder Certification` | about.html | Your certificates |
| Company names in timeline | about.html | Your real employers |
| `Your Photo Here` block | about.html | `<img src="your-photo.jpg">` |

**Skills/stats/projects** — edit the numbers in `data-count="25"` attributes and the card text directly in HTML.

## 🛠 Tech Used (all via CDN)

- **Three.js** — 3D particle network + wireframe shapes background
- **GSAP + ScrollTrigger** — scroll animations, entrances
- **Font Awesome** — icons
- **Google Fonts** — Syne (headings) + Inter (body)

## ✨ Features

- Animated preloader
- Custom cursor (dot + trailing ring)
- Typing effect in hero
- 3D tilt on cards (mouse-driven)
- Animated stat counters
- Project category filters
- Animated skill bars
- Scrolling tech marquee
- Glassmorphism + neon glow design
- Fully responsive (mobile menu included)
