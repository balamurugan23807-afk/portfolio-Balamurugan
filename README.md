# Balamurugan S — Interactive Engineering Portfolio

Light-Mode-first, Material 3 Expressive personal portfolio for **Balamurugan S** (B.E. Computer Science & Engineering '28, Jai Shriram Engineering College), pairing tactile 3D sculptures, real engineering case studies, and theme-matched 3D companion guides.

## Design System & Dual Themes

- **Light Mode (Default Showcase)**: Warm Alabaster (`#FAFBFD`), Crisp White (`#FFFFFF`) elevated surfaces, pastel ambient lighting, architectural dot-grid, and fluid `clamp()` optical typography (`Inter` + `JetBrains Mono`).
- **Dark Mode**: Smooth circular `document.startViewTransition` reveal into Obsidian Charcoal (`#0B0D10`), Elevated Slate (`#12161C`), and an offscreen-rendered starry cosmos backdrop (`src/components/CursorSpotlight.tsx`).
- **Spiral Starlight Infinity Emblem** (`src/components/BrandMark.tsx`, `public/favicon.svg`): Custom frameless interlocking **Emerald Green (`#10B981`) & Cobalt Blue (`#2563EB`)** Infinity (`∞`) emblem wrapped by a continuous spiral motion ribbon and trailing 4-point stars.
- **Four Semantic Color Zones**:
  - *Hero & QueryMind*: Emerald (`#059669`) / Mint (`#ECFDF5`)
  - *Internships & AI Automation*: Cobalt (`#2563EB`) / Sky (`#EFF6FF`)
  - *Leadership, Workshops & IoT*: Coral (`#EA580C`) / Apricot (`#FFF7ED`)
  - *Story, Credentials & Computer Vision*: Violet (`#7C3AED`) / Lavender (`#F5F3FF`)

## Key Sections & Interactive Experiences

- **Swarm Assembly Intro** (`src/components/SwarmIntro.tsx`): Single-clock WebGL 96-shard & starlight intro assembling a fluted glass Infinity (`∞`) sculpture, dual gimbal rings, and `BALAMURUGAN S` reveal before handing off via shared `layoutId="hero-portrait"` to the Hero.
- **Hero — Thought in Depth & Orbital Halo** (`src/components/Hero.tsx`, `src/components/NeuralNetwork3D.tsx`): 4-draw-call 3D orbital halo, live `sessionStorage`-cached GitHub telemetry, interactive portrait quote overlay, resume modal trigger, and verified CTAs.
- **Beyond the Code — The Infinite Journey (`∞`)** (`src/components/AboutStory.tsx`): Scroll-synchronized 3D museum-glass infinity ribbon connecting **Build**, **Explore**, and **Improve** inside a pinned stage, backed by the global **Living Current** 3D spline (`src/components/LivingCurrentCanvas.tsx`).
- **Engineering Projects Bento** (`src/components/ProjectBento.tsx`):
  - **QueryMind** — Interactive MySQL `EXPLAIN` query cost toggle (`142ms` full scan ↔ `1.8ms` composite index) + GitHub repository link.
  - **AI Study Planner Agent** — Interactive n8n prompt-to-schedule flow simulator + GitHub repository link.
  - **Career Path Generator (PathForge)** — Python & Flask roadmap engine with live Netlify demo (`https://shimmering-lily-07a5fb.netlify.app/`) and backend repository link.
  - **Sign Language Translator** — Real-time Python, MediaPipe & CVZone webcam hand-gesture recognizer.
  - **Smart Farming IoT System** — ESP32, DHT11 & soil moisture telemetry pipeline with Blynk & Telegram alerts.
- **Interactive 3D Skills Astrolabe** (`src/components/SkillsSection.tsx`): Frosted ceramic-glass core and 4 tilted orbital rings showcasing strictly verified resume skills (`Java`, `Python`, `SQL`, `n8n`, `AI Prompting`, `Workflow Automation`, `API Integration`, `Computer Vision`, `IoT`, `Flask`, `Tkinter`, `Git`, `GitHub`, `Power BI`, `VS Code`) with touch/drag inertia and automatic off-screen WebGL pausing (`src/lib/useWebGLInView.ts`).
- **Applied Internships, Leadership & Certificate Vault** (`src/components/ExperienceTimeline.tsx`, `src/components/LeadershipGrid.tsx`, `src/components/CertificateVault.tsx`): 3 verified industry internships (`R2C Academy`, `Zeboto Technologies`, `Neelavath Software Solutions`), 3 student workshops led, and an 11-credential expandable vault (including **1st Rank Holder — 9.33 CGPA** & shield) with lightbox inspection.
- **Dual-Theme 3D Companion Guides** (`src/components/PortfolioBot.tsx`, `src/components/ActionFigure3D.tsx`):
  - **Luo Feng (Light Mode)**: Chibi **Shi Wu Wings** silver-white armor figurine with emerald & cobalt seams, brushed gold trim, and gentle wing animation.
  - **Babata (Dark Mode)**: *Planet Yun Mo* AI spirit chibi figurine with cyan anime bangs, neon-cyan & violet mechanical horns, holographic wings, and floating data cubes.
  - Features smooth pointer gaze tracking, section-arrival peeking/pointing gestures, typewriter anime dialogue bubbles, squash-and-stretch 360° spin-hops, interactive local portfolio Q&A drawer, optional Web Speech voice toggle, and a `localStorage`-persisted Hide/Restore **Guide** pill.

## Local Development & Build

```bash
npm install
npm run dev
npm run build
```
