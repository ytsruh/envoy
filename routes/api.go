package routes

import (
	laravel "go.laravel.com"
	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/accountmembers"
	"app/handlers/accounts"
	"app/handlers/environmentdownloads"
	"app/handlers/environmentimports"
	"app/handlers/environments"
	"app/handlers/projects"
	"app/handlers/tokens"
	"app/handlers/variables"
)

func API(route *routing.Router, cfg *config.Config) {
	route.Get("/version", version)

	route.Middleware(auth.Via(tokens.User)).Group(func(route *routing.Router) {
		route.Get("/projects", projects.Index)
		route.Post("/projects", projects.Store)
		route.Get("/projects/{project}", projects.Show)
		route.Put("/projects/{project}", projects.Update)
		route.Patch("/projects/{project}", projects.Update)
		route.Delete("/projects/{project}", projects.Destroy)

		route.Post("/projects/{project}/environments", environments.Store)
		route.Get("/environments/{environment}/download", environmentdownloads.Show)
		route.Post("/environments/{environment}/import", environmentimports.Store)
		route.Put("/environments/{environment}", environments.Update)
		route.Patch("/environments/{environment}", environments.Update)
		route.Delete("/environments/{environment}", environments.Destroy)

		route.Post("/environments/{environment}/variables", variables.Store)
		route.Put("/variables/{variable}", variables.Update)
		route.Patch("/variables/{variable}", variables.Update)
		route.Delete("/variables/{variable}", variables.Destroy)

		route.Get("/accounts", accounts.Index)
		route.Post("/accounts", accounts.Store)
		route.Get("/accounts/{account}", accounts.Show)
		route.Put("/accounts/{account}", accounts.Update)
		route.Patch("/accounts/{account}", accounts.Update)
		route.Delete("/accounts/{account}", accounts.Destroy)

		route.Post("/accounts/{account}/members", accountmembers.Store)
		route.Delete("/accounts/{account}/members/{member}", accountmembers.Destroy)

		route.Get("/settings/tokens", tokens.Index)
		route.Post("/settings/tokens", tokens.Store)
		route.Delete("/settings/tokens/{token}", tokens.Destroy)
	})
}

func version(*web.Request) *web.Response {
	return web.JSON(map[string]string{"laravel": laravel.Version})
}
