-- Invalidate previously issued session tokens after a password change.
ALTER TABLE "User" ADD COLUMN "tokenVersion" INTEGER NOT NULL DEFAULT 0;

-- Enforce the one-approved-event-per-day rule even when requests race.
CREATE UNIQUE INDEX "Booking_one_approved_per_day"
ON "Booking"("eventDate") WHERE "status" = 'APPROVED';
