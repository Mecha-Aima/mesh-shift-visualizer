# Mesh Circular Shift Visualizer

This repository contains a frontend visualization of circular q-shift on a sqrt(p) x sqrt(p) mesh.

## Project Layout

- mesh-shift-visualizer/: React + Vite application source
- mesh-shift-visualizer-plan.md: PRD and implementation plan

## Live URL

Live deployment URL: TODO_ADD_VERCEL_URL

## What the App Shows

For valid p and q:

1. Initial state
2. After Stage 1 row shift by rs = q mod sqrt(p)
3. After Stage 2 column shift by cs = floor(q / sqrt(p))

It also shows a complexity comparison between:

- mesh steps: (q mod sqrt(p)) + floor(q / sqrt(p))
- ring steps: min(q, p - q)

## Local Setup

```bash
git clone <your-repo>
cd circular-shift-visualizer/mesh-shift-visualizer
npm install
npm run dev
```

## Build and Test

```bash
npm run lint
npm run build
npm test -- --watch=false
```

## Deploy to Vercel

1. Push repository to GitHub.
2. Import the repository in Vercel.
3. Set root directory to mesh-shift-visualizer.
4. Use build command: npm run build.
5. Use output directory: dist.
6. Deploy and update the Live URL section above.
