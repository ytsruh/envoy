package envfile

import (
	"fmt"
	"strings"
)

type Entry struct {
	Key   string `json:"key"`
	Value string `json:"value"`
}

func Parse(content string) ([]Entry, error) {
	var out []Entry
	lines := strings.Split(content, "\n")
	for i, raw := range lines {
		line := strings.TrimSpace(raw)
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		if strings.HasPrefix(line, "export ") {
			line = strings.TrimSpace(strings.TrimPrefix(line, "export "))
		}
		eq := strings.Index(line, "=")
		if eq < 0 {
			return nil, fmt.Errorf("line %d: missing '='", i+1)
		}
		key := strings.TrimSpace(line[:eq])
		if err := ValidateKey(key); err != nil {
			return nil, fmt.Errorf("line %d: %w", i+1, err)
		}
		value := strings.TrimSpace(line[eq+1:])
		parsed, err := parseValue(value)
		if err != nil {
			return nil, fmt.Errorf("line %d: %w", i+1, err)
		}
		out = append(out, Entry{Key: key, Value: parsed})
	}
	return out, nil
}

func parseValue(v string) (string, error) {
	if len(v) >= 2 && v[0] == '"' && v[len(v)-1] == '"' {
		inner := v[1 : len(v)-1]
		var b strings.Builder
		escaped := false
		for _, r := range inner {
			if escaped {
				switch r {
				case 'n':
					b.WriteRune('\n')
				case 'r':
					b.WriteRune('\r')
				case 't':
					b.WriteRune('\t')
				default:
					b.WriteRune(r)
				}
				escaped = false
				continue
			}
			if r == '\\' {
				escaped = true
				continue
			}
			b.WriteRune(r)
		}
		if escaped {
			b.WriteRune('\\')
		}
		return b.String(), nil
	}
	if len(v) >= 2 && v[0] == '\'' && v[len(v)-1] == '\'' {
		return v[1 : len(v)-1], nil
	}
	if idx := strings.Index(v, " #"); idx >= 0 {
		v = strings.TrimSpace(v[:idx])
	}
	return v, nil
}

func Marshal(entries []Entry) string {
	var b strings.Builder
	for _, e := range entries {
		b.WriteString(e.Key)
		b.WriteString("=")
		b.WriteString(quoteValue(e.Value))
		b.WriteString("\n")
	}
	return b.String()
}

func quoteValue(v string) string {
	if v == "" {
		return `""`
	}
	needsQuote := false
	for _, r := range v {
		switch {
		case r == '\n' || r == '\r' || r == '#' || r == ' ' || r == '\t' || r == '"' || r == '\'' || r == '`' || r == '$' || r == '\\' || r == '!':
			needsQuote = true
		case r < 0x20 || r == 0x7f:
			needsQuote = true
		case !(r >= 'a' && r <= 'z' || r >= 'A' && r <= 'Z' || r >= '0' && r <= '9' || r == '_' || r == '.' || r == '/' || r == ':' || r == '@' || r == '+' || r == '-' || r == ','):
			needsQuote = true
		}
		if needsQuote {
			break
		}
	}
	if !needsQuote {
		return v
	}
	var b strings.Builder
	b.WriteRune('"')
	for _, r := range v {
		switch r {
		case '\\':
			b.WriteString(`\\`)
		case '"':
			b.WriteString(`\"`)
		case '\n':
			b.WriteString(`\n`)
		case '\r':
			b.WriteString(`\r`)
		case '\t':
			b.WriteString(`\t`)
		case '$':
			b.WriteString(`\$`)
		default:
			b.WriteRune(r)
		}
	}
	b.WriteRune('"')
	return b.String()
}

func ValidateKey(key string) error {
	if key == "" {
		return fmt.Errorf("key must not be empty")
	}
	if len(key) > 100 {
		return fmt.Errorf("key must be at most 100 characters")
	}
	for _, r := range key {
		if r == '=' || r == '\n' || r == '\r' || r == '#' || r == '\'' || r == '"' || r == ' ' || r == '\t' {
			return fmt.Errorf("key must not contain '=', whitespace, or quotes")
		}
		if r < 0x20 || r == 0x7f {
			return fmt.Errorf("key must not contain control characters")
		}
	}
	return nil
}
