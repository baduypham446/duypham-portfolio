# Duy Pham — Portfolio

Home implementation from the approved Figma desktop (109:1012) and mobile (135:126) frames. This is the Home preview; Work detail, Gallery and Contact routes are not yet published.

## Deployment (Cloudflare Pages)
- Repository: baduypham446/duypham-portfolio
- Production branch: main
- Framework: React / Vite
- Build command: npm run build
- Output directory: dist
- Node: 22.16.0 (see .node-version)
- Root: repository root

## Development
Install Node 22, then run npm install and npm run dev. Run npm run build for the production bundle.

## Design and motion
- All seven Home sections follow the Figma source with desktop and mobile layouts. CSS uses design-derived geometry and responsive scale.
- Phudu Variable (weights 300–900, Vietnamese subset included) is bundled locally using Fontsource, rather than loading from Google at runtime.
- Opening V3: 5.30s counter, 120ms hold, 740ms header rise, 640ms top-to-bottom reveal, 920ms synchronized hero reveal; 7.8s total including final settling. Press Escape to skip. Respects reduced motion.
- Section transition: native scroll-linked, sticky scene with seven concentric colors centered bottom-left; reversible and seamless handoff to Featured Works.
- Navigation: Work and Contact scroll to Home sections; Gallery and contact actions indicate pending routes. No private contact address is invented.

## Image replacement
All image/vector assets live in public/assets. Photographs are separate cropped layer exports, not screenshots of the complete website. Replace these files (or change the imported asset paths in src/components/home) to update images without altering layout:
- fbbef.png — hero portrait
- f3d05.png — About portrait
- 415fc.png — Featured Works support image
- e911a.png — Family Package cover (also reused in the current Figma design)
- 46acb.png — Sacombank cover
- 1d10e.png — team photo
- 37227.png — footer/studio photo
- 3e6c2.svg, 5ef64.svg, 79d53.svg, de689.svg, 06194.svg, fc2a6.svg — small author photo exports
The design-manifest.json lists the referenced assets and source nodes.

No temporary Figma asset URLs are used at runtime. The current project cards retain the exact source design's repeated artwork until replacement. See source Figma for final text and asset updates.
