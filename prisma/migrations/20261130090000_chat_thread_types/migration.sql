-- Classify chat threads as booking threads or pre-booking inquiry threads.
-- Existing threads keep working: every current general thread becomes INQUIRY.
ALTER TABLE "ChatThread" ADD COLUMN "type" TEXT NOT NULL DEFAULT 'BOOKING';
UPDATE "ChatThread" SET "type" = 'INQUIRY' WHERE "bookingId" IS NULL;
CREATE INDEX "ChatThread_clientId_type_idx" ON "ChatThread"("clientId", "type");
