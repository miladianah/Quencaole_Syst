require('dotenv').config();
const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    // Check if column exists
    const [cols] = await conn.query("SHOW COLUMNS FROM sales LIKE 'customer_phone'");
    if (cols.length === 0) {
      await conn.query('ALTER TABLE sales ADD COLUMN customer_phone VARCHAR(15) DEFAULT NULL AFTER payment_method');
      console.log('✓ Added customer_phone column to sales table');
    } else {
      console.log('→ customer_phone column already exists');
    }
  } catch (err) {
    console.error('Migration failed:', err.message);
  } finally {
    await conn.end();
  }
})();
