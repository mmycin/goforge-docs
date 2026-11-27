# `goforge gen:event`

Scaffolds typed events and audit listeners for an existing service and wires `RegisterListeners` into `module.go`.

## Syntax

```bash
goforge gen:event [service]
```

If `[service]` is omitted, opens an interactive service picker listing subdirectories in `internal/services/`.

## Files Created & Modified

- Creates `internal/services/<service>/events.go` (`Event<Type>Created`, `Event<Type>Updated`, `Event<Type>Deleted` constants and structs).
- Creates `internal/services/<service>/listeners.go` (`AuditOn<Type>Created/Updated/Deleted` + `RegisterListeners(bus *coreevents.EventBus, db *database.Database) error`).
- Patches `internal/services/<service>/module.go` (idempotently inserts `RegisterListeners` into `Invokes: []any{...}`).
