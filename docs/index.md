---
layout: home

hero:
  name: GoForge
  text: Production-Ready Go Framework
  tagline: Go 1.25+ modular DI, hardened HTTP + gRPC servers, Huma OpenAPI docs, multi-driver DB & seeders, generic event bus, interactive TUI, and built-in AI Agent skills.
  image:
    src: /logo_without_bg.png
    alt: GoForge Logo
  actions:
    - theme: brand
      text: Get Started
      link: /guide/introduction
    - theme: alt
      text: Features at a Glance
      link: /guide/features
    - theme: alt
      text: End-to-End Tutorial
      link: /guide/tutorial/01-project-setup
    - theme: alt
      text: AI Agent & Skills
      link: /framework/agent-workspace

features:
  - icon: 🧩
    title: Pure-Go Modular DI
    details: Reflection-based dependency injection container with topological resolution, Bind[I] interfaces, AutoCollect, CollectModels, and LIFO OnStart/OnStop lifecycle hooks.
  - icon: 🛡️
    title: Hardened HTTP & gRPC
    details: Gin HTTP + Huma v2 OpenAPI 3.1 and gRPC unary/stream servers with constant-time X-App-Key auth, strict CORS, bounded rate limiting, RequestID, TLS 1.2+, and health/readiness probes.
  - icon: 🗄️
    title: Multi-Driver DB & Seeders
    details: SQLite (WAL), PostgreSQL, MySQL, and SQL Server with injection-safe DSNs, connection pooling, Atlas & GORM migrations, SQLC type-safe queries, and transactional seeders.
  - icon: ⚡
    title: Generic Event Bus
    details: Type-safe in-process pub/sub with buffered async Dispatch, synchronous DispatchSync, panic recovery, instance deduplication, and graceful shutdown draining.
  - icon: 🖥️
    title: Interactive TUI & CLI
    details: 24-command Bubble Tea CLI for scaffolding services, events, protos, migrations, and seeders — plus a live split-panel server TUI dashboard and colorized pretty logger.
  - icon: 🤖
    title: AI-Agent Native Workspace
    details: Ships with AGENT.md, 4 binding rule files, 6 workflow commands, and 10 executable skills (including Limen auth, TLS, migrations, and testing) for AI coding assistants.
---

## Features at a Glance

| Capability | Highlights | Deep Dive |
|---|---|---|
| **Architecture & DI** | Pure-Go `core/di` (`Module`, `Bind[I]`, `AutoCollect[I]`, `CollectModels`, `Lifecycle`), `errgroup` multi-server runner | [Features](/guide/features) · [DI](/framework/di) |
| **HTTP & OpenAPI** | Gin + 6-layer middleware, `/health` & `/ready` probes, `TrustedProxies`, TLS 1.2+, Huma v2 OpenAPI 3.1 | [HTTP Server](/framework/http) |
| **Security & Auth** | Constant-time `X-App-Key`, `APP_DEBUG` docs gate, strict CORS, bounded `LimiterStore`, `RequestID`, **Limen** sessions | [Security](/framework/security) · [Tutorial](/guide/tutorial/02-limen-auth) |
| **gRPC & Clients** | Unary + Stream interceptors, `GRPC_TLS_ENABLED`, `grpc_health_v1`, reflection, `HttpClient` & `GrpcClient` | [gRPC](/framework/grpc) · [Clients](/framework/clients) |
| **Database & Seeders** | SQLite / Postgres / MySQL / SQL Server, safe DSNs, pooling, Atlas / GORM / SQLC, transactional `Seeder`s | [Database](/framework/database) |
| **Events, Errors & Validation** | Generic `EventBus`, canonical `AppError` (`400`–`503`), dedicated `validator/v10` (`validate:` tags & custom rules) | [Events](/framework/events) · [Errors](/framework/errors) |
| **Console & TUI** | Zerolog `prettyWriter`, Gin route redirect, Bubble Tea split-panel TUI dashboard (`--no-tui` for CI/Docker) | [Logging & TUI](/framework/logging) |
| **AI Agent & Skills** | `AGENT.md`, 4 `.agent/rules/`, 6 `.agent/commands/`, 10 `.agent/skills/` with 12 automation scripts | [AI Agent Workspace](/framework/agent-workspace) |

## Quick Start in 30 Seconds

```bash
goforge new myapp github.com/acme/myapp
cd myapp && cp .env.example .env && goforge gen:key
goforge migrate && goforge db:seed && goforge app serve
```
