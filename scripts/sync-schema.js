const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const dbPath = path.resolve('./prisma/prisma/dev.db');
console.log('Syncing database at:', dbPath);

const db = new DatabaseSync(dbPath);

function getColumns(table) {
  try {
    return db.prepare(`PRAGMA table_info("${table}")`).all().map(c => c.name);
  } catch (err) {
    return [];
  }
}

function addColumnIfNotExists(table, column, colDef) {
  const cols = getColumns(table);
  if (!cols.includes(column)) {
    console.log(`Adding ${column} to ${table}...`);
    db.exec(`ALTER TABLE "${table}" ADD COLUMN "${column}" ${colDef};`);
  } else {
    console.log(`Column ${column} already exists on ${table}.`);
  }
}

// Check Booking table
addColumnIfNotExists('Booking', 'type', "TEXT NOT NULL DEFAULT 'PACKAGE'");
addColumnIfNotExists('Booking', 'preferredTheme', 'TEXT');
addColumnIfNotExists('Booking', 'budget', 'REAL');
addColumnIfNotExists('Booking', 'notes', 'TEXT');
addColumnIfNotExists('Booking', 'rejectionReason', 'TEXT');

// Check User table
addColumnIfNotExists('User', 'isActive', 'BOOLEAN NOT NULL DEFAULT 1');
addColumnIfNotExists('User', 'mustChangePassword', 'BOOLEAN NOT NULL DEFAULT 0');

// Check Notification table
const notifCols = getColumns('Notification');
if (notifCols.includes('clientId') && !notifCols.includes('userId')) {
  addColumnIfNotExists('Notification', 'userId', 'TEXT');
  db.exec('UPDATE "Notification" SET "userId" = "clientId" WHERE "userId" IS NULL;');
}

// Check Payment table
addColumnIfNotExists('Payment', 'proofImageUrl', 'TEXT');
addColumnIfNotExists('Payment', 'rejectionReason', 'TEXT');

// Clear mustChangePassword for owner so they go straight to dashboard
db.exec("UPDATE \"User\" SET \"mustChangePassword\" = 0 WHERE \"email\" = 'e.eventguru@gmail.com';");

console.log('Database schema synchronized successfully!');
db.close();
