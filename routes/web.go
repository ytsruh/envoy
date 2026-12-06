package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/accountmembers"
	"app/handlers/accounts"
	"app/handlers/dashboard"
	"app/handlers/environmentdownloads"
	"app/handlers/environmentimports"
	"app/handlers/environments"
	"app/handlers/home"
	"app/handlers/profile"
	"app/handlers/projects"
	"app/handlers/registrations"
	"app/handlers/sessions"
	"app/handlers/tokens"
	"app/handlers/variables"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", home.Show)

	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/register", registrations.Create).Name("register")
		route.Post("/register", registrations.Store)
		route.Get("/login", sessions.Create).Name("login")
		route.Post("/login", sessions.Store)
	})

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Post("/logout", sessions.Destroy).Name("logout")

		route.Get("/dashboard", dashboard.Show).Name("dashboard")

		route.Get("/projects", projects.Index).Name("projects.index")
		route.Get("/projects/create", projects.Create).Name("projects.create")
		route.Post("/projects", projects.Store).Name("projects.store")
		route.Get("/projects/{project}", projects.Show).Name("projects.show")
		route.Get("/projects/{project}/edit", projects.Edit).Name("projects.edit")
		route.Put("/projects/{project}", projects.Update).Name("projects.update")
		route.Patch("/projects/{project}", projects.Update)
		route.Delete("/projects/{project}", projects.Destroy).Name("projects.destroy")

		route.Post("/projects/{project}/environments", environments.Store).Name("environments.store")
		route.Get("/environments/{environment}/download", environmentdownloads.Show).Name("environments.download")
		route.Get("/environments/{environment}/import", environmentimports.Create).Name("environments.import")
		route.Post("/environments/{environment}/import", environmentimports.Store).Name("environments.import.store")
		route.Put("/environments/{environment}", environments.Update).Name("environments.update")
		route.Patch("/environments/{environment}", environments.Update)
		route.Delete("/environments/{environment}", environments.Destroy).Name("environments.destroy")

		route.Post("/environments/{environment}/variables", variables.Store).Name("variables.store")
		route.Put("/variables/{variable}", variables.Update).Name("variables.update")
		route.Patch("/variables/{variable}", variables.Update)
		route.Delete("/variables/{variable}", variables.Destroy).Name("variables.destroy")

		route.Get("/accounts", accounts.Index).Name("accounts.index")
		route.Post("/accounts", accounts.Store).Name("accounts.store")
		route.Get("/accounts/{account}", accounts.Show).Name("accounts.show")
		route.Put("/accounts/{account}", accounts.Update).Name("accounts.update")
		route.Patch("/accounts/{account}", accounts.Update)
		route.Delete("/accounts/{account}", accounts.Destroy).Name("accounts.destroy")

		route.Post("/accounts/{account}/members", accountmembers.Store).Name("accounts.members.store")
		route.Delete("/accounts/{account}/members/{member}", accountmembers.Destroy).Name("accounts.members.destroy")

		route.Get("/settings/tokens", tokens.Index).Name("tokens.index")
		route.Post("/settings/tokens", tokens.Store).Name("tokens.store")
		route.Delete("/settings/tokens/{token}", tokens.Destroy).Name("tokens.destroy")

		route.Get("/settings/profile", profile.Show).Name("profile.edit")
		route.Put("/settings/profile", profile.Update).Name("profile.update")
		route.Patch("/settings/profile", profile.Update)
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
