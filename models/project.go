package models

import (
	"time"
)

type Project struct {
	ID          int64     `json:"id"`
	AccountID   int64     `json:"account_id"`
	Name        string    `json:"name"`
	Description *string   `json:"description"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`

	Account      *Account      `json:"account,omitzero" model:"belongs_to"`
	Environments []Environment `json:"environments,omitzero" model:"has_many"`
}

type Environment struct {
	ID          int64     `json:"id"`
	ProjectID   int64     `json:"project_id"`
	Name        string    `json:"name"`
	Description *string   `json:"description"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`

	Project   *Project   `json:"project,omitzero" model:"belongs_to"`
	Variables []Variable `json:"variables,omitzero" model:"has_many"`
}
