const db = require('../config/db');

exports.getAll = async (req, res) => {
  const [rows] = await db.query('SELECT * FROM expenses ORDER BY expense_date DESC');
  res.json(rows);
};

exports.create = async (req, res) => {
  const { description, amount, expense_date } = req.body;
  if (!description || !amount || !expense_date) return res.status(400).json({ error: 'All fields required' });
  const [result] = await db.query(
    'INSERT INTO expenses (description, amount, expense_date) VALUES (?,?,?)',
    [description, amount, expense_date]
  );
  res.status(201).json({ id: result.insertId });
};

exports.update = async (req, res) => {
  const { description, amount, expense_date } = req.body;
  await db.query('UPDATE expenses SET description=?, amount=?, expense_date=? WHERE id=?',
    [description, amount, expense_date, req.params.id]);
  res.json({ message: 'Updated' });
};

exports.remove = async (req, res) => {
  await db.query('DELETE FROM expenses WHERE id=?', [req.params.id]);
  res.json({ message: 'Deleted' });
};
