# 🗡️ Ranjith Kumar Reddy — Portfolio

A 3D interactive, scroll-snapping portfolio themed after the **Solo Leveling "System"** UI —
dark navy + neon cyan/violet, HUD panels, rank badges, quest logs and a WebGL gate.

![profile](assets/profile.jpg)

## ✨ Features

- **3D interactive hero** — Three.js wireframe "gate" with mana particles, orbit rings,
  satellite shards and mouse parallax (auto-falls back to a CSS portal if WebGL/CDN is offline)
- **Scroll snapping** — every section locks into place like a system window (mandatory on
  desktop, relaxed to proximity on mobile for comfortable reading)
- **Solo Leveling System theme** — neon cyan `#35e0ff` + monarch violet `#8b5cf6`,
  corner-bracket panels, rank badges (S/A), quest log, buff chips, scanlines
- **Advanced interactions** — boot preloader, custom glowing cursor, particle network field,
  3D tilt cards with glare, animated counters & skill meters, system toasts,
  live clock, typing effect, keyboard commands
- **Fully responsive & accessible** — mobile burger menu, `prefers-reduced-motion` support,
  semantic HTML, no-JS fallback
- **Zero build step** — plain HTML/CSS/JS, deploys anywhere static files are served

## 🗂️ Structure

```
portfolio/
├── index.html          # single-page content (7 snap sections)
├── css/style.css       # full theme + layout
├── js/main.js          # UI controller (preloader, nav, tilt, cursor…)
├── js/scene.js         # Three.js gate scene
├── assets/
│   ├── profile.jpg     # profile photo
│   └── Ranjith_FDE_Resume.pdf
├── server.js           # optional local preview server
└── README.md
```

## 🚀 Run locally

```bash
node server.js        # → http://localhost:3000
```

(Or just double-click `index.html` — it works from `file://` too.)

## 🌐 Deploy to GitHub Pages (live in ~2 minutes)

```bash
git init
git add .
git commit -m "feat: solo-leveling 3D portfolio"
git branch -M main
git remote add origin https://github.com/ranjith-fullstack/portfolio.git
git push -u origin main
```

Then on GitHub: **Settings → Pages → Source: Deploy from a branch →
Branch: `main` / `/ (root)` → Save.**

Your site goes live at `https://ranjith-fullstack.github.io/portfolio/`.

> Tip: rename the repo to `ranjith-fullstack.github.io` and it becomes your profile site
> at `https://ranjith-fullstack.github.io/`.

## ⌨️ Keyboard commands

| Key | Action |
| --- | --- |
| `1` – `7` | Snap to section |
| `R` | Download resume |
| `G` | Open GitHub |
| `C` | Copy email |
| `?` | Toggle command panel |
| `Esc` | Close panel / menu |

---
Built by **Sirigireddy Ranjith Kumar Reddy** · Full-Stack & AI Engineer
