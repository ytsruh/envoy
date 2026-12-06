package accountmembers

import (
	"go.laravel.com/auth"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
	"app/policies"
)

type NewMember struct {
	Email string `json:"email" transform:"lowercase"`
	Role  string `json:"role"`
}

func (f *NewMember) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Email, rule.Required, rule.Email),
		rule.Field(&f.Role, rule.Required, rule.In("owner", "editor", "viewer")),
	)
}

func Store(r *web.Request) *web.Response {
	account, err := model.FromRoute[models.Account](r, "account")
	if err != nil {
		return web.Fail(err)
	}
	if err := auth.Authorize(r, policies.ManageAccount(&account)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[NewMember]()
	if err != nil {
		return web.Fail(err)
	}

	invitee, err := model.Query[models.User]().WhereEq("email", form.Email).First(r)
	if err != nil {
		return web.Invalid("email", "No user with that email address.")
	}

	existing, err := model.Query[models.AccountMember]().
		WhereEq("account_id", account.ID).
		WhereEq("user_id", invitee.ID).
		First(r)
	if err == nil {
		_ = existing
		return web.Invalid("email", "That user is already a member.")
	}

	member := models.AccountMember{AccountID: account.ID, UserID: invitee.ID, Role: models.Role(form.Role)}
	if err := model.Create(r, &member); err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.Created(member)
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

	member, err := model.FromRoute[models.AccountMember](r, "member")
	if err != nil {
		return web.Fail(err)
	}
	if member.AccountID != account.ID {
		return web.Fail(auth.DenyAsNotFound())
	}

	if member.UserID == models.CurrentUser(r).ID {
		count, err := model.Query[models.AccountMember]().WhereEq("account_id", account.ID).Count(r)
		if err != nil {
			return web.Fail(err)
		}
		if count <= 1 {
			return web.Invalid("member", "You can't remove the last member.")
		}
	}

	if err := model.Delete(r, &member); err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.NoContent()
	}
	return web.RedirectRoute("accounts.show", "account", &account)
}
