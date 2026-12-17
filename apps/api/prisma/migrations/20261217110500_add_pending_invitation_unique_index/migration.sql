CREATE UNIQUE INDEX "Invitation_one_pending_per_org_email"
ON "Invitation" ("organizationId", LOWER("email"))
WHERE "status" = 'PENDING';