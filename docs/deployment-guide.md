# Deployment Guide — Markdown Reader

## Prerequisites

- Node.js 18+ and npm
- A GitHub repository for the project

## Build

The app produces static assets (HTML, CSS, JS) with no server-side dependencies.

```bash
npm install
npm run build
```

Output goes to the `dist/` directory.

## Deploying to GitHub Pages

### Option 1: GitHub Actions (recommended)

1. Push your code to GitHub.

2. Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

3. In your GitHub repo, go to **Settings → Pages** and set the source to **GitHub Actions**.

4. Push to `main` and the workflow will build and deploy automatically.

### Option 2: Manual deploy to `gh-pages` branch

1. Build the project:

```bash
npm run build
```

2. Deploy the `dist/` folder to the `gh-pages` branch. You can use the `gh-pages` npm package:

```bash
npx gh-pages -d dist
```

3. In your GitHub repo, go to **Settings → Pages** and set the source to the `gh-pages` branch.

## Base Path Configuration

The Vite config uses `base: './'` which produces relative asset paths. This means the app works correctly whether served from a root domain or a subdirectory like `https://<user>.github.io/<repo>/`.

If you need an absolute base path instead, update `vite.config.ts`:

```ts
export default defineConfig({
  base: '/<repo-name>/',
  // ...
})
```

## Verify the Deployment

After deploying, visit your GitHub Pages URL:

```
https://<username>.github.io/<repo-name>/
```

The app should show the drop zone. Drag a `.md` file onto it to confirm rendering works.

## Other Static Hosts

Since the build output is plain static files, you can deploy to any static hosting provider:

- **Netlify**: drag the `dist/` folder into the Netlify dashboard, or connect your repo for auto-deploys.
- **Vercel**: `npx vercel --prod` from the project root.
- **Cloudflare Pages**: connect your repo and set build command to `npm run build`, output directory to `dist`.
- **S3 + CloudFront**: upload `dist/` to an S3 bucket configured for static website hosting.

No server runtime is needed — it's all static assets.
