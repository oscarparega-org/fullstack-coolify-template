-- Better Auth identifies accounts by provider and account ID. Retain legacy
-- issuer values while allowing new accounts that do not supply an issuer.
ALTER TABLE "accounts" ALTER COLUMN "issuer" DROP NOT NULL;
CREATE UNIQUE INDEX "accounts_provider_id_account_id_key" ON "accounts"("provider_id", "account_id");
DROP INDEX "accounts_issuer_account_id_key";
