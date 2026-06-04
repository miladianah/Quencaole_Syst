import { useEffect, useState } from 'react';
import { getDashboardSummary, getSales, getExpenses, getProducts, getDebts } from '../api';
import { useLang } from '../context/LangContext';

const getPeriodDates = (period) => {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  if (period === 'daily') return { from: today, to: today };
  if (period === 'weekly') {
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(new Date().setDate(diff));
    return { from: monday.toISOString().split('T')[0], to: today };
  }
  if (period === 'monthly') {
    return { from: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0], to: today };
  }
  return { from: '', to: '' };
};

const S = {
  page: { backgroundColor: '#F2F4F7', minHeight: '100vh' },
  card: { backgroundColor: '#ffffff', border: '1px solid #e2e6eb' },
  label: { color: '#2C2C2C' },
  muted: { color: '#6b7280' },
  input: { border: '2px solid #e2e6eb', color: '#2C2C2C', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', width: '100%', outline: 'none', backgroundColor: '#fff' },
  slateBtn: { backgroundColor: '#4A6FA5', color: '#fff' },
  emeraldBtn: { backgroundColor: '#2ECC71', color: '#fff' },
};

export default function Reports() {
  const { t, lang, formatDate, formatDateTime } = useLang();
  const [summary, setSummary] = useState(null);
  const [sales, setSales] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [products, setProducts] = useState([]);
  const [debts, setDebts] = useState([]);
  const [reportType, setReportType] = useState('summary');
  const [period, setPeriod] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    getDashboardSummary().then(r => setSummary(r.data));
    getSales().then(r => setSales(r.data));
    getExpenses().then(r => setExpenses(r.data));
    getProducts().then(r => setProducts(r.data));
    getDebts().then(r => setDebts(r.data));
  }, []);

  const handlePeriod = (p) => {
    setPeriod(p);
    if (p === 'all') { setDateFrom(''); setDateTo(''); }
    else { const { from, to } = getPeriodDates(p); setDateFrom(from); setDateTo(to); }
  };

  const filterByDate = (items, field) => {
    if (!dateFrom && !dateTo) return items;
    return items.filter(item => {
      const d = new Date(item[field]).toISOString().split('T')[0];
      if (dateFrom && d < dateFrom) return false;
      if (dateTo && d > dateTo) return false;
      return true;
    });
  };

  const filteredSales = filterByDate(sales, 'sale_date');
  const filteredExpenses = filterByDate(expenses, 'expense_date');
  const totalRev = filteredSales.reduce((s, r) => s + parseFloat(r.total_amount), 0);
  const totalExp = filteredExpenses.reduce((s, r) => s + parseFloat(r.amount), 0);

  const periods = [
    { key: 'all', label: t('allTime') },
    { key: 'daily', label: t('daily') },
    { key: 'weekly', label: t('weekly') },
    { key: 'monthly', label: t('monthly') },
  ];

  const reportTypes = [
    { key: 'summary', label: t('financialSummary') },
    { key: 'sales', label: t('salesReport') },
    { key: 'expenses', label: t('expensesReport') },
    { key: 'inventory', label: t('inventoryReport') },
    { key: 'debts', label: t('debts') },
  ];

  const thStyle = { backgroundColor: '#e8eef6', color: '#4A6FA5', padding: '10px 14px', textAlign: 'left', fontSize: '12px', fontWeight: 'bold', border: '1px solid #e2e6eb' };
  const tdStyle = { padding: '10px 14px', fontSize: '13px', color: '#2C2C2C', border: '1px solid #e2e6eb' };

  return (
    <div className="p-6" style={S.page}>
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-6 no-print">
          <div>
            <h2 className="text-2xl font-bold" style={S.label}>{t('reportsTitle')}</h2>
            <p className="text-sm mt-1" style={S.muted}>{t('reportsSub')}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => {
              const content = document.getElementById('report-content').innerText;
              const blob = new Blob([content], { type: 'text/plain' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `Quencaole_${reportType}_${period}_${new Date().toISOString().split('T')[0]}.txt`;
              a.click();
            }}
              className="px-5 py-2.5 rounded-lg text-sm font-bold text-white shadow-sm transition-all"
              style={S.emeraldBtn}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#25a85c'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#2ECC71'}
            >{t('download')}</button>
            <button onClick={() => window.print()}
              className="px-5 py-2.5 rounded-lg text-sm font-bold text-white shadow-sm transition-all"
              style={S.slateBtn}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a5a8c'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#4A6FA5'}
            >{t('print')}</button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-5 mb-6 no-print space-y-4" style={{ border: '1px solid #e2e6eb' }}>
          <div>
            <p className="text-xs font-bold uppercase mb-2" style={S.muted}>{t('period')}</p>
            <div className="flex flex-wrap gap-2">
              {periods.map(p => (
                <button key={p.key} onClick={() => handlePeriod(p.key)}
                  className="px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                  style={{ backgroundColor: period === p.key ? '#4A6FA5' : '#F2F4F7', color: period === p.key ? '#fff' : '#2C2C2C', border: `1px solid ${period === p.key ? '#4A6FA5' : '#e2e6eb'}` }}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1.5 uppercase" style={S.muted}>{t('reportType')}</label>
              <select style={S.input} value={reportType} onChange={e => setReportType(e.target.value)}
                onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'}
                onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'}>
                {reportTypes.map(r => <option key={r.key} value={r.key}>{r.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5 uppercase" style={S.muted}>{t('from')}</label>
              <input type="date" style={S.input} value={dateFrom}
                onChange={e => { setDateFrom(e.target.value); setPeriod('all'); }}
                onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'}
                onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1.5 uppercase" style={S.muted}>{t('to')}</label>
              <input type="date" style={S.input} value={dateTo}
                onChange={e => { setDateTo(e.target.value); setPeriod('all'); }}
                onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'}
                onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
            </div>
            <div className="flex items-end">
              <button onClick={() => { setDateFrom(''); setDateTo(''); setPeriod('all'); }}
                className="w-full py-2.5 rounded-lg text-sm font-medium"
                style={{ border: '1px solid #e2e6eb', color: '#6b7280', backgroundColor: '#fff' }}>
                {t('clear')}
              </button>
            </div>
          </div>
        </div>

        {/* Report Content */}
        <div id="report-content" className="bg-white rounded-xl p-8 shadow-sm" style={{ border: '1px solid #e2e6eb' }}>
          {/* Report Header */}
          <div className="text-center pb-6 mb-6" style={{ borderBottom: '2px solid #e2e6eb' }}>
            <h1 className="text-3xl font-bold" style={{ color: '#4A6FA5' }}>HIRWA HARDWARE</h1>
            <p className="mt-1" style={S.muted}>Quencaole Business System — Boneza, Shusho</p>
            <p className="text-sm mt-2 font-semibold" style={{ color: '#2C2C2C' }}>
              {reportTypes.find(r => r.key === reportType)?.label}
              {period !== 'all' && ` — ${periods.find(p => p.key === period)?.label}`}
            </p>
            <p className="text-xs mt-1" style={S.muted}>{t('generated')}: {formatDateTime(new Date())}</p>
            {(dateFrom || dateTo) && <p className="text-xs" style={S.muted}>{t('from')}: {dateFrom || '...'} {t('to')}: {dateTo || '...'}</p>}
          </div>

          {/* Financial Summary */}
          {reportType === 'summary' && summary && (
            <div className="max-w-xl mx-auto">
              <h3 className="text-lg font-bold mb-4" style={{ color: '#2C2C2C' }}>{t('financialSummary')}</h3>
              {[
                { label: t('totalRevenue'), value: totalRev, color: '#4A6FA5' },
                { label: t('totalExpenses'), value: totalExp, color: '#F0A500' },
                { label: t('costOfGoods'), value: summary.cogs, color: '#8b5cf6' },
                { label: t('estTax'), value: summary.estimated_tax, color: '#6b7280' },
              ].map(({ label, value, color }) => (
                <div key={label} className="flex justify-between items-center py-3" style={{ borderBottom: '1px solid #e2e6eb' }}>
                  <span className="font-semibold" style={S.label}>{label}</span>
                  <span className="font-bold text-lg" style={{ color }}>{Number(value).toLocaleString()} RWF</span>
                </div>
              ))}
              <div className="flex justify-between items-center pt-4 mt-2" style={{ borderTop: '2px solid #2C2C2C' }}>
                <span className="font-bold text-lg" style={S.label}>{t('netProfit')}</span>
                <span className="font-bold text-xl" style={{ color: (totalRev - totalExp - summary.cogs - summary.estimated_tax) >= 0 ? '#2ECC71' : '#ef4444' }}>
                  {(totalRev - totalExp - summary.cogs - summary.estimated_tax).toLocaleString()} RWF
                </span>
              </div>
            </div>
          )}

          {/* Sales Report */}
          {reportType === 'sales' && (
            <div>
              <div className="flex justify-between mb-4">
                <p className="text-sm font-semibold" style={S.muted}>{filteredSales.length} {t('salesReport')}</p>
                <p className="text-sm font-bold" style={{ color: '#4A6FA5' }}>{t('total')}: {totalRev.toLocaleString()} RWF</p>
              </div>
              <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={thStyle}>{t('date')}</th>
                    <th style={thStyle}>{t('customer')}</th>
                    <th style={{ ...thStyle, textAlign: 'right' }}>{t('total')}</th>
                    <th style={{ ...thStyle, textAlign: 'right' }}>{t('paid')}</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>{t('status')}</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>{t('paymentMethod')}</th>
                    <th style={{ ...thStyle, textAlign: 'right' }}>{t('balance')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSales.map((s, i) => {
                    const bal = s.total_amount - (s.amount_paid || 0);
                    return (
                      <tr key={s.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f9fafb' }}>
                        <td style={tdStyle}>{formatDate(new Date(s.sale_date), { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                        <td style={tdStyle}>{s.customer_name || t('walkIn')}</td>
                        <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 'bold' }}>{Number(s.total_amount).toLocaleString()}</td>
                        <td style={{ ...tdStyle, textAlign: 'right' }}>{Number(s.amount_paid || 0).toLocaleString()}</td>
                        <td style={{ ...tdStyle, textAlign: 'center' }}>
                          <span className="px-2 py-0.5 rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: s.payment_status === 'Paid' ? '#2ECC71' : s.payment_status === 'Partial' ? '#F0A500' : '#ef4444' }}>
                            {s.payment_status}
                          </span>
                        </td>
                        <td style={{ ...tdStyle, textAlign: 'center' }}>{s.payment_method || 'Cash'}</td>
                        <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 'bold', color: bal > 0 ? '#ef4444' : '#2ECC71' }}>{bal.toLocaleString()}</td>
                      </tr>
                    );
                  })}
                  <tr style={{ backgroundColor: '#e8eef6' }}>
                    <td colSpan={2} style={{ ...tdStyle, fontWeight: 'bold' }}>{t('total')}</td>
                    <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 'bold', color: '#4A6FA5' }}>{totalRev.toLocaleString()} RWF</td>
                    <td style={tdStyle}></td>
                    <td style={tdStyle}></td>
                    <td style={tdStyle}></td>
                    <td style={tdStyle}></td>
                  </tr>
                </tbody>
              </table>
              {filteredSales.length === 0 && <p className="text-center py-8" style={S.muted}>{t('noData')}</p>}
            </div>
          )}

          {/* Expenses Report */}
          {reportType === 'expenses' && (
            <div>
              <div className="flex justify-between mb-4">
                <p className="text-sm font-semibold" style={S.muted}>{filteredExpenses.length} {t('expensesReport')}</p>
                <p className="text-sm font-bold" style={{ color: '#F0A500' }}>{t('total')}: {totalExp.toLocaleString()} RWF</p>
              </div>
              <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={thStyle}>{t('expDate')}</th>
                    <th style={thStyle}>{t('description')}</th>
                    <th style={{ ...thStyle, textAlign: 'right' }}>{t('amount')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.map((e, i) => (
                    <tr key={e.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f9fafb' }}>
                      <td style={tdStyle}>{e.expense_date?.split('T')[0]}</td>
                      <td style={tdStyle}>{e.description}</td>
                      <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 'bold' }}>{Number(e.amount).toLocaleString()}</td>
                    </tr>
                  ))}
                  <tr style={{ backgroundColor: '#fff8e6' }}>
                    <td colSpan={2} style={{ ...tdStyle, fontWeight: 'bold' }}>{t('total')}</td>
                    <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 'bold', color: '#F0A500' }}>{totalExp.toLocaleString()} RWF</td>
                  </tr>
                </tbody>
              </table>
              {filteredExpenses.length === 0 && <p className="text-center py-8" style={S.muted}>{t('noData')}</p>}
            </div>
          )}

          {/* Inventory Report */}
          {reportType === 'inventory' && (
            <div>
              <div className="flex justify-between mb-4">
                <p className="text-sm font-semibold" style={S.muted}>{products.length} {t('inventoryReport')}</p>
                <p className="text-sm font-bold" style={{ color: '#2ECC71' }}>
                  {t('totalInventoryValue')}: {products.reduce((s, p) => s + parseFloat(p.stock) * parseFloat(p.buying_price), 0).toLocaleString()} RWF
                </p>
              </div>
              <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={thStyle}>{t('productName')}</th>
                    <th style={thStyle}>{t('category')}</th>
                    <th style={{ ...thStyle, textAlign: 'right' }}>{t('stockLabel')}</th>
                    <th style={{ ...thStyle, textAlign: 'right' }}>{t('buy')}</th>
                    <th style={{ ...thStyle, textAlign: 'right' }}>{t('sell')}</th>
                    <th style={{ ...thStyle, textAlign: 'right' }}>{t('sold')}</th>
                    <th style={{ ...thStyle, textAlign: 'right' }}>{t('profit')} (RWF)</th>
                    <th style={{ ...thStyle, textAlign: 'right' }}>{t('value')} (RWF)</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>{t('status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p, i) => {
                    const profitPerUnit = p.selling_price && p.buying_price ? parseFloat(p.selling_price) - parseFloat(p.buying_price) : 0;
                    const totalSold = Number(p.total_sold) || 0;
                    const totalProfit = profitPerUnit * totalSold;
                    return (
                      <tr key={p.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f9fafb' }}>
                        <td style={{ ...tdStyle, fontWeight: '600' }}>{p.name}</td>
                        <td style={{ ...tdStyle, color: '#6b7280' }}>{p.category_name || '—'}</td>
                        <td style={{ ...tdStyle, textAlign: 'right' }}>{p.stock == 0 ? t('yashize') : `${p.stock} ${p.unit}`}</td>
                        <td style={{ ...tdStyle, textAlign: 'right' }}>{p.buying_price ? Number(p.buying_price).toLocaleString() : '—'}</td>
                        <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 'bold', color: '#4A6FA5' }}>{p.selling_price ? Number(p.selling_price).toLocaleString() : '—'}</td>
                        <td style={{ ...tdStyle, textAlign: 'right' }}>{totalSold} {p.unit}</td>
                        <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 'bold', color: totalProfit > 0 ? '#25a85c' : '#9ca3af' }}>{totalProfit > 0 ? totalProfit.toLocaleString() : '—'}</td>
                        <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 'bold' }}>
                          {(parseFloat(p.stock) * parseFloat(p.buying_price)).toLocaleString()}
                        </td>
                        <td style={{ ...tdStyle, textAlign: 'center' }}>
                          <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                            style={{ backgroundColor: p.stock <= p.low_stock_threshold ? '#fff8e6' : '#e8faf1', color: p.stock <= p.low_stock_threshold ? '#cc8c00' : '#25a85c' }}>
                            {p.stock <= p.low_stock_threshold ? t('lowStock') : t('ok')}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  <tr style={{ backgroundColor: '#e8eef6' }}>
                    <td colSpan={7} style={{ ...tdStyle, fontWeight: 'bold' }}>{t('totalInventoryValue')}</td>
                    <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 'bold', color: '#2ECC71' }}>
                      {products.reduce((s, p) => s + parseFloat(p.stock) * parseFloat(p.buying_price), 0).toLocaleString()} RWF
                    </td>
                    <td style={tdStyle}></td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Debts Report */}
          {reportType === 'debts' && (
            <div>
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="p-4 rounded-lg" style={{ backgroundColor: '#fff8e6', border: '1px solid #F0A500' }}>
                  <p className="text-xs font-bold uppercase" style={{ color: '#6b7280' }}>{t('totalDebt')}</p>
                  <p className="text-2xl font-bold" style={{ color: '#ef4444' }}>{debts.reduce((s, d) => s + parseFloat(d.remaining_amount), 0).toLocaleString()} RWF</p>
                </div>
                <div className="p-4 rounded-lg" style={{ backgroundColor: '#e8faf1', border: '1px solid #2ECC71' }}>
                  <p className="text-xs font-bold uppercase" style={{ color: '#6b7280' }}>{t('unpaidCustomers')}</p>
                  <p className="text-2xl font-bold" style={{ color: '#F0A500' }}>{debts.filter(d => d.status === 'Unpaid').length}</p>
                </div>
                <div className="p-4 rounded-lg" style={{ backgroundColor: '#e8eef6', border: '1px solid #4A6FA5' }}>
                  <p className="text-xs font-bold uppercase" style={{ color: '#6b7280' }}>Total Debtors</p>
                  <p className="text-2xl font-bold" style={{ color: '#4A6FA5' }}>{debts.length}</p>
                </div>
              </div>
              <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={thStyle}>{t('customer')}</th>
                    <th style={thStyle}>{t('phone')}</th>
                    <th style={{ ...thStyle, textAlign: 'right' }}>{t('totalSale')}</th>
                    <th style={{ ...thStyle, textAlign: 'right' }}>{t('remaining')}</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>{t('dueDate')}</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>{t('status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {debts.map((d, i) => (
                    <tr key={d.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f9fafb' }}>
                      <td style={{ ...tdStyle, fontWeight: '600' }}>{d.customer_name}</td>
                      <td style={{ ...tdStyle }}>{d.customer_phone}</td>
                      <td style={{ ...tdStyle, textAlign: 'right' }}>{Number(d.total_amount).toLocaleString()}</td>
                      <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 'bold', color: '#ef4444' }}>{Number(d.remaining_amount).toLocaleString()}</td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>{d.due_date ? formatDateTime(new Date(d.due_date)) : '—'}</td>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: d.status === 'Paid' ? '#2ECC71' : '#F0A500' }}>
                          {d.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  <tr style={{ backgroundColor: '#fff8e6' }}>
                    <td colSpan={3} style={{ ...tdStyle, fontWeight: 'bold' }}>{t('total')}</td>
                    <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 'bold', color: '#ef4444' }}>
                      {debts.reduce((s, d) => s + parseFloat(d.remaining_amount), 0).toLocaleString()} RWF
                    </td>
                    <td style={tdStyle}></td>
                    <td style={tdStyle}></td>
                  </tr>
                </tbody>
              </table>
              {debts.length === 0 && <p className="text-center py-8" style={S.muted}>{t('noDebts')}</p>}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @page { size: auto; margin: 0mm; }
        @media print {
          .no-print { display: none !important; }
          aside { display: none !important; }
          nav { display: none !important; }
          body { background: white; }
          #report-content { margin: 0; padding: 10px; }
        }
      `}</style>
    </div>
  );
}
