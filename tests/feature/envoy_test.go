package feature_test

import (
	"fmt"
	"net/url"
	"strings"
	"testing"

	"go.laravel.com/db"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestRegistrationCreatesPersonalAccount(t *testing.T) {
	client := tests.New(t)

	client.Post("/register", url.Values{
		"name":                  {"Taylor"},
		"email":                 {"taylor@example.com"},
		"password":              {"password123"},
		"password_confirmation": {"password123"},
	}).AssertRedirect("/dashboard")

	client.AssertDatabaseHas("users", db.Values{"email": "taylor@example.com"})
	client.AssertDatabaseCount("accounts", 1)
	client.AssertDatabaseCount("account_members", 1)
}

func TestGuestsAreRedirectedToLogin(t *testing.T) {
	client := tests.New(t)

	client.Get("/projects").AssertRedirect("/login")
}

func TestProjectsIndexShowsAccountsAndProjects(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	account := client.Create(factories.Account)
	client.Create(factories.AccountMember, factories.AccountMemberFor(&account, &user, models.RoleOwner))
	project := client.Create(factories.Project, factories.ProjectFor(&account))

	client.ActingAs(&user).Get("/projects").
		AssertOK().
		AssertInertia("Projects/Index").
		AssertProp("projects.0.name", project.Name)
}

func TestUsersCannotSeeOtherAccountsProjects(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	other := client.Create(factories.User)
	account := client.Create(factories.Account)
	client.Create(factories.AccountMember, factories.AccountMemberFor(&account, &other, models.RoleOwner))
	project := client.Create(factories.Project, factories.ProjectFor(&account))

	client.ActingAs(&user).Get(fmt.Sprintf("/projects/%d", project.ID)).AssertNotFound()
}

func TestProjectShowServesInertiaAndJSON(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	account := client.Create(factories.Account)
	client.Create(factories.AccountMember, factories.AccountMemberFor(&account, &user, models.RoleEditor))
	project := client.Create(factories.Project, factories.ProjectFor(&account))
	env := client.Create(factories.Environment, factories.EnvironmentFor(&project))
	v := client.Create(factories.Variable, factories.VariableFor(&env))

	client.ActingAs(&user).Get(fmt.Sprintf("/projects/%d", project.ID)).
		AssertOK().
		AssertInertia("Projects/Show").
		AssertProp("project.name", project.Name).
		AssertProp("variables.0.key", v.Key)

	client.ActingAs(&user).GetJSON(fmt.Sprintf("/projects/%d", project.ID)).
		AssertOK().
		AssertJSONPath("project.name", project.Name).
		AssertJSONPath("variables.0.key", v.Key)
}

func TestViewerCannotCreateProject(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	account := client.Create(factories.Account)
	client.Create(factories.AccountMember, factories.AccountMemberFor(&account, &user, models.RoleViewer))

	client.ActingAs(&user).Post("/projects", url.Values{
		"account_id": {fmt.Sprintf("%d", account.ID)},
		"name":       {"secret"},
	}).AssertForbidden()
}

func TestVariableValuesAreEncryptedAtRest(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	account := client.Create(factories.Account)
	client.Create(factories.AccountMember, factories.AccountMemberFor(&account, &user, models.RoleEditor))
	project := client.Create(factories.Project, factories.ProjectFor(&account))
	env := client.Create(factories.Environment, factories.EnvironmentFor(&project))

	client.ActingAs(&user).Post(fmt.Sprintf("/environments/%d/variables", env.ID), url.Values{
		"key":   {"MY_API_KEY"},
		"value": {"super-secret-value"},
	}).AssertRedirect(fmt.Sprintf("/projects/%d", project.ID))

	client.AssertDatabaseHas("variables", db.Values{"environment_id": env.ID, "key": "MY_API_KEY"})
	client.AssertDatabaseMissing("variables", db.Values{"value": "super-secret-value"})

	client.ActingAs(&user).GetJSON(fmt.Sprintf("/projects/%d", project.ID)).
		AssertOK().
		AssertJSONPath("variables.0.value", "super-secret-value")
}

func TestDownloadAndImportRoundTrip(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	account := client.Create(factories.Account)
	client.Create(factories.AccountMember, factories.AccountMemberFor(&account, &user, models.RoleEditor))
	project := client.Create(factories.Project, factories.ProjectFor(&account))
	env := client.Create(factories.Environment, factories.EnvironmentFor(&project))
	client.Create(factories.Variable, factories.VariableFor(&env))

	res := client.ActingAs(&user).Get(fmt.Sprintf("/environments/%d/download", env.ID)).AssertOK()
	if !strings.Contains(res.Body, "=") {
		t.Fatalf("download body has no KEY=VALUE lines: %q", res.Body)
	}
	res.AssertHeaderContains("Content-Disposition", "attachment")

	client.ActingAs(&user).Post(fmt.Sprintf("/environments/%d/import", env.ID), url.Values{
		"content": {"IMPORTED_ONE=hello\nIMPORTED_TWO=\"with spaces\"\n"},
	}).AssertRedirect(fmt.Sprintf("/projects/%d", project.ID))

	client.AssertDatabaseHas("variables", db.Values{"environment_id": env.ID, "key": "IMPORTED_ONE"})
	client.AssertDatabaseHas("variables", db.Values{"environment_id": env.ID, "key": "IMPORTED_TWO"})
}

func TestAPITokenAuthenticatesJSONAPI(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	account := client.Create(factories.Account)
	client.Create(factories.AccountMember, factories.AccountMemberFor(&account, &user, models.RoleOwner))
	project := client.Create(factories.Project, factories.ProjectFor(&account))

	res := client.ActingAs(&user).PostJSON("/settings/tokens", map[string]any{"name": "cli"}).AssertCreated()
	token, _ := res.JSON[map[string]any]()["token"].(string)
	if token == "" {
		t.Fatal("expected token in JSON response")
	}

	client.WithToken(token).GetJSON("/api/projects").AssertOK().AssertJSONPath("projects.0.name", project.Name)
	client.GetJSON("/api/projects").AssertUnauthorized()
}

func TestUniqueConstraintsReturnFriendlyErrors(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	account := client.Create(factories.Account)
	client.Create(factories.AccountMember, factories.AccountMemberFor(&account, &user, models.RoleEditor))
	project := client.Create(factories.Project, factories.ProjectFor(&account))
	env := client.Create(factories.Environment, factories.EnvironmentFor(&project))
	existing := client.Create(factories.Variable, factories.VariableFor(&env))

	client.ActingAs(&user).From(fmt.Sprintf("/projects/%d", project.ID)).Post(fmt.Sprintf("/environments/%d/variables", env.ID), url.Values{
		"key":   {existing.Key},
		"value": {"other"},
	}).AssertInvalid("key")
}
