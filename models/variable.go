package models

import (
	"time"

	"go.laravel.com/crypt"
)

type Variable struct {
	ID            int64                   `json:"id"`
	EnvironmentID int64                   `json:"environment_id"`
	Key           string                  `json:"key"`
	Value         crypt.Encrypted[string] `json:"-"`
	Description   *string                 `json:"description"`
	CreatedAt     time.Time               `json:"created_at"`
	UpdatedAt     time.Time               `json:"updated_at"`

	Environment *Environment `json:"environment,omitzero" model:"belongs_to"`
}

type VariableDTO struct {
	ID            int64     `json:"id"`
	EnvironmentID int64     `json:"environment_id"`
	Key           string    `json:"key"`
	Value         string    `json:"value"`
	Description   *string   `json:"description"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

func (v Variable) DTO() VariableDTO {
	return VariableDTO{
		ID:            v.ID,
		EnvironmentID: v.EnvironmentID,
		Key:           v.Key,
		Value:         v.Value.Value,
		Description:   v.Description,
		CreatedAt:     v.CreatedAt,
		UpdatedAt:     v.UpdatedAt,
	}
}

func VariableDTOs(vars []Variable) []VariableDTO {
	out := make([]VariableDTO, 0, len(vars))
	for _, v := range vars {
		out = append(out, v.DTO())
	}
	return out
}
