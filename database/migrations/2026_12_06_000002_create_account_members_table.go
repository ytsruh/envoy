package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createAccountMembersTable(ctx context.Context) error {
	return schema.Create(ctx, "account_members", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("account_id").Constrained().CascadeOnDelete()
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.String("role").Length(20)
		table.Timestamps()

		table.Unique("account_id", "user_id")
		table.Index("user_id")
	})
}
