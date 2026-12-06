package profile

import (
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type UpdateProfile struct {
	Name string `json:"name"`
}

func (f *UpdateProfile) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
	)
}

func Show(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	if r.ExpectsJSON() {
		return web.JSON(user)
	}
	return inertia.Render("Settings/Profile", inertia.Props{
		"user": user,
	})
}

func Update(r *web.Request) *web.Response {
	user := models.CurrentUser(r)

	form, err := r.Validate[UpdateProfile]()
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Update(r, user, db.Values{"name": form.Name}); err != nil {
		return web.Fail(err)
	}
	user.Name = form.Name

	if r.ExpectsJSON() {
		return web.JSON(user)
	}
	inertia.Flash(r, "toast", "Profile updated.")
	return web.RedirectRoute("profile.edit")
}
