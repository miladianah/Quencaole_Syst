const db = require('../config/db');

exports.getAll = async (req, res) => {
  const [rows] = await db.query(`
    SELECT d.*, s.total_amount, s.amount_paid, s.sale_date 
    FROM debts d 
    JOIN sales s ON d.sale_id = s.id 
    ORDER BY d.status ASC, d.id DESC
  `);
  res.json(rows);
};

exports.getOne = async (req, res) => {
  const [[row]] = await db.query(`
    SELECT d.*, s.total_amount, s.amount_paid 
    FROM debts d 
    JOIN sales s ON d.sale_id = s.id 
    WHERE d.id=?
  `, [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
};

exports.markPaid = async (req, res) => {
  const { amount } = req.body;
  const [[debt]] = await db.query('SELECT * FROM debts WHERE id=?', [req.params.id]);
  if (!debt) return res.status(404).json({ error: 'Debt not found' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const newRemaining = debt.remaining_amount - (amount || debt.remaining_amount);
    const newStatus = newRemaining <= 0 ? 'Paid' : 'Unpaid';

    await conn.query('UPDATE debts SET remaining_amount=?, status=? WHERE id=?',
      [Math.max(0, newRemaining), newStatus, req.params.id]);

    // Also update the sale
    await conn.query(
      'UPDATE sales SET amount_paid = amount_paid + ?, payment_status = ? WHERE id=?',
      [amount || debt.remaining_amount, newStatus === 'Paid' ? 'Paid' : 'Partial', debt.sale_id]
    );

    await conn.commit();
    res.json({ message: 'Debt updated', remaining: Math.max(0, newRemaining), status: newStatus });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
};

exports.update = async (req, res) => {
  const { customer_name, customer_phone, remaining_amount, due_date } = req.body;
  const [[debt]] = await db.query('SELECT * FROM debts WHERE id=?', [req.params.id]);
  if (!debt) return res.status(404).json({ error: 'Debt not found' });

  try {
    await db.query(
      'UPDATE debts SET customer_name=?, customer_phone=?, remaining_amount=?, due_date=? WHERE id=?',
      [customer_name || debt.customer_name, customer_phone || debt.customer_phone, remaining_amount ?? debt.remaining_amount, due_date || debt.due_date, req.params.id]
    );
    res.json({ message: 'Debt updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.remove = async (req, res) => {
  const [[debt]] = await db.query('SELECT * FROM debts WHERE id=?', [req.params.id]);
  if (!debt) return res.status(404).json({ error: 'Debt not found' });

  try {
    await db.query('DELETE FROM debts WHERE id=?', [req.params.id]);
    res.json({ message: 'Debt deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
