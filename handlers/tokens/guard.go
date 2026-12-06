package tokens

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func User(r *web.Request) (*models.User, error) {
	token := r.BearerToken()
	if token == "" {
		return nil, nil
	}
	sum := sha256.Sum256([]byte(token))
	hashed := hex.EncodeToString(sum[:])

	tok, err := model.Query[models.PersonalAccessToken]().WhereEq("token_hash", hashed).First(r)
	if err != nil {
		if db.IsNotFound(err) {
			return nil, nil
		}
		return nil, err
	}

	user, err := model.Find[models.User](r, tok.UserID)
	if err != nil {
		return nil, err
	}

	now := date.Now(r)
	_ = model.Update(r, &tok, db.Values{"last_used_at": now})

	return &user, nil
}

func newPlaintextToken() (plaintext, hashed string, err error) {
	var b [32]byte
	if _, err := rand.Read(b[:]); err != nil {
		return "", "", err
	}
	plaintext = hex.EncodeToString(b[:])
	sum := sha256.Sum256([]byte(plaintext))
	return plaintext, hex.EncodeToString(sum[:]), nil
}

var _ = auth.Authenticate{}
