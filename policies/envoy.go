package policies

import (
	"context"

	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/models"
)

func membership(ctx context.Context, accountID int64) (*models.AccountMember, error) {
	user := models.CurrentUser(ctx)
	if user == nil {
		return nil, nil
	}
	member, err := model.Query[models.AccountMember]().
		WhereEq("account_id", accountID).
		WhereEq("user_id", user.ID).
		First(ctx)
	if err != nil {
		if db.IsNotFound(err) {
			return nil, nil
		}
		return nil, err
	}
	return &member, nil
}

func ViewAccount(account *models.Account) auth.Ability[models.User] {
	return func(ctx context.Context, user *models.User) error {
		m, err := membership(ctx, account.ID)
		if err != nil {
			return err
		}
		if m == nil {
			return auth.DenyAsNotFound()
		}
		return nil
	}
}

func ManageAccount(account *models.Account) auth.Ability[models.User] {
	return func(ctx context.Context, user *models.User) error {
		m, err := membership(ctx, account.ID)
		if err != nil {
			return err
		}
		if m == nil {
			return auth.DenyAsNotFound()
		}
		return auth.Allow(m.Role.CanManage())
	}
}

func accountRole(ctx context.Context, accountID int64) (models.Role, bool, error) {
	m, err := membership(ctx, accountID)
	if err != nil {
		return "", false, err
	}
	if m == nil {
		return "", false, nil
	}
	return m.Role, true, nil
}

func ViewProject(project *models.Project) auth.Ability[models.User] {
	return func(ctx context.Context, user *models.User) error {
		_, ok, err := accountRole(ctx, project.AccountID)
		if err != nil {
			return err
		}
		if !ok {
			return auth.DenyAsNotFound()
		}
		return nil
	}
}

func EditProject(project *models.Project) auth.Ability[models.User] {
	return func(ctx context.Context, user *models.User) error {
		role, ok, err := accountRole(ctx, project.AccountID)
		if err != nil {
			return err
		}
		if !ok {
			return auth.DenyAsNotFound()
		}
		return auth.Allow(role.CanEdit())
	}
}

func ManageProject(project *models.Project) auth.Ability[models.User] {
	return func(ctx context.Context, user *models.User) error {
		role, ok, err := accountRole(ctx, project.AccountID)
		if err != nil {
			return err
		}
		if !ok {
			return auth.DenyAsNotFound()
		}
		return auth.Allow(role.CanManage())
	}
}

func CreateProject(account *models.Account) auth.Ability[models.User] {
	return func(ctx context.Context, user *models.User) error {
		role, ok, err := accountRole(ctx, account.ID)
		if err != nil {
			return err
		}
		if !ok {
			return auth.DenyAsNotFound()
		}
		return auth.Allow(role.CanEdit())
	}
}
