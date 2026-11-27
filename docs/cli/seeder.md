# Seeders (`db:seed`, `gen:seeder`, `rem:seeder`)

Manage and execute transactional database seeders under `internal/database/seeders/`.

## `goforge db:seed`

Executes `DatabaseSeeder` by default, or a specific seeder with `--class` / `-c`:

```bash
goforge db:seed
goforge db:seed --class=TodoSeeder
goforge db:seed -c UserSeeder
```

You can also run the built-in app binary command directly:

```bash
go run ./app db:seed --class=DatabaseSeeder
```

## `goforge gen:seeder [name]`

Creates `internal/database/seeders/<name>_seeder.go` implementing `database.Seeder` (`Name()`, `Run(*gorm.DB) error`) and registering itself in `init()` via `database.RegisterSeeder(...)`.

```bash
goforge gen:seeder user
```

::: warning Module Import Check
In `goforge-cli` `497b0a8`, `gen:seeder` currently hardcodes `"github.com/mmycin/goforge/core/database"` in the generated template. If your project uses a custom module path (e.g. `github.com/acme/taskforge`), update that import line in `internal/database/seeders/<name>_seeder.go`.
:::

## `goforge rem:seeder <name>`

Prompts for confirmation and deletes `internal/database/seeders/<name>_seeder.go`.
