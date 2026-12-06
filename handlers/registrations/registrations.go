package registrations

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"strings"

	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type SignUp struct {
	Name     string `json:"name"`
	Email    string `json:"email" transform:"lowercase"`
	Password string `json:"password"`
}

func (f *SignUp) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Email, rule.Required, rule.Email, model.Unique[models.User]()),
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password, rule.Confirmed),
	)
}

func Create(r *web.Request) *web.Response {
	if r.ExpectsJSON() {
		return web.JSON(map[string]any{"message": "Register with name, email, password, password_confirmation."})
	}
	return inertia.Render("Auth/Register")
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[SignUp]()
	if err != nil {
		return web.Fail(err)
	}

	hashed, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	var user models.User
	err = db.Transaction(r, func(ctx context.Context) error {
		user = models.User{Name: form.Name, Email: form.Email, Password: hashed}
		if err := model.Create(ctx, &user); err != nil {
			return err
		}
		account := models.Account{
			Name: form.Name + "'s account",
			Slug: fmt.Sprintf("%s-%d-%s", slugify(form.Name), user.ID, randHex(4)),
		}
		if err := model.Create(ctx, &account); err != nil {
			return err
		}
		member := models.AccountMember{AccountID: account.ID, UserID: user.ID, Role: models.RoleOwner}
		return model.Create(ctx, &member)
	})
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Login(r, &user, false); err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.Created(user)
	}
	return auth.RedirectIntendedRoute("dashboard")
}

func slugify(s string) string {
	s = strings.ToLower(strings.Join(strings.Fields(s), "-"))
	var b strings.Builder
	for _, r := range s {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '-' {
			b.WriteRune(r)
		} else {
			b.WriteRune('-')
		}
	}
	out := strings.Trim(b.String(), "-")
	for strings.Contains(out, "--") {
		out = strings.ReplaceAll(out, "--", "-")
	}
	if out == "" {
		out = "account"
	}
	if len(out) > 40 {
		out = out[:40]
	}
	return out
}

func randHex(n int) string {
	b := make([]byte, n)
	_, _ = rand.Read(b)
	return hex.EncodeToString(b)
}
