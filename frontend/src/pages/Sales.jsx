import { useEffect, useState } from 'react';
import { getSales, getSale, getProducts, createSale, updateSale, deleteSale } from '../api';
import Modal from '../components/Modal';
import { useLang } from '../context/LangContext';

const S = {
  page: { backgroundColor: '#F2F4F7', minHeight: '100vh' },
  label: { color: '#2C2C2C' },
  muted: { color: '#6b7280' },
  input: { border: '2px solid #e2e6eb', color: '#2C2C2C', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', width: '100%', outline: 'none' },
};

const paymentStatusColor = (status) => {
  if (status === 'Paid') return '#2ECC71';
  if (status === 'Partial') return '#F0A500';
  return '#ef4444';
};

export default function Sales() {
  const { t, lang, formatDate, formatDateTime } = useLang();
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [modal, setModal] = useState(null);
  const [editId, setEditId] = useState(null);
  const [customer, setCustomer] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [debtDate, setDebtDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [amountPaid, setAmountPaid] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: '' }]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [detail, setDetail] = useState(null);

  const load = () => Promise.all([
    getSales().then(r => setSales(r.data)),
    getProducts().then(r => setProducts(r.data)),
  ]);
  useEffect(() => { load(); }, []);

  const addItem = () => setItems(i => [...i, { product_id: '', quantity: '' }]);
  const removeItem = (idx) => setItems(i => i.filter((_, j) => j !== idx));
  const updateItem = (idx, key, val) => setItems(i => i.map((item, j) => j === idx ? { ...item, [key]: val } : item));
  const getTotal = () => items.reduce((sum, item) => {
    const p = products.find(p => p.id === parseInt(item.product_id));
    return (!p || !item.quantity) ? sum : sum + p.selling_price * parseFloat(item.quantity);
  }, 0);

  const totalAmount = getTotal();
  const paid = parseFloat(amountPaid) || 0;
  const computedStatus = totalAmount === 0 ? 'Paid' : paid <= 0 ? 'Debt' : paid >= totalAmount ? 'Paid' : 'Partial';

  const resetForm = () => {
    setEditId(null); setCustomer(''); setCustomerPhone(''); setDueDate(''); setDebtDate(new Date().toISOString().slice(0, 16));
    setPaymentMethod('Cash'); setAmountPaid(''); setItems([{ product_id: '', quantity: '' }]); setError(''); setSuccess('');
  };

  const openEdit = async (id) => {
    const r = await getSale(id);
    const s = r.data;
    setEditId(s.id);
    setCustomer(s.customer_name || '');
    setCustomerPhone(s.customer_phone || '');
    setDueDate(s.due_date ? s.due_date.split('T')[0] : '');
    setDebtDate(s.sale_date ? new Date(s.sale_date).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16));
    setPaymentMethod(s.payment_method || 'Cash');
    setAmountPaid(s.amount_paid?.toString() || '');
    setItems(s.items.map(i => ({ product_id: i.product_id?.toString(), quantity: i.quantity?.toString() })));
    setError(''); setSuccess(''); setModal('new');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        customer_name: customer,
        customer_phone: computedStatus !== 'Paid' ? customerPhone : undefined,
        debt_date: computedStatus !== 'Paid' ? debtDate : undefined,
        due_date: computedStatus !== 'Paid' ? dueDate : undefined,
        items,
        amount_paid: amountPaid || totalAmount,
        payment_method: paymentMethod,
      };
      if (editId) {
        await updateSale(editId, payload);
        setSuccess(t('saleUpdated'));
      } else {
        await createSale(payload);
        setSuccess(t('saleRecorded'));
      }
      setTimeout(() => { setModal(null); resetForm(); load(); }, 1200);
    } catch (err) { setError(err.response?.data?.error || t('error')); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this sale? Stock will be restored.')) return;
    await deleteSale(id);
    load();
  };

  const viewDetail = async (id) => { const r = await getSale(id); setDetail(r.data); };

  const generateReceipt = async (sale) => {
    const r = await getSale(sale.id);
    const s = r.data;
    const w = window.open('', '_blank', 'width=420,height=620');
    const balance = s.total_amount - s.amount_paid;
    w.document.write(`<!DOCTYPE html><html><head><title>${t('receipt')} #${s.id}</title>
      <style>body{font-family:monospace;padding:20px;max-width:350px;margin:auto}
      .hdr{text-align:center;border-bottom:2px dashed #000;padding-bottom:10px;margin-bottom:15px}
      .row{display:flex;justify-content:space-between;margin:6px 0;font-size:13px}
      .tot{border-top:2px dashed #000;padding-top:10px;margin-top:10px;font-weight:bold}
      .ftr{text-align:center;margin-top:20px;font-size:11px}
      .debt{color:#ef4444;font-weight:bold;margin-top:8px}
      @media print{button{display:none}}</style></head><body>
      <div class="hdr"><h2>HIRWA HARDWARE</h2><p>Quencaole - Boneza, Shusho</p>
      <p>${t('receipt')} #${s.id}</p><p>${formatDateTime(new Date(s.sale_date))}</p>
      <p>${t('customer')}: <strong>${s.customer_name || t('walkIn')}</strong></p></div>
      ${s.items.map(i => `<div class="row"><span>${i.product_name}<br><small>${i.quantity} ${i.unit} × ${Number(i.unit_price).toLocaleString()}</small></span><strong>${Number(i.subtotal).toLocaleString()} RWF</strong></div>`).join('')}
      <div class="tot"><div class="row"><span>${t('total')}:</span><span>${Number(s.total_amount).toLocaleString()} RWF</span></div></div>
      <div class="row"><span>${t('paid')}:</span><span>${Number(s.amount_paid || 0).toLocaleString()} RWF</span></div>
      <div class="row"><span>${t('paymentMethod')}:</span><span>${s.payment_method || 'Cash'}</span></div>
      ${balance > 0 ? `<div class="row debt"><span>${t('balance')}:</span><span>${balance.toLocaleString()} RWF</span></div>` : ''}
      <div class="ftr"><p>Murakoze cyane! / Thank you!</p><p>Powered by Quencaole System</p></div>
      <div style="text-align:center;margin-top:20px">
      <button onclick="window.print()" style="padding:10px 20px;background:#4A6FA5;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold;margin-right:8px">${t('print')}</button>
      <button onclick="window.close()" style="padding:10px 20px;background:#6b7280;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:bold">${t('close')}</button>
      </div></body></html>`);
  };

  const totalRevenue = sales.reduce((s, r) => s + parseFloat(r.total_amount), 0);
  const todaySales = sales.filter(s => new Date(s.sale_date).toDateString() === new Date().toDateString());
  const todayRevenue = todaySales.reduce((s, r) => s + parseFloat(r.total_amount), 0);

  return (
    <div className="p-6" style={S.page}>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold" style={S.label}>{t('salesTitle')}</h2>
            <div className="flex gap-6 mt-2">
              <div><p className="text-xs font-bold uppercase" style={S.muted}>{t('totalRevenue')}</p><p className="text-xl font-bold" style={{ color: '#2ECC71' }}>{totalRevenue.toLocaleString()} RWF</p></div>
              <div><p className="text-xs font-bold uppercase" style={S.muted}>{t('today')} ({todaySales.length})</p><p className="text-xl font-bold" style={{ color: '#4A6FA5' }}>{todayRevenue.toLocaleString()} RWF</p></div>
            </div>
          </div>
          <button className="px-5 py-2.5 rounded-lg text-sm font-bold text-white shadow-sm transition-all" style={{ backgroundColor: '#2ECC71' }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#25a85c'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#2ECC71'}
            onClick={() => { resetForm(); setModal('new'); }}>
            {t('newSale')}
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ border: '1px solid #e2e6eb' }}>
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#e8eef6' }}>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('customer')}</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('date')}</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('total')}</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('paid')}</th>
                <th className="px-5 py-3 text-center text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('status')}</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((s, i) => (
                <tr key={s.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f9fafb', borderBottom: '1px solid #e2e6eb' }}>
                  <td className="px-5 py-4 font-semibold" style={{ color: '#2C2C2C' }}>{s.customer_name || t('walkIn')}</td>
                  <td className="px-5 py-4" style={{ color: '#6b7280' }}>{formatDate(new Date(s.sale_date), { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td className="px-5 py-4 text-right font-bold" style={{ color: '#25a85c' }}>{Number(s.total_amount).toLocaleString()} RWF</td>
                  <td className="px-5 py-4 text-right" style={{ color: '#6b7280' }}>{Number(s.amount_paid || 0).toLocaleString()} RWF</td>
                  <td className="px-5 py-4 text-center">
                    <span className="px-2 py-1 rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: paymentStatusColor(s.payment_status) }}>
                      {s.payment_status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => viewDetail(s.id)} className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all mr-1" style={{ backgroundColor: '#4A6FA5' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a5a8c'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = '#4A6FA5'}>{t('view')}</button>
                    <button onClick={() => openEdit(s.id)} className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all mr-1" style={{ backgroundColor: '#6b7280' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#5a6268'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = '#6b7280'}>{t('edit')}</button>
                    <button onClick={() => generateReceipt(s)} className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all mr-1" style={{ backgroundColor: '#2ECC71' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#25a85c'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = '#2ECC71'}>{t('receipt')}</button>
                    <button onClick={() => handleDelete(s.id)} className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all" style={{ backgroundColor: '#F0A500' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#cc8c00'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F0A500'}>{t('delete')}</button>
                  </td>
                </tr>
              ))}
              {sales.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-20" style={S.muted}><p className="text-xl font-semibold">{t('noSales')}</p></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {modal === 'new' && (
          <Modal title={editId ? `${t('edit')} ${t('saleLabel')} #${editId}` : t('newSale')} onClose={() => { setModal(null); resetForm(); }}>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5' }}>{error}</div>}
              {success && <div className="p-3 rounded-lg text-sm font-semibold" style={{ backgroundColor: '#e8faf1', color: '#25a85c', border: '1px solid #2ECC71' }}>{success}</div>}
              <div>
                <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('customerName')}</label>
                <input style={S.input} placeholder={t('walkInPlaceholder')} value={customer} onChange={e => setCustomer(e.target.value)}
                  onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('paymentMethod')}</label>
                  <select style={S.input} value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}
                    onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'}>
                    <option value="Cash">Cash</option>
                    <option value="MoMo">MoMo</option>
                    <option value="Mixed">Mixed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('amountPaid')} (RWF)</label>
                  <input type="number" step="0.01" min="0" style={S.input} placeholder={totalAmount.toLocaleString()} value={amountPaid} onChange={e => setAmountPaid(e.target.value)}
                    onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
                </div>
              </div>

              {computedStatus !== 'Paid' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('customerPhone')}</label>
                    <input style={S.input} placeholder="078... " value={customerPhone} onChange={e => setCustomerPhone(e.target.value)}
                      onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('debtDate')}</label>
                      <input type="datetime-local" style={S.input} value={debtDate} onChange={e => setDebtDate(e.target.value)}
                        onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('dueDate')}</label>
                      <input type="datetime-local" style={S.input} value={dueDate} onChange={e => setDueDate(e.target.value)}
                        onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
                    </div>
                  </div>
                </div>
              )}

              {computedStatus !== 'Paid' && (
                <div className="p-3 rounded-lg text-sm font-bold text-center" style={{ backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5' }}>
                  {t('balance')}: {(totalAmount - paid).toLocaleString()} RWF — {computedStatus === 'Debt' ? t('fullDebt') : t('partialPayment')}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('items')} *</label>
                <div className="space-y-2">
                  {items.map((item, idx) => {
                    const p = products.find(p => p.id === parseInt(item.product_id));
                    return (
                      <div key={idx} className="flex gap-2 items-center p-3 rounded-lg" style={{ backgroundColor: '#F2F4F7' }}>
                        <select style={{ ...S.input, flex: 1 }} value={item.product_id} onChange={e => updateItem(idx, 'product_id', e.target.value)} required
                          onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'}>
                          <option value="">{t('selectProduct')}</option>
                          {products.map(p => <option key={p.id} value={p.id}>{p.name}{p.variant_color ? ` · ${p.variant_color}` : ''}{p.variant_size ? ` / ${p.variant_size}` : ''} ({t('stockLabel')}: {p.stock} {p.unit})</option>)}
                        </select>
                        <input type="number" step="0.001" min="0.001" style={{ ...S.input, width: '100px' }} placeholder={p ? p.unit : t('qty')} value={item.quantity} onChange={e => updateItem(idx, 'quantity', e.target.value)} required
                          onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
                        {p && item.quantity && <span className="text-xs font-bold shrink-0" style={{ color: '#25a85c', width: '90px', textAlign: 'right' }}>{(p.selling_price * parseFloat(item.quantity)).toLocaleString()} RWF</span>}
                        {items.length > 1 && <button type="button" onClick={() => removeItem(idx)} className="font-bold shrink-0" style={{ color: '#F0A500' }}>✕</button>}
                      </div>
                    );
                  })}
                </div>
                <button type="button" onClick={addItem} className="mt-2 text-sm font-semibold" style={{ color: '#4A6FA5' }}>{t('addItem')}</button>
              </div>
              <div className="flex justify-between items-center p-4 rounded-lg" style={{ backgroundColor: '#e8faf1', border: '1px solid #2ECC71' }}>
                <span className="font-bold" style={S.label}>{t('total')}:</span>
                <span className="text-xl font-bold" style={{ color: '#25a85c' }}>{totalAmount.toLocaleString()} RWF</span>
              </div>
              <div className="flex justify-end gap-3 pt-3" style={{ borderTop: '1px solid #e2e6eb' }}>
                <button type="button" onClick={() => { setModal(null); resetForm(); }} className="px-5 py-2.5 rounded-lg text-sm font-semibold" style={{ border: '2px solid #e2e6eb', color: '#4a4a4a' }}>{t('cancel')}</button>
                <button type="submit" className="px-5 py-2.5 rounded-lg text-sm font-bold text-white" style={{ backgroundColor: '#2ECC71' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#25a85c'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#2ECC71'}>{editId ? t('update') : t('recordSale')}</button>
              </div>
            </form>
          </Modal>
        )}

        {detail && (
          <Modal title={`${t('saleDetails')} #${detail.id}`} onClose={() => setDetail(null)}>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><p style={S.muted}>{t('customer')}</p><p className="font-bold" style={S.label}>{detail.customer_name || t('walkIn')}</p></div>
                <div><p style={S.muted}>{t('date')}</p><p className="font-bold" style={S.label}>{formatDateTime(new Date(detail.sale_date))}</p></div>
                <div><p style={S.muted}>{t('paymentMethod')}</p><p className="font-bold" style={S.label}>{detail.payment_method || 'Cash'}</p></div>
                <div><p style={S.muted}>{t('status')}</p><p className="font-bold" style={{ color: paymentStatusColor(detail.payment_status) }}>{detail.payment_status}</p></div>
                <div><p style={S.muted}>{t('amountPaid')}</p><p className="font-bold" style={{ color: '#2ECC71' }}>{Number(detail.amount_paid || 0).toLocaleString()} RWF</p></div>
                {detail.total_amount - detail.amount_paid > 0 && (
                  <div><p style={S.muted}>{t('balance')}</p><p className="font-bold" style={{ color: '#ef4444' }}>{(detail.total_amount - detail.amount_paid).toLocaleString()} RWF</p></div>
                )}
              </div>
              <table className="w-full text-sm">
                <thead><tr style={{ backgroundColor: '#e8eef6' }}>
                  <th className="px-3 py-2 text-left text-xs font-bold" style={{ color: '#4A6FA5' }}>{t('productName')}</th>
                  <th className="px-3 py-2 text-right text-xs font-bold" style={{ color: '#4A6FA5' }}>{t('qty')}</th>
                  <th className="px-3 py-2 text-right text-xs font-bold" style={{ color: '#4A6FA5' }}>{t('price')}</th>
                  <th className="px-3 py-2 text-right text-xs font-bold" style={{ color: '#4A6FA5' }}>{t('total')}</th>
                </tr></thead>
                <tbody>
                  {detail.items?.map(i => (
                    <tr key={i.id} style={{ borderBottom: '1px solid #e2e6eb' }}>
                      <td className="px-3 py-2 font-medium" style={S.label}>{i.product_name}</td>
                      <td className="px-3 py-2 text-right" style={S.muted}>{i.quantity} {i.unit}</td>
                      <td className="px-3 py-2 text-right" style={S.muted}>{Number(i.unit_price).toLocaleString()}</td>
                      <td className="px-3 py-2 text-right font-bold" style={{ color: '#25a85c' }}>{Number(i.subtotal).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex justify-between items-center p-4 rounded-lg" style={{ backgroundColor: '#e8faf1', border: '1px solid #2ECC71' }}>
                <span className="font-bold" style={S.label}>{t('total')}</span>
                <span className="text-xl font-bold" style={{ color: '#25a85c' }}>{Number(detail.total_amount).toLocaleString()} RWF</span>
              </div>
              <button onClick={() => { generateReceipt(detail); setDetail(null); }} className="w-full py-3 rounded-lg font-bold text-white" style={{ backgroundColor: '#4A6FA5' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a5a8c'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#4A6FA5'}>{t('printReceipt')}</button>
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
}
