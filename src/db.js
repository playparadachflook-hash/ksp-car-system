const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '192.168.2.254',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'opd',
  password: process.env.DB_PASSWORD || 'opd',
  database: process.env.DB_NAME || 'carsystem',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
  charset: 'utf8mb4',
});
if (pool.pool) { pool.pool.on('connection', (conn) => conn.query('SET NAMES utf8mb4')); }

(async function ensureColumns() {
  try {
    const [cols] = await pool.query("SHOW COLUMNS FROM bookroom LIKE 'assigned_to'");
    if (!cols.length) {
      await pool.query("ALTER TABLE bookroom ADD COLUMN assigned_to VARCHAR(255) NULL DEFAULT ''");
    }
    const [drvActiveCols] = await pool.query("SHOW COLUMNS FROM equip LIKE 'is_active'");
    if (!drvActiveCols.length) {
      await pool.query('ALTER TABLE equip ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1');
    }
    const [drvUserCols] = await pool.query("SHOW COLUMNS FROM equip LIKE 'username'");
    if (!drvUserCols.length) {
      await pool.query("ALTER TABLE equip ADD COLUMN username VARCHAR(100) NULL DEFAULT ''");
    }
    const [drvPassCols] = await pool.query("SHOW COLUMNS FROM equip LIKE 'password'");
    if (!drvPassCols.length) {
      await pool.query("ALTER TABLE equip ADD COLUMN password VARCHAR(255) NULL DEFAULT ''");
    }
    const [userActiveCols] = await pool.query("SHOW COLUMNS FROM personaldata LIKE 'is_active'");
    if (!userActiveCols.length) {
      await pool.query('ALTER TABLE personaldata ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1');
    }
  } catch (err) {
    console.warn('ensureColumns (carsystem):', err.message);
  }
})();

async function all(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

async function get(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows[0] || null;
}

async function run(sql, params = []) {
  const [res] = await pool.query(sql, params);
  return { lastInsertRowid: res.insertId, changes: res.affectedRows };
}

module.exports = { pool, query: all, all, get, run };
