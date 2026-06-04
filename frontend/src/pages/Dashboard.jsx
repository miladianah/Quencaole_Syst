import { useEffect, useState } from 'react';
import { getDashboardSummary, getSales, getDebts, getMonthlySales, getMonthlyExpenses, getLowStock } from '../api';
import StatCard from '../components/StatCard';
import { useLang } from '../context/LangContext';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, Filler);

const fmt = (n) => `${Number(n).toLocaleString()} RWF`;
const S = { muted: { color: '#6b7280' }, label: { color: '#2C2C2C' } };

export default function Dashboard() {
  const { t, formatDate } = useLang();
  const [summary, setSummary] = useState(null);
  const [monthlySales, setMonthlySales] = useState([]);
  const [monthlyExp, setMonthlyExp] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [sales, setSales] = useState([]);
  const [debts, setDebts] = useState([]);

  useEffect(() => {
    getDashboardSummary().then(r => setSummary(r.data));
    getSales().then(r => setSales(r.data));
    getDebts().then(r => setDebts(r.data));
    getMonthlySales().then(r => setMonthlySales(r.data));
    getMonthlyExpenses().then(r => setMonthlyExp(r.data));
    getLowStock().then(r => setLowStock(r.data));
  }, []);

  const allMonths = [...new Set([...monthlySales.map(r => r.month), ...monthlyExp.map(r => r.month)])].sort();

  const barData = {
    labels: allMonths,
    datasets: [
      { label: t('totalRevenue'), data: allMonths.map(m => monthlySales.find(r => r.month === m)?.revenue || 0), backgroundColor: '#4A6FA5' },
      { label: t('totalExpenses'), data: allMonths.map(m => monthlyExp.find(r => r.month === m)?.expenses || 0), backgroundColor: '#F0A500' },
    ],
  };

  const lineData = {
    labels: allMonths,
    datasets: [{
      label: t('netProfit'),
      data: allMonths.map(m => {
        const rev = parseFloat(monthlySales.find(r => r.month === m)?.revenue || 0);
        const exp = parseFloat(monthlyExp.find(r => r.month === m)?.expenses || 0);
        return (rev - exp).toFixed(2);
      }),
      borderColor: '#2ECC71', backgroundColor: '#e8faf1', fill: true, tension: 0.3,
    }],
  };

  return (
    <div className="p-6 space-y-6" style={{ backgroundColor: '#F2F4F7', minHeight: '100vh' }}>
      <div>
        <h2 className="text-2xl font-bold" style={{ color: '#2C2C2C' }}>{t('dashboardTitle')}</h2>
        <p className="text-sm mt-1" style={{ color: '#6b7280' }}>{t('dashboardSub')}</p>
      </div>

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <StatCard label={t('totalRevenue')} value={fmt(summary.total_revenue)} color="blue" />
          <StatCard label={t('totalExpenses')} value={fmt(summary.total_expenses)} color="red" />
          <StatCard label={t('costOfGoods')} value={fmt(summary.cogs)} color="amber" />
          <StatCard label={t('estTax')} value={fmt(summary.estimated_tax)} sub={t('rraSub')} color="purple" />
          <StatCard label={t('netProfit')} value={fmt(summary.net_profit)} color={summary.net_profit >= 0 ? 'green' : 'red'} />
          <StatCard label={t('totalDebt')} value={fmt(debts.reduce((s, d) => s + parseFloat(d.remaining_amount), 0))} sub={`${debts.filter(d => d.status === 'Unpaid').length} ${t('unpaidCustomers').toLowerCase()}`} color="amber" />
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-5 shadow-sm" style={{ border: '1px solid #e2e6eb' }}>
          <p className="text-sm font-bold mb-4" style={{ color: '#2C2C2C' }}>{t('monthlyRevenueVsExp')}</p>
          <Bar data={barData} options={{ responsive: true, plugins: { legend: { position: 'top' } } }} />
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm" style={{ border: '1px solid #e2e6eb' }}>
          <p className="text-sm font-bold mb-4" style={{ color: '#2C2C2C' }}>{t('monthlyNetBalance')}</p>
          <Line data={lineData} options={{ responsive: true, plugins: { legend: { position: 'top' } } }} />
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="rounded-xl p-5 shadow-sm" style={{ backgroundColor: '#fff8e6', border: '2px solid #F0A500' }}>
          <p className="text-sm font-bold mb-3" style={{ color: '#cc8c00' }}>{t('lowStockAlerts')} ({lowStock.length})</p>
          <div className="grid md:grid-cols-2 gap-3">
            {lowStock.map(p => (
              <div key={p.id} className="bg-white rounded-lg px-4 py-3 shadow-sm" style={{ border: '1px solid #F0A500' }}>
                <p className="text-sm font-bold" style={{ color: '#2C2C2C' }}>
                  {p.name}{p.variant_color && ` · ${p.variant_color}`}{p.variant_size && ` / ${p.variant_size}`}
                </p>
                <p className="text-xs mt-1" style={{ color: '#cc8c00' }}>
                  {t('stock')}: <strong>{p.stock} {p.unit}</strong> ({t('min')}: {p.low_stock_threshold})
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Sales */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ border: '1px solid #e2e6eb' }}>
          <div className="px-5 py-4 flex justify-between items-center" style={{ borderBottom: '1px solid #e2e6eb', backgroundColor: '#e8eef6' }}>
            <p className="text-sm font-bold" style={{ color: '#4A6FA5' }}>{t('sales')} ({t('recent').toLowerCase()})</p>
            <p className="text-xs font-bold" style={{ color: '#4A6FA5' }}>{t('total')}: {sales.slice(0, 5).reduce((s, r) => s + parseFloat(r.total_amount), 0).toLocaleString()} RWF</p>
          </div>
          {sales.slice(0, 5).map((s, i) => (
            <div key={s.id} className="flex justify-between items-center px-5 py-3" style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f9fafb', borderBottom: '1px solid #e2e6eb' }}>
              <div>
                <p className="text-sm font-semibold" style={S.label}>{s.customer_name || t('walkIn')}</p>
                <p className="text-xs" style={S.muted}>{formatDate(new Date(s.sale_date), { day: 'numeric', month: 'short' })}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold" style={{ color: '#25a85c' }}>{Number(s.total_amount).toLocaleString()} RWF</p>
                {s.payment_status !== 'Paid' && <p className="text-xs font-bold" style={{ color: '#ef4444' }}>{s.payment_status}</p>}
              </div>
            </div>
          ))}
          {sales.length === 0 && <p className="text-center py-8 text-sm" style={S.muted}>{t('noSales')}</p>}
        </div>

        {/* Pending Debts */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ border: '1px solid #e2e6eb' }}>
          <div className="px-5 py-4" style={{ borderBottom: '1px solid #e2e6eb', backgroundColor: '#fff8e6' }}>
            <p className="text-sm font-bold" style={{ color: '#cc8c00' }}>{t('debts')} ({t('remaining').toLowerCase()})</p>
          </div>
          {debts.filter(d => d.status === 'Unpaid').slice(0, 5).map((d, i) => (
            <div key={d.id} className="flex justify-between items-center px-5 py-3" style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f9fafb', borderBottom: '1px solid #e2e6eb' }}>
              <div>
                <p className="text-sm font-semibold" style={S.label}>{d.customer_name}</p>
                <p className="text-xs" style={S.muted}>{d.due_date ? `${t('dueDate')}: ${d.due_date}` : d.customer_phone}</p>
              </div>
              <p className="text-sm font-bold" style={{ color: '#ef4444' }}>{Number(d.remaining_amount).toLocaleString()} RWF</p>
            </div>
          ))}
          {debts.filter(d => d.status === 'Unpaid').length === 0 && <p className="text-center py-8 text-sm" style={S.muted}>{t('noDebts')}</p>}
        </div>
      </div>
    </div>
  );
}
