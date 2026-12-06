package feature_test

import (
	"net/url"
	"testing"

	"go.laravel.com/db"

	"app/database/factories"
	"app/tests"
)

func TestUserCanUpdateProfile(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).Get("/settings/profile").
		AssertOK().
		AssertInertia("Settings/Profile").
		AssertProp("user.email", user.Email)

	client.ActingAs(&user).From("/settings/profile").Put("/settings/profile", url.Values{
		"name": {"New Name"},
	}).AssertRedirect("/settings/profile")

	client.AssertDatabaseHas("users", db.Values{"id": user.ID, "name": "New Name", "email": user.Email})
}

func TestUserCannotChangeEmail(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).From("/settings/profile").Put("/settings/profile", url.Values{
		"name":  {user.Name},
		"email": {"someone-else@example.com"},
	}).AssertRedirect("/settings/profile")

	client.AssertDatabaseHas("users", db.Values{"id": user.ID, "email": user.Email})
}
