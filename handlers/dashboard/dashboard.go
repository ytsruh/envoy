package dashboard

import (
	"go.laravel.com/web"
)

func Show(r *web.Request) *web.Response {
	if r.ExpectsJSON() {
		return web.JSON(map[string]any{"message": "See /projects."})
	}
	return web.RedirectRoute("projects.index")
}
