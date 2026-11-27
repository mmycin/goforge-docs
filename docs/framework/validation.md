# Validation (`core/validator`)

`github.com/mmycin/goforge/core/validator` wraps `go-playground/validator/v10` with English translations and JSON field-name resolution.

---

## How It Works (`setup.go`)

- Uses a **dedicated `validator.New()` instance** reading `validate:` struct tags (decoupled from Gin's internal `binding:` validator engine).
- Registers English default translations (`universal-translator` + `translations/en`).
- Extracts field names from `json:"..."` tags, **stripping options** like `,omitempty` (e.g., `json:"due_date,omitempty"` reports `"due_date"`), ignoring `json:"-"`, and falling back to the Go field name if untagged.

---

## Validating Structs (`validate.go`)

```go
type FieldError struct {
	Field   string `json:"field"`
	Message string `json:"message"`
}
```

`corevalidator.Validate(s any) *apperrors.AppError`:
- Returns `nil` when valid.
- Returns `422 UNPROCESSABLE_ENTITY` (`"validation failed"`) with `Details: []FieldError` on `validator.ValidationErrors`.

```go
type CreateTodoRequest struct {
	Title       string `json:"title" validate:"required,min=1,max=255"`
	Description string `json:"description" validate:"max=1000"`
}

if appErr := corevalidator.Validate(req); appErr != nil {
	_ = c.Error(appErr)
	return
}
```

---

## Custom Validation Rules (`rules.go`)

Register custom rules in `init()`:

- `RegisterRule(tag string, fn validator.Func) error`
- `RegisterRuleWithMessage(tag string, fn validator.Func, message string) error` — registers both the validator function and an English translation template (`{0}` is replaced by the JSON field name).

```go
func init() {
	_ = corevalidator.RegisterRuleWithMessage(
		"slug",
		func(fl validator.FieldLevel) bool {
			return slugRegex.MatchString(fl.Field().String())
		},
		"{0} must be a lowercase URL slug",
	)
}
```
