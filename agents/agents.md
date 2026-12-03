# AGENTS.md — Balamurugan S Portfolio Rules

## Design System (Strict)
- Palette: Obsidian Charcoal (`#0B0D10`), Elevated Slate (`#12161C`), 1px Borders (`#1F2937`), Signal Emerald (`#10B981`), Bone White (`#F3F4F6`), Muted Steel (`#9CA3AF`).
- Typography: `Inter` for UI/headings, `JetBrains Mono` for metrics, dates, CGPA, SQL snippets, and verification IDs.
- Accessibility: Respect `prefers-reduced-motion`. All text must live in semantic HTML DOM (never trapped inside WebGL canvases).

## Negative Constraints (Banned Patterns)
- NO purple/blue/pink AI gradients.
- NO cliché copy ("Hi, I'm a passionate developer", "Welcome to my digital playground").
- NO raw inline walls of certificate JPEGs on the main page (certificates ONLY appear inside the Lightbox Inspection Modal).
- NO heavy full-screen 3D scenes that drop below 60fps or break mobile viewports.

## Verification Rule
- After any code change, run `npm run build` to verify zero TypeScript/Vite errors before reporting completion.