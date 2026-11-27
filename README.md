# GoForge Documentation

Official VitePress documentation site for **GoForge** — a production-ready Go 1.25+ application framework and CLI.

- **Live Docs**: https://mmycin.github.io/goforge-docs/
- **GoForge CLI**: https://github.com/mmycin/GoForge
- **Application Template**: https://github.com/mmycin/goforge-template

---

## What's Covered

- **Getting Started & Features at a Glance** (`docs/guide/`): Installation, 5-minute quick start, and full feature overview.
- **9-Chapter End-to-End Tutorial — TaskForge** (`docs/guide/tutorial/`): Complete backend walkthrough covering Limen authentication, user-owned CRUD, Atlas + SQLC + Seeders, async events, Huma OpenAPI 3.1 docs, gRPC + typed clients, TUI dashboard + custom commands, testing, and Docker deployment.
- **Framework Reference** (`docs/framework/`): Pure-Go DI (`core/di`), Viper configuration, vertical-slice services, hardened HTTP & gRPC servers, security, multi-driver databases, generic `EventBus`, `AppError`, `validator/v10`, clients, zerolog + Bubble Tea TUI dashboard, testing, AI Agent workspace (`.agent/` rules, commands & 10 skills), and plugins.
- **CLI & App Console Reference** (`docs/cli/`): All 24 `goforge` CLI commands and built-in app binary commands.
- **Deployment Guides** (`docs/deployment/`): `-tags prod` builds, multi-stage Alpine Docker + Compose, and production/Kubernetes checklists.

---

## Local Development

Requires **Node.js 20+** and **npm**.

```bash
npm install
npm run docs:dev      # Start local dev server (http://localhost:5173)
npm run docs:build    # Build static site into docs/.vitepress/dist
npm run docs:preview  # Preview production build locally
```

To test the GitHub Pages subpath locally:

```bash
VITEPRESS_BASE=/goforge-docs/ npm run docs:build
```

---

## Repository Structure

```text
goforge-docs/
├── .github/workflows/deploy.yml   # GitHub Actions -> GitHub Pages deployment
├── docs/
│   ├── .vitepress/                # VitePress config & GoForge teal theme
│   ├── guide/                     # Getting started, features & 9-part tutorial
│   ├── framework/                 # Exhaustive framework & AI agent reference
│   ├── cli/                       # 24-command CLI & binary console reference
│   ├── deployment/                # Build, Docker & production checklists
│   ├── public/                    # Logos & static assets
│   ├── index.md                   # Home page
│   └── changelog.md               # Release changelog
└── package.json
```

---

## Deployment

Pushes to `main` automatically build and deploy to **GitHub Pages** via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

- For project repositories (`https://<user>.github.io/<repo>/`), `VITEPRESS_BASE` defaults to `/${{ github.event.repository.name }}/`.
- For a custom domain or `<user>.github.io` root repo, set `VITEPRESS_BASE: /` in `deploy.yml`.

## License

Apache-2.0 — Copyright © 2025–2026 Tahcin Ul Karim Mycin.
