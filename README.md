# About This Website

This is my personal portfolio at [thewongcode.net](https://thewongcode.net/), built as a static site with **Astro 7**, **Vite 8**, and **Tailwind CSS v4**.

It's deployed to **GitHub Pages** via **GitHub Actions** (Node.js 24) rather than committing built artifacts or relying on external asset CDNs.

## Local Development

```bash
npm ci              # install dependencies from package-lock.json
npm run dev         # start local Astro dev server
npm run build       # build static output to ./dist
npm run test:smoke  # run integration smoke test against ./dist
npm run preview     # preview ./dist locally
```

## GitHub Actions & Deployment Flow

```mermaid
flowchart TD
  PR["Pull Request to master"] --> CI["CI (.github/workflows/ci.yml)"]
  DepPR["Dependabot PR"] --> CI

  subgraph CITest["CI: integration-test (read-only token)"]
    direction LR
    CI1["npm ci"] --> CI2["npm run build"] --> CI3["npm run test:smoke"]
  end
  CI --> CITest

  CITest -->|"failure"| Block["Blocked (no merge)"]
  CITest -->|"success (pull_request)"| AM["Dependabot Auto-Merge (dependabot-automerge.yml)"]

  subgraph Guards["Security & Safety Checks (no PR checkout)"]
    direction TB
    G1["Branch matches dependabot/* & PR is OPEN"]
    G2["Not from a fork (isCrossRepository == false)"]
    G3["PR author is dependabot[bot] & HEAD matches tested SHA"]
    G4["Every commit is Dependabot-authored & GitHub-verified"]
    G5["Only package.json / package-lock.json changed"]
    G1 --> G2 --> G3 --> G4 --> G5
  end
  AM --> Guards

  Guards -->|"any check fails"| Skip["Skip auto-merge"]
  Guards -->|"all pass"| Merge["Squash merge and delete branch (--match-head-commit)"]
  Merge -->|"workflow_dispatch (since GITHUB_TOKEN skips push)"| Deploy

  Push["Push to master"] --> Deploy["Deploy (.github/workflows/deploy.yml)"]
  Manual["Manual workflow_dispatch"] --> Deploy

  subgraph DeployJob["Build & Publish to GitHub Pages"]
    direction LR
    D1["npm ci"] --> D2["npm run build"] --> D3["npm run test:smoke"] --> D4["upload-pages-artifact@v5 (./dist)"] --> D5["deploy-pages@v5"]
  end
  Deploy --> DeployJob
  DeployJob --> Live["Live at https://thewongcode.net/"]
```

### Workflows

- **[`.github/workflows/ci.yml`](.github/workflows/ci.yml)** — Runs on every pull request to `master` (and manual dispatch) with `contents: read` permissions. Installs dependencies with `npm ci`, builds `./dist`, and runs the smoke test.
- **[`.github/workflows/dependabot-automerge.yml`](.github/workflows/dependabot-automerge.yml)** — Triggered via `workflow_run` when `CI` succeeds for a `pull_request`. Never checks out PR code. Verifies the PR is open, from this repository, authored by Dependabot, touches only `package.json` / `package-lock.json`, and that every commit is authored by `dependabot[bot]` with a verified GitHub signature before squash-merging and dispatching `deploy.yml`.
- **[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)** — Runs on pushes to `master` or manual dispatch (including after a Dependabot auto-merge). Builds the site, runs the smoke test, uploads `./dist` as a Pages artifact, and publishes it to GitHub Pages.

### Integration Smoke Test ([`scripts/smoke-test.mjs`](scripts/smoke-test.mjs))

- Confirms required build outputs exist and are non-empty: `dist/index.html`, `dist/404.html`, `dist/CNAME`, and `dist/resume/wongcoderResume.pdf`.
- Ensures every `/_astro/*` asset referenced by `index.html` and `404.html` exists on disk, with no orphaned files.
- Syntax-checks every generated client JS bundle with `node --check`.
- Checks key page sections, interactive IDs, lazy-loading `<template>` slots, favicon, `<noscript>` reveal fallback, custom 404 copy, and verifies removed links (such as LinkedIn) don't regress.
- Serves `./dist` over local HTTP and verifies `200` responses, non-empty bodies, valid `%PDF-` header on the resume, and exact `thewongcode.net` content in `CNAME`.

If anything breaks, let me know with an issue report or a PR!
