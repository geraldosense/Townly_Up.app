-- «Continuar com a Apple»: a tabela das identidades externas passa a aceitar contas Apple.
CREATE TABLE user_identities_new (
    id          INTEGER    PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER    NOT NULL REFERENCES users(id),
    provider    TEXT       NOT NULL CHECK (provider IN ('google', 'apple')),
    subject     TEXT       NOT NULL CHECK (length(subject) BETWEEN 1 AND 255),
    email       TEXT       NOT NULL,
    created_at  TEXT       NOT NULL,
    UNIQUE (provider, subject),
    UNIQUE (user_id, provider)
);
INSERT INTO user_identities_new (id, user_id, provider, subject, email, created_at)
    SELECT id, user_id, provider, subject, email, created_at FROM user_identities;
DROP TABLE user_identities;
ALTER TABLE user_identities_new RENAME TO user_identities;
