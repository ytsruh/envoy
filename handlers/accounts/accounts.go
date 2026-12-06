package accounts

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"strings"

	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
	"app/policies"
)

type NewAccount struct {
	Name string `json:"name"`
}

func (f *NewAccount) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
	)
}

type UpdateAccount struct {
	Name string `json:"name"`
}

func (f *UpdateAccount) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
	)
}

func memberAccountIDs(r *web.Request, userID int64) ([]int64, error) {
	members, err := model.Query[models.AccountMember]().WhereEq("user_id", userID).Get(r)
	if err != nil {
		return nil, err
	}
	ids := make([]int64, 0, len(members))
	for _, m := range members {
		ids = append(ids, m.AccountID)
	}
	return ids, nil
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)
	ids, err := memberAccountIDs(r, user.ID)
	if err != nil {
		return web.Fail(err)
	}
	accounts, err := model.Query[models.Account]().WhereIn("id", ids).OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.JSON(accounts)
	}
	return inertia.Render("Accounts/Index", inertia.Props{"accounts": accounts})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[NewAccount]()
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	var account models.Account
	err = db.Transaction(r, func(ctx context.Context) error {
		account = models.Account{Name: form.Name, Slug: slugify(form.Name, user.ID)}
		if err := model.Create(ctx, &account); err != nil {
			return err
		}
		return model.Create(ctx, &models.AccountMember{AccountID: account.ID, UserID: user.ID, Role: models.RoleOwner})
	})
	if err != nil {
		if db.IsUniqueViolation(err) {
			return web.Invalid("slug", "That account name is taken. Try another.")
		}
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.Created(account)
	}
	return web.RedirectRoute("accounts.show", "account", &account)
}

func Show(r *web.Request) *web.Response {
	account, err := model.FromRoute[models.Account](r, "account")
	if err != nil {
		return web.Fail(err)
	}
	if err := auth.Authorize(r, policies.ViewAccount(&account)); err != nil {
		return web.Fail(err)
	}

	members, err := model.Query[models.AccountMember]().WhereEq("account_id", account.ID).OrderBy("created_at").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	projects, err := model.Query[models.Project]().WhereEq("account_id", account.ID).OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	canManage, err := auth.Can(r, policies.ManageAccount(&account))
	if err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.JSON(map[string]any{"account": account, "members": members, "projects": projects})
	}
	return inertia.Render("Accounts/Show", inertia.Props{
		"account":   account,
		"members":   members,
		"projects":  projects,
		"canManage": canManage,
	})
}

func Update(r *web.Request) *web.Response {
	account, err := model.FromRoute[models.Account](r, "account")
	if err != nil {
		return web.Fail(err)
	}
	if err := auth.Authorize(r, policies.ManageAccount(&account)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[UpdateAccount]()
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Update(r, &account, db.Values{"name": form.Name}); err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.JSON(account)
	}
	return web.RedirectRoute("accounts.show", "account", &account)
}

func Destroy(r *web.Request) *web.Response {
	account, err := model.FromRoute[models.Account](r, "account")
	if err != nil {
		return web.Fail(err)
	}
	if err := auth.Authorize(r, policies.ManageAccount(&account)); err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &account); err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.NoContent()
	}
	return web.RedirectRoute("accounts.index")
}

func slugify(s string, userID int64) string {
	base := strings.ToLower(strings.Join(strings.Fields(s), "-"))
	var b strings.Builder
	for _, r := range base {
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
	var rb [4]byte
	_, _ = rand.Read(rb[:])
	return out + "-" + hex.EncodeToString(rb[:])
}
