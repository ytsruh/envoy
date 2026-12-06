package projects

import (
	"strconv"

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

type NewProject struct {
	AccountID   int64   `json:"account_id"`
	Name        string  `json:"name"`
	Description *string `json:"description"`
}

func (f *NewProject) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.AccountID, rule.Required),
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Description, rule.Max(2000)),
	)
}

type UpdateProject struct {
	Name        string  `json:"name"`
	Description *string `json:"description"`
}

func (f *UpdateProject) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Description, rule.Max(2000)),
	)
}

func userAccountIDs(r *web.Request) ([]int64, error) {
	user := models.CurrentUser(r)
	members, err := model.Query[models.AccountMember]().WhereEq("user_id", user.ID).Get(r)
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
	ids, err := userAccountIDs(r)
	if err != nil {
		return web.Fail(err)
	}
	accounts, err := model.Query[models.Account]().WhereIn("id", ids).OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	projects, err := model.Query[models.Project]().WhereIn("account_id", ids).OrderBy("updated_at").OrderByDesc("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.JSON(map[string]any{"accounts": accounts, "projects": projects})
	}
	return inertia.Render("Projects/Index", inertia.Props{
		"accounts": accounts,
		"projects": projects,
	})
}

func Create(r *web.Request) *web.Response {
	ids, err := userAccountIDs(r)
	if err != nil {
		return web.Fail(err)
	}
	accounts, err := model.Query[models.Account]().WhereIn("id", ids).OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	if r.ExpectsJSON() {
		return web.JSON(map[string]any{"accounts": accounts})
	}
	return inertia.Render("Projects/Create", inertia.Props{"accounts": accounts})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[NewProject]()
	if err != nil {
		return web.Fail(err)
	}

	account, err := model.Find[models.Account](r, form.AccountID)
	if err != nil {
		return web.Fail(err)
	}
	if err := auth.Authorize(r, policies.CreateProject(&account)); err != nil {
		return web.Fail(err)
	}

	project := models.Project{AccountID: account.ID, Name: form.Name, Description: form.Description}
	if err := model.Create(r, &project); err != nil {
		if db.IsUniqueViolation(err) {
			return web.Invalid("name", "A project with that name already exists in this account.")
		}
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.Created(project)
	}
	return web.RedirectRoute("projects.show", "project", &project)
}

func Show(r *web.Request) *web.Response {
	project, err := model.FromRoute[models.Project](r, "project")
	if err != nil {
		return web.Fail(err)
	}
	if err := auth.Authorize(r, policies.ViewProject(&project)); err != nil {
		return web.Fail(err)
	}

	envs, err := model.Query[models.Environment]().WhereEq("project_id", project.ID).OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	var selected *models.Environment
	envParam := r.URL.Query().Get("environment")
	if envParam != "" {
		if id, err := strconv.ParseInt(envParam, 10, 64); err == nil {
			for _, e := range envs {
				if e.ID == id {
					cp := e
					selected = &cp
					break
				}
			}
		}
	}
	if selected == nil && len(envs) > 0 {
		cp := envs[0]
		selected = &cp
	}

	vars := []models.VariableDTO{}
	if selected != nil {
		rows, err := model.Query[models.Variable]().
			WhereEq("environment_id", selected.ID).
			OrderBy("key").
			Get(r)
		if err != nil {
			return web.Fail(err)
		}
		vars = models.VariableDTOs(rows)
	}

	canEdit, err := auth.Can(r, policies.EditProject(&project))
	if err != nil {
		return web.Fail(err)
	}
	canManage, err := auth.Can(r, policies.ManageProject(&project))
	if err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.JSON(map[string]any{
			"project":      project,
			"environments": envs,
			"environment":  selected,
			"variables":    vars,
		})
	}
	return inertia.Render("Projects/Show", inertia.Props{
		"project":      project,
		"environments": envs,
		"environment":  selected,
		"variables":    vars,
		"canEdit":      canEdit,
		"canManage":    canManage,
	})
}

func Edit(r *web.Request) *web.Response {
	project, err := model.FromRoute[models.Project](r, "project")
	if err != nil {
		return web.Fail(err)
	}
	if err := auth.Authorize(r, policies.ManageProject(&project)); err != nil {
		return web.Fail(err)
	}
	if r.ExpectsJSON() {
		return web.JSON(project)
	}
	return inertia.Render("Projects/Edit", inertia.Props{"project": project})
}

func Update(r *web.Request) *web.Response {
	project, err := model.FromRoute[models.Project](r, "project")
	if err != nil {
		return web.Fail(err)
	}
	if err := auth.Authorize(r, policies.ManageProject(&project)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[UpdateProject]()
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Update(r, &project, db.Values{"name": form.Name, "description": form.Description}); err != nil {
		if db.IsUniqueViolation(err) {
			return web.Invalid("name", "A project with that name already exists in this account.")
		}
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.JSON(project)
	}
	return web.RedirectRoute("projects.show", "project", &project)
}

func Destroy(r *web.Request) *web.Response {
	project, err := model.FromRoute[models.Project](r, "project")
	if err != nil {
		return web.Fail(err)
	}
	if err := auth.Authorize(r, policies.ManageProject(&project)); err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &project); err != nil {
		return web.Fail(err)
	}

	if r.ExpectsJSON() {
		return web.NoContent()
	}
	return web.RedirectRoute("projects.index")
}
