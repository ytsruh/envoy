package variables

import (
	"context"

	"go.laravel.com/auth"
	"go.laravel.com/crypt"
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
	"app/policies"
	"app/support/envfile"
)

type NewVariable struct {
	Key         string  `json:"key"`
	Value       string  `json:"value"`
	Description *string `json:"description"`
}

func (f *NewVariable) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Key, rule.Required, rule.Max(100), rule.Func(validateKey)),
		rule.Field(&f.Value, rule.Required),
		rule.Field(&f.Description, rule.Max(2000)),
	)
}

type UpdateVariable struct {
	Key         string  `json:"key"`
	Value       string  `json:"value"`
	Description *string `json:"description"`
}

func (f *UpdateVariable) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Key, rule.Required, rule.Max(100), rule.Func(validateKey)),
		rule.Field(&f.Value, rule.Required),
		rule.Field(&f.Description, rule.Max(2000)),
	)
}

func validateKey(_ context.Context, f validation.Field) error {
	key, ok := f.Value.(string)
	if !ok {
		return f.Fail("The :attribute is invalid.")
	}
	if err := envfile.ValidateKey(key); err != nil {
		return f.Fail("The :attribute " + err.Error() + ".")
	}
	return nil
}

func loadEnv(r *web.Request) (*models.Environment, *models.Project, *web.Response) {
	env, err := model.FromRoute[models.Environment](r, "environment")
	if err != nil {
		return nil, nil, web.Fail(err)
	}
	project, err := model.Find[models.Project](r, env.ProjectID)
	if err != nil {
		return nil, nil, web.Fail(err)
	}
	return &env, &project, nil
}

func Store(r *web.Request) *web.Response {
	env, project, fail := loadEnv(r)
	if fail != nil {
		return fail
	}
	if env == nil {
		return web.Invalid("environment", "Unknown environment.")
	}
	if err := auth.Authorize(r, policies.EditProject(project)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[NewVariable]()
	if err != nil {
		return web.Fail(err)
	}

	v := models.Variable{
		EnvironmentID: env.ID,
		Key:           form.Key,
		Value:         crypt.NewEncrypted(form.Value),
		Description:   form.Description,
	}
	if err := model.Create(r, &v); err != nil {
		if db.IsUniqueViolation(err) {
			return web.Invalid("key", "A variable with that key already exists in this environment.")
		}
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.Created(v.DTO())
	}
	return web.RedirectRoute("projects.show", "project", project)
}

func Update(r *web.Request) *web.Response {
	v, err := model.FromRoute[models.Variable](r, "variable")
	if err != nil {
		return web.Fail(err)
	}
	env, err := model.Find[models.Environment](r, v.EnvironmentID)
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

	form, err := r.Validate[UpdateVariable]()
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Update(r, &v, db.Values{
		"key":         form.Key,
		"value":       crypt.NewEncrypted(form.Value),
		"description": form.Description,
	}); err != nil {
		if db.IsUniqueViolation(err) {
			return web.Invalid("key", "A variable with that key already exists in this environment.")
		}
		return web.Fail(err)
	}
	updated, err := model.Find[models.Variable](r, v.ID)
	if err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.JSON(updated.DTO())
	}
	return web.RedirectRoute("projects.show", "project", &project)
}

func Destroy(r *web.Request) *web.Response {
	v, err := model.FromRoute[models.Variable](r, "variable")
	if err != nil {
		return web.Fail(err)
	}
	env, err := model.Find[models.Environment](r, v.EnvironmentID)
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

	if err := model.Delete(r, &v); err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.NoContent()
	}
	return web.RedirectRoute("projects.show", "project", &project)
}
