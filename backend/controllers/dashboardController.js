const db = require('../config/db');

exports.getSummary = async (req, res) => {
  const [[{ total_revenue }]] = await db.query('SELECT COALESCE(SUM(total_amount),0) AS total_revenue FROM sales');
  const [[{ total_expenses }]] = await db.query('SELECT COALESCE(SUM(amount),0) AS total_expenses FROM expenses');
  const [[{ cogs }]] = await db.query(`
    SELECT COALESCE(SUM(sd.quantity * p.buying_price),0) AS cogs
    FROM sale_details sd JOIN products p ON sd.product_id = p.id
  `);

  const estimated_tax = parseFloat((total_revenue * 0.03).toFixed(2));
  const net_profit = parseFloat((total_revenue - cogs - total_expenses - estimated_tax).toFixed(2));

  res.json({
    total_revenue: parseFloat(total_revenue),
    total_expenses: parseFloat(total_expenses),
    cogs: parseFloat(cogs),
    estimated_tax,
    net_profit,
  });
};

exports.getMonthlySales = async (req, res) => {
  const [rows] = await db.query(`
    SELECT DATE_FORMAT(sale_date, '%Y-%m') AS month, SUM(total_amount) AS revenue
    FROM sales
    GROUP BY month
    ORDER BY month DESC
    LIMIT 12
  `);
  res.json(rows.reverse());
};

exports.getMonthlyExpenses = async (req, res) => {
  const [rows] = await db.query(`
    SELECT DATE_FORMAT(expense_date, '%Y-%m') AS month, SUM(amount) AS expenses
    FROM expenses
    GROUP BY month
    ORDER BY month DESC
    LIMIT 12
  `);
  res.json(rows.reverse());
};
