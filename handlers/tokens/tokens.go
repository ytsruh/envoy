package tokens

import (
	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type NewToken struct {
	Name string `json:"name"`
}

func (f *NewToken) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
	)
}

func Index(r *web.Request) *web.Response {
	user := models.CurrentUser(r)
	toks, err := model.Query[models.PersonalAccessToken]().
		WhereEq("user_id", user.ID).
		OrderByDesc("created_at").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.JSON(toks)
	}
	plain, _ := r.Session().Pull[string]("token_plaintext")
	return inertia.Render("Settings/Tokens/Index", inertia.Props{
		"tokens":         toks,
		"plainTextToken": plain,
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[NewToken]()
	if err != nil {
		return web.Fail(err)
	}

	plaintext, hashed, err := newPlaintextToken()
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	tok := models.PersonalAccessToken{UserID: user.ID, Name: form.Name, TokenHash: hashed}
	if err := model.Create(r, &tok); err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.Created(map[string]any{"id": tok.ID, "name": tok.Name, "token": plaintext})
	}
	r.Session().Flash("token_plaintext", plaintext)
	inertia.Flash(r, "toast", "Token created. Copy it now — it won't be shown again.")
	return web.RedirectRoute("tokens.index")
}

func Destroy(r *web.Request) *web.Response {
	tok, err := model.FromRoute[models.PersonalAccessToken](r, "token")
	if err != nil {
		return web.Fail(err)
	}
	user := models.CurrentUser(r)
	if tok.UserID != user.ID {
		return web.Fail(auth.DenyAsNotFound())
	}

	if err := model.Delete(r, &tok); err != nil {
		return web.Fail(err)
	}

	_ = db.Values{}

	if r.ExpectsJSON() {
		return web.NoContent()
	}
	return web.RedirectRoute("tokens.index")
}
