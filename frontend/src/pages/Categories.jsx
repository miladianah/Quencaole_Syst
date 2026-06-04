import { useEffect, useState } from 'react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../api';
import Modal from '../components/Modal';
import { useLang } from '../context/LangContext';

export default function Categories() {
  const { t } = useLang();
  const [categories, setCategories] = useState([]);
  const [modal, setModal] = useState(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = () => getCategories().then(r => setCategories(r.data));
  useEffect(() => { load(); }, []);

  const openAdd = () => { setName(''); setError(''); setSuccess(''); setModal('add'); };
  const openEdit = (cat) => { setName(cat.name); setError(''); setSuccess(''); setModal(cat); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modal === 'add') await createCategory({ name });
      else await updateCategory(modal.id, { name });
      setSuccess(modal === 'add' ? t('categoryCreated') : t('categoryUpdated'));
      setTimeout(() => { setModal(null); setSuccess(''); load(); }, 1200);
    } catch (err) { setError(err.response?.data?.error || 'Error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm(t('deleteConfirm'))) return;
    await deleteCategory(id);
    load();
  };

  return (
    <div className="p-8" style={{ backgroundColor: '#F2F4F7', minHeight: '100vh' }}>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold" style={{ color: '#2C2C2C' }}>{t('categoriesTitle')}</h2>
            <p className="text-sm mt-1" style={{ color: '#6b7280' }}>{t('categoriesSub')}</p>
          </div>
          <button onClick={openAdd}
            className="px-5 py-2.5 rounded-lg text-sm font-bold text-white shadow-sm transition-all"
            style={{ backgroundColor: '#4A6FA5' }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#3a5a8c'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = '#4A6FA5'}>
            {t('addCategory')}
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden" style={{ border: '1px solid #e2e6eb' }}>
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#e8eef6' }}>
                <th className="px-5 py-3 text-left text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('categoryName')}</th>
                <th className="px-5 py-3 text-right text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('edit')}</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat, i) => (
                <tr key={cat.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f9fafb', borderBottom: '1px solid #e2e6eb' }}>
                  <td className="px-5 py-4 font-semibold" style={{ color: '#2C2C2C' }}>{cat.name}</td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => openEdit(cat)}
                      className="px-4 py-1.5 rounded-lg text-xs font-bold text-white transition-all mr-2"
                      style={{ backgroundColor: '#2ECC71' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#25a85c'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = '#2ECC71'}>
                      {t('edit')}
                    </button>
                    <button onClick={() => handleDelete(cat.id)}
                      className="px-4 py-1.5 rounded-lg text-xs font-bold text-white transition-all"
                      style={{ backgroundColor: '#F0A500' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#cc8c00'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = '#F0A500'}>
                      {t('delete')}
                    </button>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={2} className="text-center py-20" style={{ color: '#9ca3af' }}>
                    <p className="text-xl font-semibold">{t('noCategories')}</p>
                    <p className="text-sm mt-2">{t('noCategoriesSub')}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {modal && (
          <Modal title={modal === 'add' ? t('addNewCategory') : t('editCategory')} onClose={() => setModal(null)}>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <div className="p-3 rounded-lg text-sm" style={{ backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5' }}>{error}</div>}
              {success && <div className="p-3 rounded-lg text-sm font-semibold" style={{ backgroundColor: '#e8faf1', color: '#25a85c', border: '1px solid #2ECC71' }}>{success}</div>}
              <div>
                <label className="block text-sm font-bold mb-2" style={{ color: '#2C2C2C' }}>{t('categoryName')} *</label>
                <input
                  className="w-full rounded-lg px-4 py-3 text-sm outline-none"
                  style={{ border: '2px solid #e2e6eb', color: '#2C2C2C' }}
                  onFocus={e => e.currentTarget.style.borderColor = '#4A6FA5'}
                  onBlur={e => e.currentTarget.style.borderColor = '#e2e6eb'}
                  placeholder={t('categoryPlaceholder')}
                  value={name} onChange={e => setName(e.target.value)}
                  required autoFocus />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModal(null)}
                  className="px-5 py-2.5 rounded-lg text-sm font-semibold"
                  style={{ border: '2px solid #e2e6eb', color: '#4a4a4a' }}>
                  {t('cancel')}
                </button>
                <button type="submit"
                  className="px-5 py-2.5 rounded-lg text-sm font-bold text-white shadow-sm"
                  style={{ backgroundColor: '#4A6FA5' }}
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
