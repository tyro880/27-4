const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const dbPath = process.env.DB_PATH || './database/heritage.db';
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath);

const addColumnIfNotExists = (tableName, columnName, columnDef) => {
  return new Promise((resolve) => {
    db.all(`PRAGMA table_info(${tableName})`, [], (err, columns) => {
      if (err) {
        console.error(`检查表 ${tableName} 结构时出错:`, err);
        resolve(false);
        return;
      }
      
      const exists = columns.some(col => col.name === columnName);
      if (exists) {
        resolve(false);
        return;
      }
      
      db.run(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef}`, [], (err) => {
        if (err) {
          console.error(`添加列 ${columnName} 到 ${tableName} 失败:`, err);
          resolve(false);
        } else {
          console.log(`已添加列 ${columnName} 到 ${tableName}`);
          resolve(true);
        }
      });
    });
  });
};

const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(async () => {
      db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'collector',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        type TEXT NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        location TEXT,
        latitude REAL,
        longitude REAL,
        photo_base64 TEXT,
        status TEXT DEFAULT 'pending',
        review_comment TEXT,
        is_featured INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        reviewed_at DATETIME,
        FOREIGN KEY (user_id) REFERENCES users (id)
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        entry_id INTEGER NOT NULL,
        nickname TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (entry_id) REFERENCES entries (id)
      )`);

      await addColumnIfNotExists('entries', 'is_featured', 'INTEGER DEFAULT 0');

      const checkUserQuery = "SELECT id FROM users WHERE username IN ('collector1', 'admin1')";
      db.all(checkUserQuery, [], (err, rows) => {
        if (err) {
          console.error('检查用户时出错:', err);
          reject(err);
          return;
        }

        const existingUsers = rows.map(row => row.id);
        const password = '123456';
        const hashedPassword = bcrypt.hashSync(password, 10);

        if (!existingUsers.includes(1)) {
          db.run(`INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)`, 
            ['collector1', hashedPassword, 'collector']);
          console.log('内置采集员账号已创建: collector1 / 123456');
        }

        if (!existingUsers.includes(2)) {
          db.run(`INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)`, 
            ['admin1', hashedPassword, 'admin']);
          console.log('内置管理员账号已创建: admin1 / 123456');
        }

        console.log('数据库初始化完成');
        resolve();
      });
    });
  });
};

module.exports = { db, initDatabase };
