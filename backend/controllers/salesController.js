const db = require('../config/db');

exports.getAll = async (req, res) => {
  const [sales] = await db.query('SELECT * FROM sales ORDER BY sale_date DESC');
  res.json(sales);
};

exports.getOne = async (req, res) => {
  const [[sale]] = await db.query('SELECT * FROM sales WHERE id=?', [req.params.id]);
  if (!sale) return res.status(404).json({ error: 'Not found' });
  const [details] = await db.query(`
    SELECT sd.*, p.name AS product_name, p.unit 
    FROM sale_details sd 
    JOIN products p ON sd.product_id = p.id 
    WHERE sd.sale_id=?
  `, [req.params.id]);
  res.json({ ...sale, items: details });
};

exports.create = async (req, res) => {
  const { customer_name, customer_phone, debt_date, due_date, items, amount_paid, payment_method } = req.body;
  if (!items || !items.length) return res.status(400).json({ error: 'Items required' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    let total = 0;
    for (const item of items) {
      const [[product]] = await conn.query('SELECT * FROM products WHERE id=? FOR UPDATE', [item.product_id]);
      if (!product) throw new Error(`Product ${item.product_id} not found`);
      if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);
      item.unit_price = product.selling_price;
      item.subtotal = parseFloat((item.quantity * product.selling_price).toFixed(2));
      total += item.subtotal;
    }

    const paid = amount_paid ? parseFloat(amount_paid) : total;
    let payment_status = 'Paid';
    if (paid <= 0) payment_status = 'Debt';
    else if (paid < total) payment_status = 'Partial';

    const [saleResult] = await conn.query(
      'INSERT INTO sales (customer_name, customer_phone, due_date, sale_date, total_amount, amount_paid, payment_status, payment_method) VALUES (?,?,?,?,?,?,?,?)',
      [customer_name || null, customer_phone || null, due_date || null, debt_date || null, total, paid, payment_status, payment_method || 'Cash']
    );
    const saleId = saleResult.insertId;

    for (const item of items) {
      await conn.query(
        'INSERT INTO sale_details (sale_id, product_id, quantity, unit_price, subtotal) VALUES (?,?,?,?,?)',
        [saleId, item.product_id, item.quantity, item.unit_price, item.subtotal]
      );
      await conn.query('UPDATE products SET stock = stock - ? WHERE id=?', [item.quantity, item.product_id]);
    }

    // Create debt record if payment is Partial or Debt
    if (payment_status !== 'Paid') {
      const remaining = total - paid;
      await conn.query(
        'INSERT INTO debts (sale_id, customer_name, customer_phone, remaining_amount, due_date, status) VALUES (?,?,?,?,?,?)',
        [saleId, customer_name || 'Walk-in', customer_phone || 'Nta yo', remaining, due_date || null, 'Unpaid']
      );
    }

    await conn.commit();
    res.status(201).json({ id: saleId, total_amount: total, amount_paid: paid, payment_status, payment_method });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ error: err.message });
  } finally {
    conn.release();
  }
};

exports.update = async (req, res) => {
  const { customer_name, customer_phone, debt_date, due_date, items, amount_paid, payment_method } = req.body;
  const saleId = req.params.id;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [[existing]] = await conn.query('SELECT * FROM sales WHERE id=? FOR UPDATE', [saleId]);
    if (!existing) return res.status(404).json({ error: 'Sale not found' });

    const [oldDetails] = await conn.query('SELECT * FROM sale_details WHERE sale_id=?', [saleId]);
    for (const d of oldDetails) {
      await conn.query('UPDATE products SET stock = stock + ? WHERE id=?', [d.quantity, d.product_id]);
    }

    await conn.query('DELETE FROM sale_details WHERE sale_id=?', [saleId]);
    await conn.query('DELETE FROM debts WHERE sale_id=?', [saleId]);

    let total = 0;
    for (const item of items) {
      const [[product]] = await conn.query('SELECT * FROM products WHERE id=? FOR UPDATE', [item.product_id]);
      if (!product) throw new Error(`Product ${item.product_id} not found`);
      if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);
      item.unit_price = product.selling_price;
      item.subtotal = parseFloat((item.quantity * product.selling_price).toFixed(2));
      total += item.subtotal;
    }

    const paid = amount_paid ? parseFloat(amount_paid) : total;
    let payment_status = 'Paid';
    if (paid <= 0) payment_status = 'Debt';
    else if (paid < total) payment_status = 'Partial';

    await conn.query(
      'UPDATE sales SET customer_name=?, customer_phone=?, due_date=?, sale_date=?, total_amount=?, amount_paid=?, payment_status=?, payment_method=? WHERE id=?',
      [customer_name || null, customer_phone || null, due_date || null, debt_date || null, total, paid, payment_status, payment_method || 'Cash', saleId]
    );

    for (const item of items) {
      await conn.query(
        'INSERT INTO sale_details (sale_id, product_id, quantity, unit_price, subtotal) VALUES (?,?,?,?,?)',
        [saleId, item.product_id, item.quantity, item.unit_price, item.subtotal]
      );
      await conn.query('UPDATE products SET stock = stock - ? WHERE id=?', [item.quantity, item.product_id]);
    }

    if (payment_status !== 'Paid') {
      const remaining = total - paid;
      await conn.query(
        'INSERT INTO debts (sale_id, customer_name, customer_phone, remaining_amount, due_date, status) VALUES (?,?,?,?,?,?)',
        [saleId, customer_name || 'Walk-in', customer_phone || 'Nta yo', remaining, due_date || null, 'Unpaid']
      );
    }

    await conn.commit();
    res.json({ id: saleId, total_amount: total, amount_paid: paid, payment_status, payment_method });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ error: err.message });
  } finally {
    conn.release();
  }
};

exports.remove = async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [details] = await conn.query('SELECT * FROM sale_details WHERE sale_id=?', [req.params.id]);
    for (const d of details) {
      await conn.query('UPDATE products SET stock = stock + ? WHERE id=?', [d.quantity, d.product_id]);
    }
    await conn.query('DELETE FROM sales WHERE id=?', [req.params.id]);
    await conn.commit();
    res.json({ message: 'Sale reversed and deleted' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
};
