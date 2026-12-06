package feature_test

import (
	"testing"

	"app/tests"
)

func TestTheHomePageRenders(t *testing.T) {
	client := tests.New(t)

	client.Get("/").
		AssertOK().
		AssertInertia("Home")
}

func TestTheHomePageServesJSON(t *testing.T) {
	client := tests.New(t)

	client.GetJSON("/").AssertOK().AssertJSONPath("message", "Envoy — store and manage environment variables across projects.")
}
