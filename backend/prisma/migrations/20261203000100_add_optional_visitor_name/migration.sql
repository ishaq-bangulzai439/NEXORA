-- Store a visitor-provided name only when the visitor explicitly consents.
ALTER TABLE "VisitorEvent"
  ADD COLUMN "visitorName" TEXT,
  ADD COLUMN "nameConsent" BOOLEAN NOT NULL DEFAULT false;
