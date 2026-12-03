-- Add the CMS and visitor analytics tables declared in schema.prisma.
CREATE TABLE "CMSContent" (
  "id" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "content" JSONB NOT NULL,
  "isPublished" BOOLEAN NOT NULL DEFAULT false,
  "updatedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "CMSContent_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "CMSContent_slug_key" ON "CMSContent"("slug");
CREATE INDEX "CMSContent_isPublished_idx" ON "CMSContent"("isPublished");

CREATE TABLE "VisitorEvent" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "visitorHash" TEXT,
  "country" TEXT NOT NULL DEFAULT 'Unknown',
  "path" TEXT NOT NULL,
  "referrer" TEXT,
  "timezone" TEXT,
  "visitedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VisitorEvent_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "VisitorEvent_visitedAt_idx" ON "VisitorEvent"("visitedAt");
CREATE INDEX "VisitorEvent_country_idx" ON "VisitorEvent"("country");
CREATE INDEX "VisitorEvent_userId_idx" ON "VisitorEvent"("userId");
ALTER TABLE "VisitorEvent" ADD CONSTRAINT "VisitorEvent_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
