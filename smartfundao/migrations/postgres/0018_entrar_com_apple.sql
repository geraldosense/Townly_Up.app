-- «Continuar com a Apple»: a tabela das identidades externas passa a aceitar contas Apple.
ALTER TABLE user_identities DROP CONSTRAINT IF EXISTS user_identities_provider_check;
ALTER TABLE user_identities ADD CONSTRAINT user_identities_provider_check CHECK (provider IN ('google', 'apple'));
