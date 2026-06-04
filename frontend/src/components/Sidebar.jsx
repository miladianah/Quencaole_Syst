import { NavLink } from 'react-router-dom';
import { useLang } from '../context/LangContext';

export default function Sidebar() {
  const { t } = useLang();

  const links = [
    { to: '/', key: 'dashboard' },
    { to: '/categories', key: 'categories' },
    { to: '/products', key: 'products' },
    { to: '/sales', key: 'sales' },
    { to: '/debts', key: 'debts' },
    { to: '/expenses', key: 'expenses' },
    { to: '/reports', key: 'reports' },
  ];

  return (
    <aside className="flex flex-col shadow-lg" style={{ width: '220px', minHeight: '100vh', backgroundColor: '#2C2C2C' }}>
      <div className="p-5 border-b" style={{ borderColor: '#4a4a4a', backgroundColor: '#1e1e1e' }}>
        <h1 className="text-xl font-bold text-white">Quencaole</h1>
        <p className="text-xs mt-1" style={{ color: '#9ca3af' }}>Hirwa Hardware</p>
        <p className="text-xs" style={{ color: '#6b7280' }}>Boneza, Shusho</p>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {links.map(({ to, key }) => (
          <NavLink key={to} to={to} end={to === '/'} className="block">
            {({ isActive }) => (
              <span
                className="block px-4 py-3 rounded-lg text-sm font-semibold transition-all cursor-pointer"
                style={{
                  backgroundColor: isActive ? '#4A6FA5' : 'transparent',
                  color: isActive ? '#ffffff' : '#9ca3af',
                }}
                onMouseEnter={e => { if (!isActive) { e.currentTarget.style.backgroundColor = '#3a3a3a'; e.currentTarget.style.color = '#ffffff'; } }}
                onMouseLeave={e => { if (!isActive) { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#9ca3af'; } }}
              >
                {t(key)}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t text-center" style={{ borderColor: '#4a4a4a' }}>
        <p className="text-xs" style={{ color: '#6b7280' }}>© 2026 Hirwa Quencaole </p>
      </div>
    </aside>
  );
}
