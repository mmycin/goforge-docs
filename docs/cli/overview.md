# CLI & App Console Overview

`goforge-cli` provides **24 commands** for scaffolding projects, services, events, commands, configs, protos, migrations, and seeders. Running `goforge` with **no arguments** opens the interactive Bubble Tea **Command Center** (`Project`, `Code Generation`, `Database`, `Maintenance`).

*(Note: The interactive Command Center lists 19 non-destructive/common commands; the 5 destructive `rem:*` commands — `rem:service`, `rem:command`, `rem:proto`, `rem:grpc`, `rem:seeder` — are invoked directly on the CLI.)*

---

## All 24 `goforge` CLI Commands

### Project & Execution
| Command | Purpose | Docs |
|---|---|---|
| `goforge new [name] [module]` | Scaffold project from `goforge-template` (interactive 4-step wizard or 2-arg mode) | [new](/cli/new) |
| `goforge app serve [args...]` | Proxy to `go run app/main.go [args...]` (defaults to `serve`) | [app serve](/cli/app-serve) |

### Code Generation & Removal
| Command | Purpose | Docs |
|---|---|---|
| `goforge gen:service [name]` | Scaffold 8-file service + `.proto` + regenerate `kernel.go` | [service](/cli/service) |
| `goforge rem:service <name>` | Remove service + proto and regenerate `kernel.go` | [service](/cli/service) |
| `goforge gen:event [service]` | Generate `events.go` + `listeners.go` and wire `Invokes` in `module.go` | [event](/cli/event) |
| `goforge gen:command [name]` | Generate Cobra command in `core/console/<name>_cmd.go` | [command](/cli/command) |
| `goforge rem:command <name>` | Delete `core/console/<name>_cmd.go` | [command](/cli/command) |
| `goforge gen:config [name]` | Generate `core/config/<name>.go` and wire into `AllConfig` | [config](/cli/config) |
| `goforge gen:proto [service]` | Compile `.proto` via `protoc`, write `grpc.go`, wire `module.go` | [proto](/cli/proto) |
| `goforge rem:proto` | Remove generated `.pb.go` and `internal/proto/*/gen/` | [proto](/cli/proto) |
| `goforge rem:grpc` | Strip gRPC servers, interceptors, clients, and config | [rem:grpc](/cli/rem-grpc) |

### Database, Migrations, SQLC & Seeders
| Command | Purpose | Docs |
|---|---|---|
| `goforge migrate` | Apply Atlas or GORM AutoMigrate (`DB_MIGRATOR`) | [migrate](/cli/migrate) |
| `goforge loader` | Print SQL DDL generated from `services.Model()` via `gormschema` | [migrate](/cli/migrate) |
| `goforge gen:migration [name]` | Generate Atlas SQL migration + update `atlas.sum` | [migration](/cli/migration) |
| `goforge rem:migration` | Delete latest `.sql` migration file + re-hash `atlas.sum` | [migration](/cli/migration) |
| `goforge db:seed [--class]` | Run `DatabaseSeeder` or a specific seeder in a transaction | [seeder](/cli/seeder) |
| `goforge gen:seeder [name]` | Generate a new seeder in `internal/database/seeders/` | [seeder](/cli/seeder) |
| `goforge rem:seeder <name>` | Delete a seeder file | [seeder](/cli/seeder) |
| `goforge gen:sqlc` | Sync `sqlc.yaml` engine, convert placeholders, run `sqlc generate` | [sqlc](/cli/sqlc) |
| `goforge rem:sqlc` | Remove generated SQLC files and revert `database.go` | [sqlc](/cli/sqlc) |

### Security & Utilities
| Command | Purpose | Docs |
|---|---|---|
| `goforge gen:key` | Generate 32-byte base64 `APP_KEY` in `.env` | [key](/cli/key) |
| `goforge rem:key` | Clear `APP_KEY` in `.env` | [key](/cli/key) |
| `goforge version` | Display styled GoForge version card | [utility](/cli/utility) |
| `goforge readme` | Open interactive 17-step workflow guide | [utility](/cli/utility) |

---

## Built-In App Binary Commands (`go run ./app ...` / `./goforge ...`)

Your compiled GoForge application binary (`core/console`) also embeds its own Cobra commands (running with no args defaults to `serve`):

| Command | Flags | Purpose |
|---|---|---|
| `serve` | `--no-tui` | Validate `APP_KEY` and start HTTP (+ optional gRPC) server |
| `migrate` | — | Run `atlas migrate apply` or `gormDB.AutoMigrate` |
| `db:seed` | `--class` (default `DatabaseSeeder`) | Execute registered seeder(s) |
| `loader` | — *(excluded in `-tags prod`)* | Output GORM schema DDL for Atlas |
| `<custom>` | custom | Any command added in `core/console/` via `gen:command` |
