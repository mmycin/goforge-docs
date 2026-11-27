# 7. gRPC Service & Typed Clients

GoForge boots a **gRPC server** alongside HTTP whenever `GRPC_ENABLE=true`, complete with unary & stream interceptors (Recovery, Logger, `x-app-key` auth, per-IP rate limiting), `grpc_health_v1`, and optional server reflection.

---

## 7.1 Define `internal/proto/task/task.proto`

Update `internal/proto/task/task.proto` with unary CRUD and a server-streaming RPC:

```protobuf
syntax = "proto3";

package task;

option go_package = "github.com/acme/taskforge/internal/proto/task/gen";

service TaskService {
  rpc CreateTask (CreateTaskRequest) returns (TaskResponse);
  rpc GetTask (GetTaskRequest) returns (TaskResponse);
  rpc ListTasks (ListTasksRequest) returns (ListTasksResponse);
  rpc CompleteTask (CompleteTaskRequest) returns (TaskResponse);
  rpc WatchTasks (ListTasksRequest) returns (stream TaskResponse);
}

message TaskItem {
  uint64 id = 1;
  uint64 user_id = 2;
  string title = 3;
  string description = 4;
  string priority = 5;
  string status = 6;
}

message CreateTaskRequest {
  uint64 user_id = 1;
  string title = 2;
  string description = 3;
  string priority = 4;
}

message GetTaskRequest {
  uint64 user_id = 1;
  uint64 id = 2;
}

message CompleteTaskRequest {
  uint64 user_id = 1;
  uint64 id = 2;
}

message ListTasksRequest {
  uint64 user_id = 1;
  string status = 2;
}

message TaskResponse {
  TaskItem task = 1;
}

message ListTasksResponse {
  repeated TaskItem tasks = 1;
}
```

Compile the proto and wire `NewTaskGRPC` into `internal/services/task/module.go`:

```bash
goforge gen:proto task
```

This generates `internal/proto/task/gen/task.pb.go` + `task_grpc.pb.go`, scaffolds `internal/services/task/grpc.go`, and adds `NewTaskGRPC` to `Providers` in `module.go` (auto-collected as `server.GRPCRegistry`).

---

## 7.2 Implement `internal/services/task/grpc.go`

Inject `*TaskService` into `NewTaskGRPC` and map `apperrors` to standard gRPC status codes:

```go
package task

import (
	"context"

	apperrors "github.com/acme/taskforge/core/errors"
	pb "github.com/acme/taskforge/internal/proto/task/gen"
	"google.golang.org/grpc"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
)

type TaskGRPC struct {
	pb.UnimplementedTaskServiceServer
	service *TaskService
}

func NewTaskGRPC(service *TaskService) *TaskGRPC {
	return &TaskGRPC{service: service}
}

func (g *TaskGRPC) Register(s *grpc.Server) {
	pb.RegisterTaskServiceServer(s, g)
}

func toProtoTask(t *Task) *pb.TaskItem {
	return &pb.TaskItem{
		Id:          t.ID,
		UserId:      t.UserID,
		Title:       t.Title,
		Description: t.Description,
		Priority:    t.Priority,
		Status:      t.Status,
	}
}

func toGRPCError(err error) error {
	switch {
	case apperrors.IsNotFound(err):
		return status.Error(codes.NotFound, err.Error())
	case apperrors.IsBadRequest(err), apperrors.IsUnprocessable(err):
		return status.Error(codes.InvalidArgument, err.Error())
	case apperrors.IsConflict(err):
		return status.Error(codes.AlreadyExists, err.Error())
	default:
		return status.Error(codes.Internal, "internal error")
	}
}

func (g *TaskGRPC) CreateTask(ctx context.Context, req *pb.CreateTaskRequest) (*pb.TaskResponse, error) {
	t, err := g.service.Create(ctx, req.UserId, req.Title, req.Description, req.Priority, nil)
	if err != nil {
		return nil, toGRPCError(err)
	}
	return &pb.TaskResponse{Task: toProtoTask(t)}, nil
}

func (g *TaskGRPC) GetTask(ctx context.Context, req *pb.GetTaskRequest) (*pb.TaskResponse, error) {
	t, err := g.service.GetByIDForUser(ctx, req.UserId, req.Id)
	if err != nil {
		return nil, toGRPCError(err)
	}
	return &pb.TaskResponse{Task: toProtoTask(t)}, nil
}

func (g *TaskGRPC) ListTasks(ctx context.Context, req *pb.ListTasksRequest) (*pb.ListTasksResponse, error) {
	tasks, err := g.service.ListByUser(ctx, req.UserId, ListFilter{Status: req.Status})
	if err != nil {
		return nil, toGRPCError(err)
	}
	items := make([]*pb.TaskItem, 0, len(tasks))
	for i := range tasks {
		items = append(items, toProtoTask(&tasks[i]))
	}
	return &pb.ListTasksResponse{Tasks: items}, nil
}

func (g *TaskGRPC) CompleteTask(ctx context.Context, req *pb.CompleteTaskRequest) (*pb.TaskResponse, error) {
	t, err := g.service.Complete(ctx, req.UserId, req.Id)
	if err != nil {
		return nil, toGRPCError(err)
	}
	return &pb.TaskResponse{Task: toProtoTask(t)}, nil
}

func (g *TaskGRPC) WatchTasks(req *pb.ListTasksRequest, stream pb.TaskService_WatchTasksServer) error {
	tasks, err := g.service.ListByUser(stream.Context(), req.UserId, ListFilter{Status: req.Status})
	if err != nil {
		return toGRPCError(err)
	}
	for i := range tasks {
		if err := stream.Send(&pb.TaskResponse{Task: toProtoTask(&tasks[i])}); err != nil {
			return err
		}
	}
	return nil
}
```

---

## 7.3 Test with `grpcurl`

With `goforge app serve --no-tui` running and `GRPC_REFLECTION=true`:

```bash
export APP_KEY=$(grep '^APP_KEY=' .env | cut -d= -f2-)

# List services via reflection
grpcurl -plaintext -H "x-app-key: $APP_KEY" 127.0.0.1:50051 list

# Standard gRPC health check
grpcurl -plaintext -H "x-app-key: $APP_KEY" 127.0.0.1:50051 grpc.health.v1.Health/Check

# List tasks for user 1
grpcurl -plaintext -H "x-app-key: $APP_KEY" \
  -d '{"user_id": 1}' \
  127.0.0.1:50051 task.TaskService/ListTasks
```

---

## 7.4 Consume Both APIs with `boot/client`

GoForge ships `boot/client` for internal or service-to-service calls with automatic `X-App-Key` / `x-app-key` propagation:

```go
package main

import (
	"context"
	"fmt"
	"io"
	"log"
	"os"
	"time"

	"github.com/acme/taskforge/boot/client"
	pb "github.com/acme/taskforge/internal/proto/task/gen"
)

func main() {
	appKey := os.Getenv("APP_KEY")
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	// 1. Typed HTTP client (clones requests, attaches X-App-Key)
	httpClient := client.NewHttpClient(
		client.WithTimeout(10*time.Second),
		client.WithHttpAppKey(appKey),
	)
	resp, err := httpClient.GetWithContext(ctx, "http://127.0.0.1:3000/ready")
	if err != nil {
		log.Fatal(err)
	}
	_ = resp.Body.Close()
	fmt.Println("HTTP /ready:", resp.StatusCode)

	// 2. Typed gRPC client (unary + stream X-App-Key metadata)
	grpcClient, err := client.NewGrpcClient(
		"127.0.0.1:50051",
		client.WithAppKey(appKey),
		client.WithStreamAppKey(appKey),
	)
	if err != nil {
		log.Fatal(err)
	}
	defer grpcClient.Close()

	stub := pb.NewTaskServiceClient(grpcClient.Conn())
	stream, err := stub.WatchTasks(ctx, &pb.ListTasksRequest{UserId: 1})
	if err != nil {
		log.Fatal(err)
	}
	for {
		item, err := stream.Recv()
		if err == io.EOF {
			break
		}
		if err != nil {
			log.Fatal(err)
		}
		fmt.Printf("Task #%d: %s (%s)\n", item.Task.Id, item.Task.Title, item.Task.Status)
	}
}
```

---

**Next:** [8. TUI Dashboard & Custom Commands →](/guide/tutorial/08-console-tui-and-commands)
