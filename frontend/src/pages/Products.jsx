import { useEffect, useState } from 'react';
import { getProducts, getCategories, createProduct, updateProduct, deleteProduct } from '../api';
import Modal from '../components/Modal';
import { useLang } from '../context/LangContext';

const UNITS = ['piece', 'kg', 'g', 'litre', 'ml', 'metre', 'box', 'dozen', 'bag', 'roll', 'gallon', 'bucket'];
const empty = { category_id: '', name: '', variant_color: '', variant_size: '', unit: 'piece', stock: '', buying_price: '', selling_price: '', low_stock_threshold: 5 };

const S = {
  page: { backgroundColor: '#F2F4F7', minHeight: '100vh' },
  slateBtn: { backgroundColor: '#4A6FA5', color: '#fff' },
  label: { color: '#2C2C2C' },
  muted: { color: '#6b7280' },
  input: { border: '2px solid #e2e6eb', color: '#2C2C2C', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', width: '100%', outline: 'none' },
};

export default function Products() {
  const { t } = useLang();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  const load = () => Promise.all([
    getProducts().then(r => setProducts(r.data)),
    getCategories().then(r => setCategories(r.data)),
  ]);
  useEffect(() => { load(); }, []);

  const openAdd = (catId = null) => { setForm({ ...empty, category_id: catId || '' }); setError(''); setSuccess(''); setModal('add'); };
  const openEdit = (p) => { setForm({ id: p.id, name: p.name, category_id: p.category_id || '', variant_color: p.variant_color || '', variant_size: p.variant_size || '', unit: p.unit || 'piece', stock: p.stock || 0, buying_price: p.buying_price || '', selling_price: p.selling_price || '', low_stock_threshold: p.low_stock_threshold || 5 }); setError(''); setSuccess(''); setModal('edit'); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal === 'add') await createProduct(form);
      else await updateProduct(form.id, form);
      setSuccess(modal === 'add' ? t('productCreated') : t('productUpdated'));
      setTimeout(() => { setModal(null); setSuccess(''); load(); }, 1200);
    } catch (err) { setError(err.response?.data?.error || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm(t('deleteConfirm'))) return;
    try { await deleteProduct(id); load(); } catch (err) { alert(err.response?.data?.error || t('cannotDelete')); }
  };

  const filtered = products.filter(p => {
    const s = p.name.toLowerCase().includes(search.toLowerCase()) || (p.category_name || '').toLowerCase().includes(search.toLowerCase());
    const c = selectedCategory === null || (selectedCategory === 'uncat' ? !p.category_id : p.category_id === selectedCategory);
    return s && c;
  });

  const catStats = (id) => {
    const list = id === 'uncat' ? products.filter(p => !p.category_id) : products.filter(p => p.category_id === id);
    return { count: list.length, low: list.filter(p => p.stock <= p.low_stock_threshold).length };
  };

  const inp = (key, label, type = 'text', extra = {}) => (
    <div>
      <label className="block text-xs font-bold mb-1.5" style={S.label}>{t(label)} {extra.required ? '*' : ''}</label>
      <input type={type} style={S.input} value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'}
        onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'}
        {...extra} />
    </div>
  );

  return (
    <div className="p-6" style={S.page}>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold" style={S.label}>{t('productsTitle')}</h2>
            <p className="text-sm mt-1" style={S.muted}>{products.length} {t('allProducts').toLowerCase()}</p>
          </div>
          <button className="px-5 py-2.5 rounded-lg text-sm font-bold shadow-sm transition-all" style={S.slateBtn}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a5a8c'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#4A6FA5'}
            onClick={() => openAdd(selectedCategory)}>
            {t('addProduct')}
          </button>
        </div>

        <input className="mb-5 px-4 py-2.5 rounded-lg text-sm"
          style={{ ...S.input, width: '320px' }}
          placeholder={t('searchProducts')} value={search}
          onChange={e => setSearch(e.target.value)}
          onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'}
          onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />

        <div className="bg-white rounded-xl p-4 mb-5 shadow-sm flex flex-wrap gap-2" style={{ border: '1px solid #e2e6eb' }}>
          {[{ id: null, label: `${t('allProducts')} (${products.length})` },
            ...categories.map(c => ({ id: c.id, label: `${c.name} (${catStats(c.id).count})`, low: catStats(c.id).low }))
          ].map((c) => (
            <button key={c.id ?? 'all'} onClick={() => setSelectedCategory(c.id)}
              className="relative px-4 py-2 rounded-lg text-xs font-bold transition-all"
              style={{ backgroundColor: selectedCategory === c.id ? '#4A6FA5' : '#F2F4F7', color: selectedCategory === c.id ? '#fff' : '#2C2C2C' }}>
              {c.label}
              {c.low > 0 && <span className="absolute -top-1.5 -right-1.5 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center" style={{ backgroundColor: '#F0A500', fontSize: '10px' }}>{c.low}</span>}
            </button>
          ))}
          {products.filter(p => !p.category_id).length > 0 && (
            <button onClick={() => setSelectedCategory('uncat')}
              className="px-4 py-2 rounded-lg text-xs font-bold transition-all"
              style={{ backgroundColor: selectedCategory === 'uncat' ? '#4A6FA5' : '#F2F4F7', color: selectedCategory === 'uncat' ? '#fff' : '#2C2C2C' }}>
              {t('uncategorized')} ({catStats('uncat').count})
            </button>
          )}
        </div>

        {selectedCategory && selectedCategory !== 'uncat' && (
          <div className="rounded-xl p-5 mb-5 flex justify-between items-center text-white shadow-sm" style={{ backgroundColor: '#4A6FA5' }}>
            <div>
              <p className="font-bold text-lg">{categories.find(c => c.id === selectedCategory)?.name}</p>
              <p className="text-sm opacity-80">{catStats(selectedCategory).count} {t('products_in_cat')}</p>
            </div>
            <button onClick={() => openAdd(selectedCategory)} className="px-4 py-2 rounded-lg text-sm font-bold" style={{ backgroundColor: '#fff', color: '#4A6FA5' }}>
              {t('addProductHere')}
            </button>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ border: '1px solid #e2e6eb' }}>
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#e8eef6' }}>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('productName')}</th>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('category')}</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('stockLabel')}</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('buy')} (RWF)</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('sell')} (RWF)</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('sold')}</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('profit')} (RWF)</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => {
                const profitPerUnit = p.selling_price && p.buying_price ? parseFloat(p.selling_price) - parseFloat(p.buying_price) : 0;
                const totalSold = Number(p.total_sold) || 0;
                const totalProfit = profitPerUnit * totalSold;
                const lowStock = p.stock <= p.low_stock_threshold;
                return (
                  <tr key={p.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f9fafb', borderBottom: '1px solid #e2e6eb' }}>
                    <td className="px-5 py-4">
                      <span className="font-semibold" style={{ color: '#2C2C2C' }}>{p.name}</span>
                      {(p.variant_color || p.variant_size) && <span className="text-xs ml-2" style={{ color: '#9ca3af' }}>{[p.variant_color, p.variant_size].filter(Boolean).join(' / ')}</span>}
                      {lowStock && <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: '#fff8e6', color: '#cc8c00' }}>{t('low')}</span>}
                    </td>
                    <td className="px-5 py-4" style={{ color: '#6b7280' }}>{p.category_name || '—'}</td>
                    <td className="px-5 py-4 text-right font-bold" style={{ color: p.stock == 0 ? '#9ca3af' : lowStock ? '#ef4444' : '#2ECC71' }}>{p.stock == 0 ? t('yashize') : `${p.stock} ${p.unit}`}</td>
                    <td className="px-5 py-4 text-right" style={{ color: '#6b7280' }}>{p.buying_price ? Number(p.buying_price).toLocaleString() : '—'}</td>
                    <td className="px-5 py-4 text-right font-bold" style={{ color: '#4A6FA5' }}>{p.selling_price ? Number(p.selling_price).toLocaleString() : '—'}</td>
                    <td className="px-5 py-4 text-right font-semibold" style={{ color: '#6b7280' }}>{totalSold} {p.unit}</td>
                    <td className="px-5 py-4 text-right font-bold" style={{ color: totalProfit > 0 ? '#25a85c' : '#9ca3af' }}>{totalProfit > 0 ? totalProfit.toLocaleString() : '—'}</td>
                    <td className="px-5 py-4 text-right">
                      <button onClick={() => openEdit(p)} className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all mr-1" style={{ backgroundColor: '#4A6FA5' }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a5a8c'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = '#4A6FA5'}>{t('edit')}</button>
                      <button onClick={() => handleDelete(p.id)} className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all" style={{ backgroundColor: '#F0A500' }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#cc8c00'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F0A500'}>{t('delete')}</button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-20" style={S.muted}>
                    <p className="text-xl font-semibold">{t('noProducts')}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {(modal === 'add' || modal === 'edit') && (
          <Modal title={modal === 'add' ? t('addProduct') : t('editProduct')} onClose={() => setModal(null)}>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5' }}>{error}</div>}
              {success && <div className="p-3 rounded-lg text-sm font-semibold" style={{ backgroundColor: '#e8faf1', color: '#25a85c', border: '1px solid #2ECC71' }}>{success}</div>}
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('productName')} *</label>
                  <input style={S.input} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} required autoFocus />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('category')}</label>
                  <select style={S.input} value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}>
                    <option value="">{t('none')}</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('unit')} *</label>
                  <select style={S.input} value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}>
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('colorVariant')}</label>
                  <input style={S.input} value={form.variant_color} onChange={e => setForm(f => ({ ...f, variant_color: e.target.value }))}
                    onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('sizeVariant')}</label>
                  <input style={S.input} value={form.variant_size} onChange={e => setForm(f => ({ ...f, variant_size: e.target.value }))}
                    onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('stockLabel')} *</label>
                  <input type="number" step="0.001" min="0" style={S.input} value={form.stock}
                    onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
                    onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} required />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('lowStockAlert')}</label>
                  <input type="number" step="0.001" min="0" style={S.input} value={form.low_stock_threshold}
                    onChange={e => setForm(f => ({ ...f, low_stock_threshold: e.target.value }))}
                    onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('buyingPrice')} *</label>
                  <input type="number" step="0.01" min="0" style={S.input} value={form.buying_price}
                    onChange={e => setForm(f => ({ ...f, buying_price: e.target.value }))}
                    onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} required />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1.5" style={S.label}>{t('sellingPrice')} *</label>
                  <input type="number" step="0.01" min="0" style={S.input} value={form.selling_price}
                    onChange={e => setForm(f => ({ ...f, selling_price: e.target.value }))}
                    onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'} onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'} required />
                </div>
              </div>
              {form.buying_price && form.selling_price && (
                <div className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#e8faf1', border: '1px solid #2ECC71' }}>
                  <span style={S.label}>{t('profitPerUnit')}: </span>
                  <span className="font-bold" style={{ color: '#25a85c' }}>{(parseFloat(form.selling_price) - parseFloat(form.buying_price)).toLocaleString()} RWF</span>
                </div>
              )}
              <div className="flex justify-end gap-3 pt-3" style={{ borderTop: '1px solid #e2e6eb' }}>
                <button type="button" onClick={() => setModal(null)} className="px-5 py-2.5 rounded-lg text-sm font-semibold" style={{ border: '2px solid #e2e6eb', color: '#4a4a4a' }}>{t('cancel')}</button>
                <button type="submit" className="px-5 py-2.5 rounded-lg text-sm font-bold text-white shadow-sm" style={{ backgroundColor: '#4A6FA5' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a5a8c'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#4A6FA5'}>
                  {modal === 'add' ? t('create') : t('update')}
                </button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </div>
  );
}
