package envfile

import (
	"slices"
	"testing"
)

func TestParseBasic(t *testing.T) {
	entries, err := Parse("API_KEY=abc123\n# comment\n\nDATABASE_URL=postgres://localhost/db\n")
	if err != nil {
		t.Fatal(err)
	}
	if len(entries) != 2 {
		t.Fatalf("got %d entries, want 2", len(entries))
	}
	if entries[0] != (Entry{Key: "API_KEY", Value: "abc123"}) {
		t.Errorf("first entry = %+v", entries[0])
	}
}

func TestParseQuotesAndExport(t *testing.T) {
	entries, err := Parse("export FOO=\"hello world\"\nBAR='single'\nEMPTY=\n")
	if err != nil {
		t.Fatal(err)
	}
	want := map[string]string{"FOO": "hello world", "BAR": "single", "EMPTY": ""}
	if len(entries) != 3 {
		t.Fatalf("got %d entries, want 3", len(entries))
	}
	for _, e := range entries {
		if want[e.Key] != e.Value {
			t.Errorf("%s = %q, want %q", e.Key, e.Value, want[e.Key])
		}
	}
}

func TestParseRejectsBadKeys(t *testing.T) {
	for _, content := range []string{"=value", "HAS SPACE=x"} {
		if _, err := Parse(content + "\n"); err == nil {
			t.Errorf("Parse(%q) succeeded, want error", content)
		}
	}
}

func TestMarshalRoundTrip(t *testing.T) {
	entries := []Entry{
		{Key: "PLAIN", Value: "abc123"},
		{Key: "SPACED", Value: "hello world"},
		{Key: "SPECIAL", Value: "a#b$c\"d"},
		{Key: "EMPTY", Value: ""},
		{Key: "DOTTED.NAME", Value: "x"},
	}
	out := Marshal(entries)
	parsed, err := Parse(out)
	if err != nil {
		t.Fatalf("re-parse failed: %v\n%s", err, out)
	}
	if !slices.Equal(entries, parsed) {
		t.Errorf("round trip mismatch:\n%+v\n%+v", entries, parsed)
	}
}

func TestValidateKey(t *testing.T) {
	for _, key := range []string{"API_KEY", "a-b.c_d123", "X"} {
		if err := ValidateKey(key); err != nil {
			t.Errorf("ValidateKey(%q) = %v, want nil", key, err)
		}
	}
	for _, key := range []string{"", "HAS SPACE", "HAS=EQUALS", "HAS#HASH", "quote\"d", "new\nline"} {
		if err := ValidateKey(key); err == nil {
			t.Errorf("ValidateKey(%q) = nil, want error", key)
		}
	}
}
