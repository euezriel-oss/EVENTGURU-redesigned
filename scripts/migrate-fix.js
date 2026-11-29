const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

// Find all .db files
const candidates = [
  path.resolve('./prisma/dev.db'),
  path.resolve('./prisma/prisma/dev.db'),
  path.resolve('./dev.db')
];

for (const dbPath of candidates) {
  if (fs.existsSync(dbPath)) {
    console.log('Processing DB:', dbPath);
    const db = new DatabaseSync(dbPath);

    // Check User columns
    const userCols = db.prepare("PRAGMA table_info('User')").all().map(c => c.name);
    console.log('User columns:', userCols);
    if (!userCols.includes('isActive')) {
      console.log('Adding isActive to User table...');
      db.exec('ALTER TABLE "User" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT 1;');
    }
    if (!userCols.includes('mustChangePassword')) {
      console.log('Adding mustChangePassword to User table...');
      db.exec('ALTER TABLE "User" ADD COLUMN "mustChangePassword" BOOLEAN NOT NULL DEFAULT 0;');
    }

    // Check Notification columns
    const notifCols = db.prepare("PRAGMA table_info('Notification')").all().map(c => c.name);
    console.log('Notification columns:', notifCols);
    if (notifCols.includes('clientId') && !notifCols.includes('userId')) {
      console.log('Adding userId to Notification table...');
      db.exec('ALTER TABLE "Notification" ADD COLUMN "userId" TEXT;');
      db.exec('UPDATE "Notification" SET "userId" = "clientId" WHERE "userId" IS NULL;');
    }

    db.close();
    console.log('Successfully updated:', dbPath);
  }
}
