import { defineConfig } from 'vitepress'

const base = process.env.VITEPRESS_BASE || '/'

export default defineConfig({
  base,
  title: 'GoForge',
  description: 'A production-ready Go application framework with modular DI, HTTP + gRPC servers, Huma OpenAPI docs, event bus, and interactive TUI',
  head: [
    ['link', { rel: 'icon', href: `${base}logo_without_bg.png` }],
    ['meta', { name: 'theme-color', content: '#00adb5' }],
  ],

  themeConfig: {
    logo: '/logo_without_bg.png',
    siteTitle: 'GoForge',

    nav: [
      { text: 'Guide', link: '/guide/introduction' },
      { text: 'Features', link: '/guide/features' },
      { text: 'Tutorial', link: '/guide/tutorial/01-project-setup' },
      { text: 'Framework', link: '/framework/architecture' },
      { text: 'AI Agents', link: '/framework/agent-workspace' },
      { text: 'CLI', link: '/cli/overview' },
      { text: 'Deployment', link: '/deployment/build' },
      {
        text: 'v2.x',
        items: [
          { text: 'Changelog', link: '/changelog' },
          { text: 'CLI Repo', link: 'https://github.com/mmycin/GoForge' },
          { text: 'Template Repo', link: 'https://github.com/mmycin/goforge-template' },
        ],
      },
    ],

    sidebar: {
      '/guide/': [
        {
          text: 'Getting Started',
          items: [
            { text: 'Introduction', link: '/guide/introduction' },
            { text: 'Features at a Glance', link: '/guide/features' },
            { text: 'Installation', link: '/guide/installation' },
            { text: 'Quick Start', link: '/guide/quick-start' },
          ],
        },
        {
          text: 'Tutorial — Build TaskForge (Auth, CRUD, Docs)',
          items: [
            { text: '1. Project Setup & Config', link: '/guide/tutorial/01-project-setup' },
            { text: '2. Authentication with Limen', link: '/guide/tutorial/02-limen-auth' },
            { text: '3. Protected CRUD Service', link: '/guide/tutorial/03-task-crud' },
            { text: '4. Migrations, SQLC & Seeders', link: '/guide/tutorial/04-database-migrations-seeders' },
            { text: '5. Events & Async Audit Logs', link: '/guide/tutorial/05-events-and-audit' },
            { text: '6. Interactive OpenAPI Docs', link: '/guide/tutorial/06-openapi-docs' },
            { text: '7. gRPC Service & Typed Clients', link: '/guide/tutorial/07-grpc-and-clients' },
            { text: '8. TUI Dashboard & Custom Commands', link: '/guide/tutorial/08-console-tui-and-commands' },
            { text: '9. Testing & Docker Deployment', link: '/guide/tutorial/09-testing-and-deployment' },
          ],
        },
      ],
      '/framework/': [
        {
          text: 'Core Architecture',
          items: [
            { text: 'Architecture & Lifecycle', link: '/framework/architecture' },
            { text: 'Dependency Injection', link: '/framework/di' },
            { text: 'Configuration', link: '/framework/configuration' },
            { text: 'Services & Modules', link: '/framework/services' },
          ],
        },
        {
          text: 'Servers, Security & Clients',
          items: [
            { text: 'HTTP Server & OpenAPI', link: '/framework/http' },
            { text: 'Security & Authentication', link: '/framework/security' },
            { text: 'gRPC Server & Interceptors', link: '/framework/grpc' },
            { text: 'HTTP & gRPC Clients', link: '/framework/clients' },
          ],
        },
        {
          text: 'Data, Events & Primitives',
          items: [
            { text: 'Database, Migrations & Seeders', link: '/framework/database' },
            { text: 'Event Bus', link: '/framework/events' },
            { text: 'Error Handling', link: '/framework/errors' },
            { text: 'Validation', link: '/framework/validation' },
          ],
        },
        {
          text: 'Observability, Testing & Ecosystem',
          items: [
            { text: 'Logging & TUI Dashboard', link: '/framework/logging' },
            { text: 'Testing', link: '/framework/testing' },
            { text: 'AI Agent & Skills', link: '/framework/agent-workspace' },
            { text: 'Plugins', link: '/framework/plugins' },
          ],
        },
      ],
      '/cli/': [
        {
          text: 'Getting Started',
          items: [
            { text: 'Overview', link: '/cli/overview' },
            { text: 'new', link: '/cli/new' },
            { text: 'app serve & Binary Commands', link: '/cli/app-serve' },
          ],
        },
        {
          text: 'Code Generation',
          items: [
            { text: 'gen:service / rem:service', link: '/cli/service' },
            { text: 'gen:event', link: '/cli/event' },
            { text: 'gen:command / rem:command', link: '/cli/command' },
            { text: 'gen:config', link: '/cli/config' },
            { text: 'gen:proto / rem:proto', link: '/cli/proto' },
            { text: 'rem:grpc', link: '/cli/rem-grpc' },
          ],
        },
        {
          text: 'Database & Seeders',
          items: [
            { text: 'migrate & loader', link: '/cli/migrate' },
            { text: 'gen:migration / rem:migration', link: '/cli/migration' },
            { text: 'Seeders (db:seed, gen:seeder)', link: '/cli/seeder' },
            { text: 'gen:sqlc / rem:sqlc', link: '/cli/sqlc' },
          ],
        },
        {
          text: 'Security & Utilities',
          items: [
            { text: 'gen:key / rem:key', link: '/cli/key' },
            { text: 'version & readme', link: '/cli/utility' },
          ],
        },
      ],
      '/deployment/': [
        {
          text: 'Deployment & Operations',
          items: [
            { text: 'Building the Binary', link: '/deployment/build' },
            { text: 'Docker & Compose', link: '/deployment/docker' },
            { text: 'Production Guide', link: '/deployment/production' },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/mmycin/GoForge' },
    ],

    footer: {
      message: 'Released under the Apache-2.0 License.',
      copyright: 'Copyright © 2025–2026 Tahcin Ul Karim Mycin',
    },

    search: {
      provider: 'local',
    },

    editLink: {
      pattern: 'https://github.com/mmycin/goforge-docs/edit/main/docs/:path',
      text: 'Edit this page on GitHub',
    },
  },
})
