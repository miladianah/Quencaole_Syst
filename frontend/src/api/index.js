import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const getCategories = () => api.get('/categories');
export const createCategory = (data) => api.post('/categories', data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/categories/${id}`);

export const getProducts = () => api.get('/products');
export const getLowStock = () => api.get('/products/low-stock');
export const createProduct = (data) => api.post('/products', data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);

export const getSales = () => api.get('/sales');
export const getSale = (id) => api.get(`/sales/${id}`);
export const createSale = (data) => api.post('/sales', data);
export const updateSale = (id, data) => api.put(`/sales/${id}`, data);
export const deleteSale = (id) => api.delete(`/sales/${id}`);

export const getExpenses = () => api.get('/expenses');
export const createExpense = (data) => api.post('/expenses', data);
export const updateExpense = (id, data) => api.put(`/expenses/${id}`, data);
export const deleteExpense = (id) => api.delete(`/expenses/${id}`);

export const getDebts = () => api.get('/debts');
export const getDebt = (id) => api.get(`/debts/${id}`);
export const payDebt = (id, amount) => api.put(`/debts/${id}/pay`, { amount });
export const updateDebt = (id, data) => api.put(`/debts/${id}`, data);
export const deleteDebt = (id) => api.delete(`/debts/${id}`);

export const getDashboardSummary = () => api.get('/dashboard/summary');
export const getMonthlySales = () => api.get('/dashboard/monthly-sales');
export const getMonthlyExpenses = () => api.get('/dashboard/monthly-expenses');
