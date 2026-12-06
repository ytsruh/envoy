package environmentdownloads

import (
	"strings"

	"go.laravel.com/auth"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
	"app/policies"
	"app/support/envfile"
)

func Show(r *web.Request) *web.Response {
	env, err := model.FromRoute[models.Environment](r, "environment")
	if err != nil {
		return web.Fail(err)
	}
	project, err := model.Find[models.Project](r, env.ProjectID)
	if err != nil {
		return web.Fail(err)
	}
	if err := auth.Authorize(r, policies.ViewProject(&project)); err != nil {
		return web.Fail(err)
	}

	vars, err := model.Query[models.Variable]().
		WhereEq("environment_id", env.ID).
		OrderBy("key").
		Get(r)
	if err != nil {
		return web.Fail(err)
	}

	entries := make([]envfile.Entry, 0, len(vars))
	for _, v := range vars {
		entries = append(entries, envfile.Entry{Key: v.Key, Value: v.Value.Value})
	}
	content := envfile.Marshal(entries)
	filename := project.Name + "-" + env.Name + ".env"
	filename = strings.ReplaceAll(strings.ToLower(filename), " ", "-")

	return web.Attachment(filename, strings.NewReader(content))
}
