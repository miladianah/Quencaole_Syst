const db = require('../config/db');

exports.getAll = async (req, res) => {
  const [rows] = await db.query(`
    SELECT p.*, c.name AS category_name,
      COALESCE(SUM(sd.quantity), 0) AS total_sold
    FROM products p 
    LEFT JOIN categories c ON p.category_id = c.id 
    LEFT JOIN sale_details sd ON sd.product_id = p.id
    GROUP BY p.id, c.name
    ORDER BY p.name
  `);
  res.json(rows);
};

exports.getLowStock = async (req, res) => {
  const [rows] = await db.query(`
    SELECT p.*, c.name AS category_name 
    FROM products p 
    LEFT JOIN categories c ON p.category_id = c.id 
    WHERE p.stock <= p.low_stock_threshold
    ORDER BY p.stock ASC
  `);
  res.json(rows);
};

exports.create = async (req, res) => {
  const { category_id, name, variant_color, variant_size, unit, stock, buying_price, selling_price, low_stock_threshold } = req.body;
  const [result] = await db.query(
    'INSERT INTO products (category_id, name, variant_color, variant_size, unit, stock, buying_price, selling_price, low_stock_threshold) VALUES (?,?,?,?,?,?,?,?,?)',
    [
      category_id || null, 
      name, 
      variant_color || null, 
      variant_size || null, 
      unit || 'piece', 
      stock || 0, 
      buying_price || 0, 
      selling_price || 0, 
      low_stock_threshold || 5
    ]
  );
  res.status(201).json({ id: result.insertId });
};

exports.update = async (req, res) => {
  const { category_id, name, variant_color, variant_size, unit, stock, buying_price, selling_price, low_stock_threshold } = req.body;
  await db.query(
    'UPDATE products SET category_id=?, name=?, variant_color=?, variant_size=?, unit=?, stock=?, buying_price=?, selling_price=?, low_stock_threshold=? WHERE id=?',
    [category_id || null, name, variant_color || null, variant_size || null, unit, stock, buying_price, selling_price, low_stock_threshold, req.params.id]
  );
  res.json({ message: 'Updated' });
};

exports.remove = async (req, res) => {
  await db.query('DELETE FROM products WHERE id=?', [req.params.id]);
  res.json({ message: 'Deleted' });
};
