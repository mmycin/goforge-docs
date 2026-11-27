# 4. Migrations, SQLC & Seeders

Now that `auth` and `task` models are registered in their `di.Module`s, let's manage the database schema with **Atlas**, write type-safe reporting queries with **SQLC**, and populate development data using GoForge's transactional **Seeder Framework**.

---

## 4.1 Automatic Model Discovery

Open `internal/services/kernel.go`. It was regenerated automatically by `goforge gen:service` and delegates model collection to `di.CollectModels`:

```go
func Modules() []di.Module {
	return []di.Module{
		todo.Module(),
		auth.Module(),
		task.Module(),
	}
}

func Model() []any {
	return di.CollectModels(Modules()...)
}
```

`di.CollectModels` deduplicates structs by `reflect.Type` and preserves declaration order (`User`, `Session`, `Verification`, `Account`, `Task`, `TaskAuditLog`, plus `Todo`).

---

## 4.2 Schema-Driven Migrations with Atlas

Inspect the SQL DDL that Atlas will see from your GORM models:

```bash
goforge loader
```

*(Under the hood, `core/database/atlas.hcl` executes `go run ./app/main.go loader`.)*

Generate a versioned SQL migration and apply it:

```bash
goforge gen:migration init_taskforge
goforge migrate
```

This creates a timestamped `.sql` file in `internal/database/migrations/`, updates `atlas.sum`, and applies it to `taskforge.db`.

::: tip Quick Prototyping Alternative
Set `DB_MIGRATOR=gorm` in `.env` and run `goforge migrate` to use `gormDB.AutoMigrate(services.Model()...)` without needing the `atlas` binary.
:::

---

## 4.3 Type-Safe Queries with SQLC

Let's add a SQLC query file for task analytics (`internal/database/queries/task_query.sql`):

```sql
-- name: ListTasksByStatus :many
SELECT id, user_id, title, priority, status, created_at
FROM tasks
WHERE user_id = ? AND status = ?
ORDER BY created_at DESC;

-- name: CountUserTasksByStatus :many
SELECT status, COUNT(*) AS total
FROM tasks
WHERE user_id = ?
GROUP BY status;
```

Check `core/database/sqlc.yaml` (`engine: "sqlite"`, `out: "../../internal/database/gen"`), then generate the Go code:

```bash
sqlc generate --file core/database/sqlc.yaml
```

This generates `internal/database/gen/db.go`, `models.go`, and `task_query.sql.go` in package `sqlc`. You can instantiate it anywhere from `*database.Database`:

```go
gormDB, _ := db.GetGorm()
sqlDB, _ := gormDB.DB()
queries := sqlc.New(sqlDB)
counts, err := queries.CountUserTasksByStatus(ctx, userID)
```

::: warning `goforge gen:sqlc` CLI Note
`goforge gen:sqlc` expects `core/database/gen` while the template's `core/database/sqlc.yaml` outputs to `internal/database/gen`. Running `sqlc generate --file core/database/sqlc.yaml` directly keeps the generated package cleanly in `internal/database/gen`.
:::

---

## 4.4 Transactional Database Seeders

GoForge ships a thread-safe seeder registry (`core/database/seeder.go`) and `DatabaseSeeder` in `internal/database/seeders/`.

Create `internal/database/seeders/user_seeder.go`:

```go
package seeders

import (
	"github.com/acme/taskforge/core/database"
	"github.com/acme/taskforge/internal/services/auth"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

func init() {
	database.RegisterSeeder(&UserSeeder{})
}

type UserSeeder struct{}

func (s *UserSeeder) Name() string { return "UserSeeder" }

func (s *UserSeeder) Run(db *gorm.DB) error {
	hash, err := bcrypt.GenerateFromPassword([]byte("DemoPass123!"), bcrypt.DefaultCost)
	if err != nil {
		return err
	}
	pw := string(hash)

	demo := auth.User{
		Email:     "demo@taskforge.dev",
		Password:  &pw,
		FirstName: "Demo",
		LastName:  "User",
	}
	return db.Where("email = ?", demo.Email).FirstOrCreate(&demo).Error
}
```

Create `internal/database/seeders/task_seeder.go`:

```go
package seeders

import (
	"github.com/acme/taskforge/core/database"
	"github.com/acme/taskforge/internal/services/auth"
	"github.com/acme/taskforge/internal/services/task"
	"gorm.io/gorm"
)

func init() {
	database.RegisterSeeder(&TaskSeeder{})
}

type TaskSeeder struct{}

func (s *TaskSeeder) Name() string { return "TaskSeeder" }

func (s *TaskSeeder) Run(db *gorm.DB) error {
	var user auth.User
	if err := db.Where("email = ?", "demo@taskforge.dev").First(&user).Error; err != nil {
		return err
	}

	seeds := []task.Task{
		{UserID: user.ID, Title: "Configure Limen auth", Priority: "high", Status: "done"},
		{UserID: user.ID, Title: "Review OpenAPI docs", Priority: "medium", Status: "in_progress"},
		{UserID: user.ID, Title: "Write integration tests", Priority: "high", Status: "todo"},
	}

	for _, item := range seeds {
		if err := db.Where("user_id = ? AND title = ?", item.UserID, item.Title).FirstOrCreate(&item).Error; err != nil {
			return err
		}
	}
	return nil
}
```

Update `internal/database/seeders/database_seeder.go` so `DatabaseSeeder` runs both in order inside a single transaction via `database.Call`:

```go
func (s *DatabaseSeeder) Run(db *gorm.DB) error {
	return database.Call(db,
		&UserSeeder{},
		&TaskSeeder{},
	)
}
```

Run the seeders:

```bash
# Run DatabaseSeeder (all seeders)
goforge db:seed

# Or run a single seeder by name
goforge db:seed --class=TaskSeeder
```

*(If any seeder returns an error, `database.Call` rolls back the entire transaction automatically.)*

---

**Next:** [5. Events & Async Audit Logs →](/guide/tutorial/05-events-and-audit)
