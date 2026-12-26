# About This Website

This is my portfolio ([thewongcode.net](https://thewongcode.net/)). Still too cheap to pay for AWS/Azure, so it's just a static Astro site (**Astro 7**, **Vite 8**, **Tailwind v4**) built and deployed to GitHub Pages with GitHub Actions instead of me committing build output by hand.

## Running it locally

```bash
npm ci
npm run dev         # local dev server
npm run build       # builds to ./dist
npm run test:smoke  # quick sanity check on ./dist
npm run preview     # preview the built site
```

## How CI/CD works

```mermaid
flowchart TD
  PR["PR to master"] --> CI["ci.yml (build + smoke test)"]
  CI -->|"fails"| Nope["Blocked"]
  CI -->|"passes + from Dependabot"| AM["dependabot-automerge.yml"]
  AM -->|"signed commit + only package*.json"| Merge["Squash merge + delete branch"]
  Merge -->|"kicks off deploy"| Deploy["deploy.yml"]
  Push["Push to master"] --> Deploy
  Deploy --> Live["GitHub Pages (thewongcode.net)"]
```

- **`.github/workflows/ci.yml`** — Runs on PRs to `master` (read-only token): `npm ci`, `npm run build`, and `npm run test:smoke`.
- **`.github/workflows/dependabot-automerge.yml`** — If `CI` passes on a Dependabot PR, it double-checks that it's actually from this repo, authored/signed by Dependabot, and only touches `package.json` / `package-lock.json`. If all that looks good, it squash-merges and kicks off a deploy (since merges made with `GITHUB_TOKEN` don't fire `push` workflows).
- **`.github/workflows/deploy.yml`** — Runs on pushes to `master` (or manually). Builds, smoke-tests, uploads `./dist`, and ships it to GitHub Pages.

The smoke test ([`scripts/smoke-test.mjs`](scripts/smoke-test.mjs)) is nothing fancy: it checks that the HTML/resume/CNAME/assets are all there with no orphans, syntax-checks the built JS, makes sure the main sections and interactive bits didn't disappear (and that LinkedIn stays gone), and serves `./dist` locally to make sure every route returns `200`.

If anything breaks, let me know with an issue report or a PR!
