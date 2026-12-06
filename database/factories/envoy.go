package factories

import (
	"strings"

	"go.laravel.com/crypt"
	"go.laravel.com/factory"

	"app/models"
)

func slugify(s string) string {
	s = strings.ToLower(s)
	var b strings.Builder
	for _, r := range s {
		switch {
		case r >= 'a' && r <= 'z', r >= '0' && r <= '9':
			b.WriteRune(r)
		default:
			b.WriteRune('-')
		}
	}
	out := strings.Trim(b.String(), "-")
	for strings.Contains(out, "--") {
		out = strings.ReplaceAll(out, "--", "-")
	}
	if out == "" {
		out = "account"
	}
	return out
}

func cryptEncrypted(s string) crypt.Encrypted[string] {
	return crypt.NewEncrypted(s)
}

var Account = factory.New(func(fake *factory.Faker) models.Account {
	name := fake.Company()
	return models.Account{
		Name: name,
		Slug: slugify(name) + "-" + strings.ToLower(fake.Unique().Alphanumeric(6)),
	}
})

var AccountMember = factory.New(func(fake *factory.Faker) models.AccountMember {
	return models.AccountMember{
		Role: models.RoleEditor,
	}
})

func AccountMemberFor(account *models.Account, user *models.User, role models.Role) func(m *models.AccountMember) {
	return func(m *models.AccountMember) {
		m.AccountID = account.ID
		m.UserID = user.ID
		m.Role = role
	}
}

var Project = factory.New(func(fake *factory.Faker) models.Project {
	return models.Project{
		Name:        fake.Unique().Word() + "-" + strings.ToLower(fake.Alphanumeric(4)),
		Description: new(fake.Sentence()),
	}
})

func ProjectFor(account *models.Account) func(p *models.Project) {
	return func(p *models.Project) {
		p.AccountID = account.ID
	}
}

var Environment = factory.New(func(fake *factory.Faker) models.Environment {
	return models.Environment{
		Name: fake.Unique().Word(),
	}
})

func EnvironmentFor(project *models.Project) func(e *models.Environment) {
	return func(e *models.Environment) {
		e.ProjectID = project.ID
	}
}

var Variable = factory.New(func(fake *factory.Faker) models.Variable {
	v := models.Variable{
		Key: strings.ToUpper(fake.Unique().Alphanumeric(4) + "_" + fake.Alphanumeric(4)),
	}
	v.Value = cryptEncrypted(fake.Word() + "-" + fake.Alphanumeric(8))
	return v
})

func VariableFor(env *models.Environment) func(v *models.Variable) {
	return func(v *models.Variable) {
		v.EnvironmentID = env.ID
	}
}
