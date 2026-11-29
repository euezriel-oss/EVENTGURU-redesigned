const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const dbPath = path.resolve('./prisma/prisma/dev.db');
const db = new DatabaseSync(dbPath);
db.exec("UPDATE User SET mustChangePassword = 0 WHERE email = 'e.eventguru@gmail.com';");
console.log('Updated mustChangePassword to 0 for owner');
db.close();
