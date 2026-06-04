import { useEffect, useState } from 'react';
import { getDebts, payDebt, updateDebt, deleteDebt } from '../api';
import { useLang } from '../context/LangContext';
import Modal from '../components/Modal';

const S = {
  page: { backgroundColor: '#F2F4F7', minHeight: '100vh' },
  label: { color: '#2C2C2C' },
  muted: { color: '#6b7280' },
  input: { border: '2px solid #e2e6eb', color: '#2C2C2C', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', width: '100%', outline: 'none' },
};

export default function Debts() {
  const { t } = useLang();
  const formatDateFull = (d) => {
    if (!d) return '—';
    const dt = new Date(d);
    if (isNaN(dt)) return d;
    return dt.toLocaleString('en-US', { year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
  };
  const [debts, setDebts] = useState([]);
  const [payModal, setPayModal] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [editDebt, setEditDebt] = useState(null);
  const [editForm, setEditForm] = useState({ customer_name: '', customer_phone: '', remaining_amount: '', due_date: '' });

  const load = () => getDebts().then(r => setDebts(r.data));
  useEffect(() => { load(); }, []);

  const handlePay = async (debt) => {
    try {
      await payDebt(debt.id, payAmount || debt.remaining_amount);
      setPayModal(null);
      setPayAmount('');
      load();
    } catch (err) { alert(err.response?.data?.error || 'Error'); }
  };

  const openEdit = (d) => {
    setEditDebt(d);
    setEditForm({
      customer_name: d.customer_name || '',
      customer_phone: d.customer_phone || '',
      remaining_amount: d.remaining_amount?.toString() || '',
      due_date: d.due_date ? new Date(d.due_date).toISOString().slice(0, 16) : '',
    });
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      await updateDebt(editDebt.id, editForm);
      setEditDebt(null);
      load();
    } catch (err) { alert(err.response?.data?.error || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this debt record?')) return;
    try {
      await deleteDebt(id);
      load();
    } catch (err) { alert(err.response?.data?.error || 'Error'); }
  };

  const totalDebt = debts.reduce((s, d) => s + parseFloat(d.remaining_amount), 0);
  const unpaid = debts.filter(d => d.status === 'Unpaid');

  return (
    <div className="p-6" style={S.page}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold" style={S.label}>{t('debtsManagement')}</h2>
          <div className="flex gap-6 mt-2">
            <div><p className="text-xs font-bold uppercase" style={S.muted}>{t('totalDebt')}</p><p className="text-xl font-bold" style={{ color: '#ef4444' }}>{totalDebt.toLocaleString()} RWF</p></div>
            <div><p className="text-xs font-bold uppercase" style={S.muted}>{t('unpaidCustomers')}</p><p className="text-xl font-bold" style={{ color: '#F0A500' }}>{unpaid.length}</p></div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ border: '1px solid #e2e6eb' }}>
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#e8eef6' }}>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('customer')}</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('phone')}</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('totalSale')}</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('remaining')}</th>
                <th className="px-5 py-3 text-center text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('debtTakenAt')}</th>
                <th className="px-5 py-3 text-center text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('dueDate')}</th>
                <th className="px-5 py-3 text-center text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('status')}</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {debts.map((d, i) => (
                <tr key={d.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f9fafb', borderBottom: '1px solid #e2e6eb' }}>
                  <td className="px-5 py-4 font-semibold" style={{ color: '#2C2C2C' }}>{d.customer_name}</td>
                  <td className="px-5 py-4" style={{ color: '#6b7280' }}>{d.customer_phone}</td>
                  <td className="px-5 py-4 text-right" style={{ color: '#6b7280' }}>{Number(d.total_amount).toLocaleString()} RWF</td>
                  <td className="px-5 py-4 text-right font-bold" style={{ color: '#ef4444' }}>{Number(d.remaining_amount).toLocaleString()} RWF</td>
                  <td className="px-5 py-4 text-center" style={{ color: '#6b7280' }}>{formatDateFull(d.sale_date)}</td>
                  <td className="px-5 py-4 text-center" style={{ color: '#6b7280' }}>{formatDateFull(d.due_date)}</td>
                  <td className="px-5 py-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold text-white ${d.status === 'Paid' ? '' : ''}`}
                      style={{ backgroundColor: d.status === 'Paid' ? '#2ECC71' : '#F0A500' }}>
                      {d.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {d.status === 'Unpaid' && (
                      <button onClick={() => { setPayModal(d); setPayAmount(d.remaining_amount); }}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all mr-1"
                        style={{ backgroundColor: '#2ECC71' }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#25a85c'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = '#2ECC71'}>
                        {t('pay')}
                      </button>
                    )}
                    <button onClick={() => openEdit(d)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all mr-1"
                      style={{ backgroundColor: '#6b7280' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#5a6268'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = '#6b7280'}>
                      {t('edit')}
                    </button>
                    <button onClick={() => handleDelete(d.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all"
                      style={{ backgroundColor: '#ef4444' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#dc2626'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = '#ef4444'}>
                      {t('delete')}
                    </button>
                  </td>
                </tr>
              ))}
              {debts.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-20" style={S.muted}><p className="text-xl font-semibold">{t('noDebts')}</p></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {payModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={() => { setPayModal(null); setPayAmount(''); }}>
            <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
              <h3 className="text-lg font-bold mb-4" style={S.label}>{t('receivePayment')}</h3>
              <p className="text-sm mb-2" style={S.muted}>{t('customer')}: <strong>{payModal.customer_name}</strong></p>
              <p className="text-sm mb-4" style={S.muted}>{t('remaining')}: <strong style={{ color: '#ef4444' }}>{Number(payModal.remaining_amount).toLocaleString()} RWF</strong></p>
              <input type="number" step="0.01" min="0.01" style={S.input} value={payAmount}
                onChange={e => setPayAmount(e.target.value)}
                onFocus={e => e.currentTarget.style.borderColor = '#2ECC71'}
                onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'}
                placeholder={t('amountToReceive')} autoFocus />
              <div className="flex justify-end gap-3 mt-5">
                <button onClick={() => { setPayModal(null); setPayAmount(''); }}
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold" style={{ border: '2px solid #e2e6eb', color: '#4a4a4a' }}>{t('cancel')}</button>
                <button onClick={() => handlePay(payModal)}
                  className="px-5 py-2.5 rounded-lg text-sm font-bold text-white" style={{ backgroundColor: '#2ECC71' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#25a85c'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#2ECC71'}>{t('confirmPayment')}</button>
              </div>
            </div>
          </div>
        )}

        {editDebt && (
          <Modal title={`${t('edit')} ${t('debt')}`} onClose={() => setEditDebt(null)}>
            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('customer')}</label>
                <input style={S.input} value={editForm.customer_name} onChange={e => setEditForm({ ...editForm, customer_name: e.target.value })}
                  onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('phone')}</label>
                <input style={S.input} value={editForm.customer_phone} onChange={e => setEditForm({ ...editForm, customer_phone: e.target.value })}
                  onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('remaining')} (RWF)</label>
                <input type="number" step="0.01" min="0" style={S.input} value={editForm.remaining_amount} onChange={e => setEditForm({ ...editForm, remaining_amount: e.target.value })}
                  onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('dueDate')}</label>
                <input type="datetime-local" style={S.input} value={editForm.due_date} onChange={e => setEditForm({ ...editForm, due_date: e.target.value })}
                  onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
              </div>
              <div className="flex justify-end gap-3 pt-3" style={{ borderTop: '1px solid #e2e6eb' }}>
                <button type="button" onClick={() => setEditDebt(null)}
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold" style={{ border: '2px solid #e2e6eb', color: '#4a4a4a' }}>{t('cancel')}</button>
                <button type="submit"
                  className="px-5 py-2.5 rounded-lg text-sm font-bold text-white" style={{ backgroundColor: '#4A6FA5' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a5a8c'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#4A6FA5'}>{t('update')}</button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </div>
  );
}
