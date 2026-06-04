import { useEffect, useState } from 'react';
import { getExpenses, createExpense, updateExpense, deleteExpense } from '../api';
import Modal from '../components/Modal';
import { useLang } from '../context/LangContext';

const today = () => new Date().toISOString().split('T')[0];
const empty = { description: '', amount: '', expense_date: today() };
const S = {
  page: { backgroundColor: '#F2F4F7', minHeight: '100vh' },
  label: { color: '#2C2C2C' },
  muted: { color: '#6b7280' },
  input: { border: '2px solid #e2e6eb', color: '#2C2C2C', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', width: '100%', outline: 'none' },
};

export default function Expenses() {
  const { t } = useLang();
  const [expenses, setExpenses] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = () => getExpenses().then(r => setExpenses(r.data));
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(empty); setError(''); setSuccess(''); setModal('add'); };
  const openEdit = (e) => { setForm({ description: e.description, amount: e.amount, expense_date: e.expense_date.split('T')[0] }); setError(''); setSuccess(''); setModal(e); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal === 'add') await createExpense(form);
      else await updateExpense(modal.id, form);
      setSuccess(t(modal === 'add' ? 'expenseAdded' : 'expenseUpdated'));
      setTimeout(() => { setModal(null); setSuccess(''); load(); }, 1200);
    } catch (err) { setError(err.response?.data?.error || t('error')); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return;
    await deleteExpense(id);
    load();
  };

  const total = expenses.reduce((s, e) => s + parseFloat(e.amount), 0);
  const thisMonth = expenses.filter(e => {
    const d = new Date(e.expense_date);
    const n = new Date();
    return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear();
  }).reduce((s, e) => s + parseFloat(e.amount), 0);

  return (
    <div className="p-6" style={S.page}>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold" style={S.label}>{t('expensesTitle')}</h2>
            <div className="flex gap-6 mt-2">
              <div><p className="text-xs font-bold uppercase" style={S.muted}>{t('totalExpensesLabel')}</p><p className="text-xl font-bold" style={{ color: '#F0A500' }}>{total.toLocaleString()} RWF</p></div>
              <div><p className="text-xs font-bold uppercase" style={S.muted}>{t('thisMonth')}</p><p className="text-xl font-bold" style={{ color: '#4A6FA5' }}>{thisMonth.toLocaleString()} RWF</p></div>
            </div>
          </div>
          <button className="px-5 py-2.5 rounded-lg text-sm font-bold text-white shadow-sm transition-all" style={{ backgroundColor: '#F0A500' }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#cc8c00'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F0A500'}
            onClick={openAdd}>
            {t('addExpense')}
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ border: '1px solid #e2e6eb' }}>
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#e8eef6' }}>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('description')}</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('expDate')}</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('amount')}</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e, i) => (
                <tr key={e.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f9fafb', borderBottom: '1px solid #e2e6eb' }}>
                  <td className="px-5 py-4 font-semibold" style={{ color: '#2C2C2C' }}>{e.description}</td>
                  <td className="px-5 py-4" style={{ color: '#6b7280' }}>{e.expense_date?.split('T')[0]}</td>
                  <td className="px-5 py-4 text-right font-bold" style={{ color: '#cc8c00' }}>{Number(e.amount).toLocaleString()} RWF</td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => openEdit(e)} className="px-4 py-1.5 rounded-lg text-xs font-bold text-white transition-all mr-2" style={{ backgroundColor: '#4A6FA5' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a5a8c'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = '#4A6FA5'}>{t('edit')}</button>
                    <button onClick={() => handleDelete(e.id)} className="px-4 py-1.5 rounded-lg text-xs font-bold text-white transition-all" style={{ backgroundColor: '#F0A500' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#cc8c00'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F0A500'}>{t('delete')}</button>
                  </td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-20" style={S.muted}><p className="text-xl font-semibold">{t('noExpenses')}</p></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {modal && (
          <Modal title={modal === 'add' ? t('addExpense') : t('editExpense')} onClose={() => setModal(null)}>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5' }}>{error}</div>}
              {success && <div className="p-3 rounded-lg text-sm font-semibold" style={{ backgroundColor: '#e8faf1', color: '#25a85c', border: '1px solid #2ECC71' }}>{success}</div>}
              <div>
                <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('description')} *</label>
                <input style={S.input} placeholder={t('descPlaceholder')} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  onFocus={e => e.currentTarget.style.borderColor = '#F0A500'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} required autoFocus />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('amount')} (RWF) *</label>
                <input type="number" step="0.01" min="0" style={S.input} placeholder="0.00" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                  onFocus={e => e.currentTarget.style.borderColor = '#F0A500'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} required />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('expDate')} *</label>
                <input type="date" style={S.input} value={form.expense_date} onChange={e => setForm(f => ({ ...f, expense_date: e.target.value }))}
                  onFocus={e => e.currentTarget.style.borderColor = '#F0A500'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} required />
              </div>
              <div className="flex justify-end gap-3 pt-3" style={{ borderTop: '1px solid #e2e6eb' }}>
                <button type="button" onClick={() => setModal(null)} className="px-5 py-2.5 rounded-lg text-sm font-semibold" style={{ border: '2px solid #e2e6eb', color: '#4a4a4a' }}>{t('cancel')}</button>
                <button type="submit" className="px-5 py-2.5 rounded-lg text-sm font-bold text-white" style={{ backgroundColor: '#F0A500' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#cc8c00'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F0A500'}>
                  {modal === 'add' ? t('add') : t('update')}
                </button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </div>
  );
}
