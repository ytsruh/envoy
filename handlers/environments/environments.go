package environments

import (
	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
	"app/policies"
)

type NewEnvironment struct {
	Name        string  `json:"name"`
	Description *string `json:"description"`
}

func (f *NewEnvironment) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Description, rule.Max(2000)),
	)
}

type UpdateEnvironment struct {
	Name        string  `json:"name"`
	Description *string `json:"description"`
}

func (f *UpdateEnvironment) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Description, rule.Max(2000)),
	)
}

func projectFromRoute(r *web.Request, param string) (*models.Project, *web.Response) {
	project, err := model.FromRoute[models.Project](r, param)
	if err != nil {
		return nil, web.Fail(err)
	}
	return &project, nil
}

func Store(r *web.Request) *web.Response {
	project, fail := projectFromRoute(r, "project")
	if fail != nil {
		return fail
	}
	if err := auth.Authorize(r, policies.EditProject(project)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[NewEnvironment]()
	if err != nil {
		return web.Fail(err)
	}

	env := models.Environment{ProjectID: project.ID, Name: form.Name, Description: form.Description}
	if err := model.Create(r, &env); err != nil {
		if db.IsUniqueViolation(err) {
			return web.Invalid("name", "An environment with that name already exists.")
		}
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.Created(env)
	}
	return web.RedirectRoute("projects.show", "project", project)
}

func Update(r *web.Request) *web.Response {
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

	form, err := r.Validate[UpdateEnvironment]()
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Update(r, &env, db.Values{"name": form.Name, "description": form.Description}); err != nil {
		if db.IsUniqueViolation(err) {
			return web.Invalid("name", "An environment with that name already exists.")
		}
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.JSON(env)
	}
	return web.RedirectRoute("projects.show", "project", &project)
}

func Destroy(r *web.Request) *web.Response {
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

	if err := model.Delete(r, &env); err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.NoContent()
	}
	return web.RedirectRoute("projects.show", "project", &project)
}
