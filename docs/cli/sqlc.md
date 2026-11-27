# `gen:sqlc` & `rem:sqlc`

Generate type-safe Go database code from SQL files in `internal/database/queries/`.

## `goforge gen:sqlc`

1. Reads `DB_CONNECTION` from `.env` (`sqlite` / `mysql` / `postgres` → `postgresql`).
2. Updates `engine:` in `core/database/sqlc.yaml`.
3. Converts query placeholders in `internal/database/queries/*.sql` (`?` ↔ `$1, $2, ...`).
4. Runs `sqlc generate --file core/database/sqlc.yaml`.

::: warning Output Path Note (`internal/database/gen` vs `core/database/gen`)
`goforge-template`'s `core/database/sqlc.yaml` outputs generated code to `../../internal/database/gen`, whereas `goforge gen:sqlc` / `rem:sqlc` currently look for `core/database/gen` when patching `core/database/database.go`.

Recommended workflow: run `sqlc generate --file core/database/sqlc.yaml` directly and instantiate `sqlc.New(sqlDB)` from `internal/database/gen` in your service or repository.
:::

## `goforge rem:sqlc`

Removes generated SQLC output and reverts `core/database/database.go`.
