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
    // Check sales table columns
    const [salesCols] = await conn.query("SHOW COLUMNS FROM sales");
    const salesColNames = salesCols.map(c => c.Field);

    if (!salesColNames.includes('customer_phone')) {
      await conn.query('ALTER TABLE sales ADD COLUMN customer_phone VARCHAR(15) DEFAULT NULL AFTER payment_method');
      console.log('+ Added customer_phone to sales');
    } else {
      console.log('OK  customer_phone in sales');
    }

    if (!salesColNames.includes('due_date')) {
      await conn.query('ALTER TABLE sales ADD COLUMN due_date DATE DEFAULT NULL AFTER customer_phone');
      console.log('+ Added due_date to sales');
    } else {
      console.log('OK  due_date in sales');
    }

    // Check debts table columns
    const [debtsCols] = await conn.query("SHOW COLUMNS FROM debts");
    const debtsColNames = debtsCols.map(c => c.Field);

    if (!debtsColNames.includes('customer_phone')) {
      await conn.query("ALTER TABLE debts ADD COLUMN customer_phone VARCHAR(15) DEFAULT 'Nta yo' AFTER customer_name");
      console.log('+ Added customer_phone to debts');
    } else {
      console.log('OK  customer_phone in debts');
    }

    if (!debtsColNames.includes('due_date')) {
      await conn.query('ALTER TABLE debts ADD COLUMN due_date DATE DEFAULT NULL AFTER remaining_amount');
      console.log('+ Added due_date to debts');
    } else {
      console.log('OK  due_date in debts');
    }

    console.log('\nMigration complete.');
  } catch (err) {
    console.error('Migration failed:', err.message);
  } finally {
    await conn.end();
  }
})();
