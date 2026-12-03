# Balamurugan S — Developer Portfolio

Light-Mode-first, Material 3 Expressive personal engineering portfolio for **Balamurugan S** (B.E. Computer Science & Engineering '28, Jai Shriram Engineering College), featuring a mandatory Swarm Assembly Intro, Central 3D Portrait + 20-node Neural Network Hero, *"Beyond the Code."* story section, interactive 3D Skills Network, and uniform 3×3 Certificate Vault.

## Design System & Visual Polish

- **Light Mode (Default Showcase)**:
  - **Canvas & Surfaces**: Warm Alabaster (`#FAFBFD`), Crisp White (`#FFFFFF`) cards, architectural dot-grid, slow-breathing pastel orbs (Mint, Cyan, Lavender, Peach, subtle Pink), section-specific ambient lighting (`src/components/MotionPrimitives.tsx`), and a touch-safe GPU cursor ambient spotlight (`src/components/CursorSpotlight.tsx`).
  - **4 Role-Based Color Zones**:
    - *Hero & QueryMind*: Emerald (`#059669`) / Mint (`#ECFDF5`)
    - *Internships & AI Automation*: Cobalt (`#2563EB`) / Sky (`#EFF6FF`)
    - *Leadership, Workshops & IoT*: Coral (`#EA580C`) / Apricot (`#FFF7ED`)
    - *Story, Credentials & Computer Vision*: Violet (`#7C3AED`) / Lavender (`#F5F3FF`)
- **Optional Dark Mode**: Circular radial `document.startViewTransition` wipe switching to Obsidian Charcoal (`#0B0D10`) and Elevated Slate (`#12161C`).

## Core Architecture

- `src/components/SwarmIntro.tsx` — Mandatory ~2.2s intro featuring 72 organic particles converging into `BALAMURUGAN S`, 3D `/profile.jpg` reveal, and shared `layoutId="hero-portrait"` transition into the Hero.
- `src/components/Hero.tsx` & `src/components/NeuralNetwork3D.tsx` — Central 3D portrait frame with rotating Emerald/Mint conic rings, perspective tilt, floating technology/GitHub glass indicator pills, Expressive CTAs (`Explore Projects`, `Download Resume`, `Let's Connect`), and a 20-node Emerald & Cyan 3D neural network with mouse-responsive camera parallax.
- `src/components/AboutStory.tsx` — *"Beyond the Code."* authentic engineering story with highlighted keywords, 3D crystal accent, and 3 identity cards (`01 — BUILD`, `02 — EXPLORE`, `03 — IMPROVE`).
- `src/components/ExperienceTimeline.tsx` — Centered vertical Cobalt timeline across 3 verified internships (`R2C Academy`, `Zeboto Technologies`, `Neelavath Software Solutions`).
- `src/components/ProjectBento.tsx` — Matched-height Bento grid (**QueryMind** simulated `EXPLAIN` `142ms` ↔ `1.8ms` demo, **AI Study Planner Agent** `"Simulate Prompt → Schedule"` SVG n8n workflow simulator, **Career Path Generator**, **Sign Language Translator**, and **Smart Farming IoT System**).
- `src/components/SkillsSection.tsx` — Interactive **3D Connecting Skills Network** (`@react-three/fiber`) with category camera tracking, node click/hover isolation, filterable verified resume skill pills (`Java`, `Python`, `SQL`, `n8n`, `AI Prompting`, `Workflow Automation`, `API Integration`, `Computer Vision`, `IoT`, `Flask`, `Tkinter`, `Git`, `GitHub`, `VS Code`, `Power BI`), and mobile/reduced-motion fallback.
- `src/components/CertificateVault.tsx` — Uniform `3×3` `lg:grid-cols-3 auto-rows-fr` grid wired to all 9 verified images in `public/certificates/*.jpg` with Lightbox Inspection Modal (`object-contain`, zoom, Prev/Next keyboard/button cycling, `Esc` close).
- `src/components/Navbar.tsx`, `src/components/GuidedRail.tsx`, `src/components/CommandDock.tsx`, `src/components/CommandPalette.tsx`, & `src/components/ConnectSection.tsx` — Material 3 glass navigation with mobile menu, desktop right-edge journey rail, scroll-gated dock (`pb-36` clearance), spotlight quick-jump palette, and closing *"Let's Connect"* card.

## Local Development & Deployment

```bash
npm install
npm run dev
npm run build
```

Deploy with Vercel's default **Vite** preset (`Build Command: npm run build`, `Output Directory: dist`).
