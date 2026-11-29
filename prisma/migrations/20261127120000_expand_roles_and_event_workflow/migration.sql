-- Expand roles and the event workflow without deleting existing records.

-- AlterTable
ALTER TABLE "AddOn" ADD COLUMN "description" TEXT;

-- CreateTable
CREATE TABLE "CancellationAgreement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "bookingId" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "agreedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CancellationAgreement_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CancellationAgreement_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BlockedDate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" TEXT NOT NULL,
    "reason" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Booking" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "clientId" TEXT NOT NULL,
    "packageId" TEXT,
    "type" TEXT NOT NULL DEFAULT 'PACKAGE',
    "eventType" TEXT NOT NULL,
    "eventDate" TEXT NOT NULL,
    "venue" TEXT NOT NULL,
    "expectedGuestCount" INTEGER NOT NULL,
    "preferredTheme" TEXT,
    "budget" REAL,
    "budgetRange" TEXT,
    "notes" TEXT,
    "decorWishes" TEXT,
    "referencePhotos" TEXT NOT NULL DEFAULT '[]',
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "statusTimeline" TEXT NOT NULL DEFAULT '{}',
    "totalPrice" REAL,
    "downPaymentAmount" REAL,
    "amountPaid" REAL NOT NULL DEFAULT 0,
    "remainingBalance" REAL,
    "rejectionReason" TEXT,
    "cancellationAgreed" BOOLEAN NOT NULL DEFAULT false,
    "cancellationFee" REAL,
    "cancellationWaived" BOOLEAN NOT NULL DEFAULT false,
    "cancellationReason" TEXT,
    "detailsConfirmedBy" TEXT,
    "detailsConfirmedAt" DATETIME,
    "detailsSnapshot" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Booking_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Booking_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "EventPackage" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Booking" ("amountPaid", "budget", "cancellationAgreed", "cancellationFee", "cancellationWaived", "clientId", "createdAt", "eventDate", "eventType", "expectedGuestCount", "id", "notes", "packageId", "preferredTheme", "rejectionReason", "remainingBalance", "status", "statusTimeline", "totalPrice", "type", "updatedAt", "venue") SELECT "amountPaid", "budget", "cancellationAgreed", "cancellationFee", "cancellationWaived", "clientId", "createdAt", "eventDate", "eventType", "expectedGuestCount", "id", "notes", "packageId", "preferredTheme", "rejectionReason", "remainingBalance", "status", "statusTimeline", "totalPrice", "type", "updatedAt", "venue" FROM "Booking";
DROP TABLE "Booking";
ALTER TABLE "new_Booking" RENAME TO "Booking";
CREATE INDEX "Booking_clientId_idx" ON "Booking"("clientId");
CREATE INDEX "Booking_packageId_idx" ON "Booking"("packageId");
CREATE INDEX "Booking_eventDate_idx" ON "Booking"("eventDate");
CREATE INDEX "Booking_status_idx" ON "Booking"("status");
CREATE INDEX "Booking_type_idx" ON "Booking"("type");

CREATE TABLE "new_ChatMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "threadId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "content" TEXT NOT NULL DEFAULT '',
    "imageUrl" TEXT,
    "messageType" TEXT NOT NULL DEFAULT 'TEXT',
    "replyToId" TEXT,
    "readAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ChatMessage_threadId_fkey" FOREIGN KEY ("threadId") REFERENCES "ChatThread" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ChatMessage_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ChatMessage_replyToId_fkey" FOREIGN KEY ("replyToId") REFERENCES "ChatMessage" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_ChatMessage" ("content", "createdAt", "id", "messageType", "senderId", "threadId") SELECT "content", "createdAt", "id", "messageType", "senderId", "threadId" FROM "ChatMessage";
DROP TABLE "ChatMessage";
ALTER TABLE "new_ChatMessage" RENAME TO "ChatMessage";
CREATE INDEX "ChatMessage_threadId_idx" ON "ChatMessage"("threadId");
CREATE INDEX "ChatMessage_senderId_idx" ON "ChatMessage"("senderId");
CREATE INDEX "ChatMessage_createdAt_idx" ON "ChatMessage"("createdAt");

CREATE TABLE "new_Notification" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'SYSTEM',
    "title" TEXT NOT NULL DEFAULT '',
    "message" TEXT NOT NULL,
    "referenceId" TEXT,
    "referenceType" TEXT,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Notification" ("createdAt", "id", "isRead", "message", "referenceId", "referenceType", "title", "type", "userId") SELECT "createdAt", "id", "isRead", "message", "referenceId", "referenceType", "title", "type", "userId" FROM "Notification";
DROP TABLE "Notification";
ALTER TABLE "new_Notification" RENAME TO "Notification";
CREATE INDEX "Notification_userId_idx" ON "Notification"("userId");
CREATE INDEX "Notification_isRead_idx" ON "Notification"("isRead");
CREATE INDEX "Notification_type_idx" ON "Notification"("type");

CREATE TABLE "new_Payment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "bookingId" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "method" TEXT NOT NULL,
    "referenceNumber" TEXT NOT NULL,
    "proofImageUrl" TEXT,
    "kind" TEXT NOT NULL DEFAULT 'BOOKING',
    "status" TEXT NOT NULL DEFAULT 'PENDING_CONFIRMATION',
    "rejectionReason" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Payment_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Payment" ("amount", "bookingId", "createdAt", "id", "method", "proofImageUrl", "referenceNumber", "rejectionReason", "status", "updatedAt") SELECT "amount", "bookingId", "createdAt", "id", "method", "proofImageUrl", "referenceNumber", "rejectionReason", "status", "updatedAt" FROM "Payment";
DROP TABLE "Payment";
ALTER TABLE "new_Payment" RENAME TO "Payment";
CREATE INDEX "Payment_bookingId_idx" ON "Payment"("bookingId");
CREATE INDEX "Payment_status_idx" ON "Payment"("status");

CREATE TABLE "new_Receipt" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "paymentId" TEXT,
    "bookingId" TEXT NOT NULL,
    "receiptNumber" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "remainingBalance" REAL NOT NULL,
    "issuedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "issuedBy" TEXT NOT NULL,
    CONSTRAINT "Receipt_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Receipt_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Receipt" ("amount", "bookingId", "id", "issuedAt", "issuedBy", "paymentId", "receiptNumber", "remainingBalance")
SELECT
    r."amount",
    r."bookingId",
    r."id",
    r."issuedAt",
    r."issuedBy",
    (SELECT p."id" FROM "Payment" p WHERE p."bookingId" = r."bookingId" AND p."status" = 'CONFIRMED' ORDER BY p."createdAt" ASC LIMIT 1),
    r."receiptNumber",
    COALESCE((SELECT b."remainingBalance" FROM "Booking" b WHERE b."id" = r."bookingId"), r."amount")
FROM "Receipt" r;
DROP TABLE "Receipt";
ALTER TABLE "new_Receipt" RENAME TO "Receipt";
CREATE UNIQUE INDEX "Receipt_paymentId_key" ON "Receipt"("paymentId");
CREATE UNIQUE INDEX "Receipt_receiptNumber_key" ON "Receipt"("receiptNumber");
CREATE INDEX "Receipt_bookingId_idx" ON "Receipt"("bookingId");
CREATE INDEX "Receipt_receiptNumber_idx" ON "Receipt"("receiptNumber");

CREATE TABLE "new_SubAdminNotification" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "senderId" TEXT NOT NULL,
    "receiverId" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'UPDATE',
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "eventId" TEXT,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "emailSent" BOOLEAN NOT NULL DEFAULT false,
    "openedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SubAdminNotification_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SubAdminNotification_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "SubAdminNotification_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Booking" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_SubAdminNotification" ("createdAt", "emailSent", "id", "isRead", "message", "receiverId", "senderId", "title") SELECT "createdAt", "emailSent", "id", "isRead", "message", "receiverId", "senderId", "title" FROM "SubAdminNotification";
DROP TABLE "SubAdminNotification";
ALTER TABLE "new_SubAdminNotification" RENAME TO "SubAdminNotification";
CREATE INDEX "SubAdminNotification_receiverId_idx" ON "SubAdminNotification"("receiverId");
CREATE INDEX "SubAdminNotification_isRead_idx" ON "SubAdminNotification"("isRead");
CREATE INDEX "SubAdminNotification_senderId_idx" ON "SubAdminNotification"("senderId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "CancellationAgreement_bookingId_key" ON "CancellationAgreement"("bookingId");

-- CreateIndex
CREATE INDEX "CancellationAgreement_clientId_idx" ON "CancellationAgreement"("clientId");

-- CreateIndex
CREATE UNIQUE INDEX "BlockedDate_date_key" ON "BlockedDate"("date");
