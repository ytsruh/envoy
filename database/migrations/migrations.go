package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_cache_table", Run: createCacheTable},
	{Name: "0001_01_01_000002_create_jobs_table", Run: createJobsTable},
	{Name: "2026_12_06_000001_create_accounts_table", Run: createAccountsTable},
	{Name: "2026_12_06_000002_create_account_members_table", Run: createAccountMembersTable},
	{Name: "2026_12_06_000003_create_projects_table", Run: createProjectsTable},
	{Name: "2026_12_06_000004_create_environments_table", Run: createEnvironmentsTable},
	{Name: "2026_12_06_000005_create_variables_table", Run: createVariablesTable},
	{Name: "2026_12_06_000006_create_personal_access_tokens_table", Run: createPersonalAccessTokensTable},
}
