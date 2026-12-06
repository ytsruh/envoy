package environmentimports

import (
	"go.laravel.com/auth"
	"go.laravel.com/crypt"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
	"app/policies"
	"app/support/envfile"
)

type ImportEnv struct {
	Content string `json:"content"`
}

func (f *ImportEnv) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Content, rule.Required, rule.Max(200000)),
	)
}

func Create(r *web.Request) *web.Response {
	env, err := model.FromRoute[models.Environment](r, "environment")
	if err != nil {
		return web.Fail(err)
	}
	project, err := model.Find[models.Project](r, env.ProjectID)
	if err != nil {
		return web.Fail(err)
	}
	if err := auth.Authorize(r, policies.EditProject(&project)); err != nil {
		return web.Fail(err)
	}
	if r.ExpectsJSON() {
		return web.JSON(map[string]any{"environment": env, "project": project})
	}
	return inertia.Render("Environments/Import", inertia.Props{"environment": env, "project": project})
}

func Store(r *web.Request) *web.Response {
	env, err := model.FromRoute[models.Environment](r, "environment")
	if err != nil {
		return web.Fail(err)
	}
	project, err := model.Find[models.Project](r, env.ProjectID)
	if err != nil {
		return web.Fail(err)
	}
	if err := auth.Authorize(r, policies.EditProject(&project)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[ImportEnv]()
	if err != nil {
		return web.Fail(err)
	}

	entries, err := envfile.Parse(form.Content)
	if err != nil {
		return web.Invalid("content", err.Error())
	}

	created, updated := 0, 0
	for _, e := range entries {
		existing, ferr := model.Query[models.Variable]().
			WhereEq("environment_id", env.ID).
			WhereEq("key", e.Key).
			First(r)
		if ferr != nil {
			if !db.IsNotFound(ferr) {
				return web.Fail(ferr)
			}
			v := models.Variable{
				EnvironmentID: env.ID,
				Key:           e.Key,
				Value:         crypt.NewEncrypted(e.Value),
			}
			if cerr := model.Create(r, &v); cerr != nil {
				return web.Fail(cerr)
			}
			created++
			continue
		}
		if existing.Value.Value == e.Value {
			continue
		}
		if uerr := model.Update(r, &existing, db.Values{"value": crypt.NewEncrypted(e.Value)}); uerr != nil {
			return web.Fail(uerr)
		}
		updated++
	}

	if r.ExpectsJSON() {
		return web.JSON(map[string]any{"created": created, "updated": updated, "total": len(entries)})
	}
	inertia.Flash(r, "toast", pluralize(created, updated))
	return web.RedirectRoute("projects.show", "project", &project)
}

func pluralize(created, updated int) string {
	if created == 0 && updated == 0 {
		return "No changes — everything is already in sync."
	}
	return itoa(created) + " created, " + itoa(updated) + " updated."
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	var b [20]byte
	i := len(b)
	for n > 0 {
		i--
		b[i] = byte('0' + n%10)
		n /= 10
	}
	return string(b[i:])
}
