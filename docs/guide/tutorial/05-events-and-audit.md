# 5. Events & Async Audit Logs

GoForge includes a generic, topic-based in-process `EventBus` (`core/events`) with buffered async dispatch, synchronous dispatch, panic recovery, and graceful shutdown draining.

Let's wire audit logging for `task` lifecycle events.

---

## 5.1 Scaffold Event Files

Run `goforge gen:event` for the `task` service:

```bash
goforge gen:event task
```

This creates `internal/services/task/events.go` and `internal/services/task/listeners.go`, and patches `internal/services/task/module.go` to add `RegisterListeners` to `Invokes: []any{RegisterListeners}`.

---

## 5.2 Define Event Topics & Payloads (`internal/services/task/events.go`)

```go
package task

import "time"

const (
	EventTaskCreated   = "task.created"
	EventTaskCompleted = "task.completed"
	EventTaskDeleted   = "task.deleted"
)

type TaskCreated struct {
	TaskID    uint64
	UserID    uint64
	Title     string
	CreatedAt time.Time
}

type TaskCompleted struct {
	TaskID      uint64
	UserID      uint64
	CompletedAt time.Time
}

type TaskDeleted struct {
	TaskID    uint64
	UserID    uint64
	DeletedAt time.Time
}
```

---

## 5.3 Implement Listeners & DI Registration (`internal/services/task/listeners.go`)

Each listener implements `events.Listener[T]` (`Handle(ctx context.Context, event T) error`) and writes a `TaskAuditLog` row with a 5-second bounded context:

```go
package task

import (
	"context"
	"fmt"
	"time"

	"github.com/acme/taskforge/core/database"
	"github.com/acme/taskforge/core/events"
)

type AuditOnTaskCreated struct{ db *database.Database }
type AuditOnTaskCompleted struct{ db *database.Database }
type AuditOnTaskDeleted struct{ db *database.Database }

var (
	_ events.Listener[TaskCreated]   = (*AuditOnTaskCreated)(nil)
	_ events.Listener[TaskCompleted] = (*AuditOnTaskCompleted)(nil)
	_ events.Listener[TaskDeleted]   = (*AuditOnTaskDeleted)(nil)
)

func writeAudit(ctx context.Context, db *database.Database, action string, taskID, userID uint64, note string) error {
	gormDB, err := db.GetGorm()
	if err != nil {
		return err
	}
	writeCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()

	return gormDB.WithContext(writeCtx).Create(&TaskAuditLog{
		Action: action,
		TaskID: taskID,
		UserID: userID,
		Note:   note,
	}).Error
}

func (l *AuditOnTaskCreated) Handle(ctx context.Context, e TaskCreated) error {
	return writeAudit(ctx, l.db, EventTaskCreated, e.TaskID, e.UserID, fmt.Sprintf("created %q", e.Title))
}

func (l *AuditOnTaskCompleted) Handle(ctx context.Context, e TaskCompleted) error {
	return writeAudit(ctx, l.db, EventTaskCompleted, e.TaskID, e.UserID, "marked done")
}

func (l *AuditOnTaskDeleted) Handle(ctx context.Context, e TaskDeleted) error {
	return writeAudit(ctx, l.db, EventTaskDeleted, e.TaskID, e.UserID, "deleted task")
}

// RegisterListeners is invoked automatically by DI during container.Build().
func RegisterListeners(bus *events.EventBus, db *database.Database) {
	events.On(bus, EventTaskCreated, &AuditOnTaskCreated{db: db})
	events.On(bus, EventTaskCompleted, &AuditOnTaskCompleted{db: db})
	events.On(bus, EventTaskDeleted, &AuditOnTaskDeleted{db: db})
}
```

---

## 5.4 Dispatch Async Events Safely (`context.WithoutCancel`)

Update `Create`, `Complete`, and `Delete` in `internal/services/task/service.go` to dispatch events:

```go
// Inside Create(), after gormDB.WithContext(ctx).Create(t) succeeds:
events.Dispatch(context.WithoutCancel(ctx), s.bus, EventTaskCreated, TaskCreated{
	TaskID:    t.ID,
	UserID:    userID,
	Title:     t.Title,
	CreatedAt: t.CreatedAt,
})

// Inside Complete(), after Update() succeeds:
events.Dispatch(context.WithoutCancel(ctx), s.bus, EventTaskCompleted, TaskCompleted{
	TaskID:      t.ID,
	UserID:      userID,
	CompletedAt: time.Now().UTC(),
})

// Inside Delete(), after RowsAffected > 0:
events.Dispatch(context.WithoutCancel(ctx), s.bus, EventTaskDeleted, TaskDeleted{
	TaskID:    taskID,
	UserID:    userID,
	DeletedAt: time.Now().UTC(),
})
```

::: warning Always use `context.WithoutCancel(ctx)` for async `events.Dispatch`
When an HTTP handler returns `201 Created`, `net/http` cancels `c.Request.Context()`. Passing the raw `ctx` into an async listener causes `gormDB.WithContext(ctx)` to fail with `context canceled`. `context.WithoutCancel(ctx)` preserves trace/request values while detaching cancellation!
:::

If you ever need **synchronous** execution (for example, failing the request if a listener returns an error), use `events.DispatchSync`:

```go
if err := events.DispatchSync(ctx, s.bus, EventTaskCreated, payload); err != nil {
	return nil, apperrors.ErrInternalServer("audit hook failed").Wrap(err)
}
```

On `SIGINT` / `SIGTERM`, `boot/kernel.go` runs `OnStop` hooks in **LIFO order**, so `EventBus.Shutdown(drainCtx)` drains all queued audit events **before** `Database.Close()` closes the SQLite/Postgres pool.

---

**Next:** [6. Interactive OpenAPI Docs →](/guide/tutorial/06-openapi-docs)
