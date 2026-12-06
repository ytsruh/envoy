package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createVariablesTable(ctx context.Context) error {
	return schema.Create(ctx, "variables", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("environment_id").Constrained().CascadeOnDelete()
		table.String("key").Length(100)
		table.Text("value")
		table.Text("description").Nullable()
		table.Timestamps()

		table.Unique("environment_id", "key")
	})
}
