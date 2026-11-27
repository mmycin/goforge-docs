# `gen:service` & `rem:service`

Manage vertical-slice services under `internal/services/` and their `.proto` definitions.

## `goforge gen:service [name]`

Prompts via TUI if `[name]` is omitted.

### Files Created
- `internal/services/<name>/module.go` — `Module() di.Module` with `Providers`, empty `Invokes`, and `Models: []any{&<TypeName>{}}`
- `internal/services/<name>/model.go` — GORM model struct + `To<TypeName>Model()`
- `internal/services/<name>/service.go` — `New<TypeName>Service(db *database.Database)`
- `internal/services/<name>/handler.go` — `Create<TypeName>Request`, `GetAll`, `GetByID`, `Create`
- `internal/services/<name>/routes.go` — `<TypeName>Routes` registering `/api/<name>s`
- `internal/services/<name>/docs.go` — `<TypeName>Docs` (Huma v2 at `/api/docs/<name>`)
- `internal/services/<name>/grpc.go` — placeholder stub
- `internal/proto/<name>/<name>.proto` — proto3 CRUD service definition

### Composition Root Update
Scans all subdirectories in `internal/services/*` containing `module.go`, regenerates `internal/services/kernel.go` (`Modules()` & `Model()`), and deletes legacy `kernel_models.go` if present.

---

## `goforge rem:service <name>`

::: warning Destructive Command
Requires `<name>` (`ExactArgs(1)`), prompts for confirmation, recursively deletes `internal/services/<name>/` and `internal/proto/<name>/`, and regenerates `internal/services/kernel.go`.
:::
