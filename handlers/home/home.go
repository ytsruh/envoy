package home

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"
)

func Show(r *web.Request) *web.Response {
	if r.ExpectsJSON() {
		return web.JSON(map[string]any{"message": "Envoy — store and manage environment variables across projects."})
	}

	return inertia.Render("Home")
}
