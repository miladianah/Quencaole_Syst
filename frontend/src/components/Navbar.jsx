import { useState, useEffect } from 'react';
import { useLang } from '../context/LangContext';

const langs = [
  { code: 'en', label: 'EN', full: 'English' },
  { code: 'fr', label: 'FR', full: 'Français' },
  { code: 'rw', label: 'RW', full: 'Kinyarwanda' },
];

export default function Navbar() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const { lang, setLang, t, formatDate } = useLang();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (d) =>
    d.toLocaleTimeString(lang === 'rw' ? 'en-US' : lang, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

  return (
    <nav className="no-print px-6 py-3 flex justify-between items-center border-b shadow-sm"
      style={{ backgroundColor: '#ffffff', borderColor: '#e2e6eb' }}>
      {/* Left */}
      <div>
        <h1 className="text-xl font-bold" style={{ color: '#2C2C2C' }}>{t('welcome')}</h1>
        <p className="text-xs" style={{ color: '#6b7280' }}>{t('system')}</p>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Language Switcher */}
        <div className="px-4 py-2 rounded-lg" style={{ backgroundColor: '#F2F4F7', border: '2px solid #4A6FA5' }}>
          <p className="text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('changeLanguage')}</p>
          <div className="flex gap-2 mt-1">
            {langs.map(l => (
              <button
                key={l.code}
                onClick={() => setLang(l.code)}
                className="text-sm font-bold transition-all px-2 py-0.5 rounded"
                style={{
                  backgroundColor: lang === l.code ? '#4A6FA5' : 'transparent',
                  color: lang === l.code ? '#ffffff' : '#4A6FA5',
                }}
              >
                {l.full}
              </button>
            ))}
          </div>
        </div>

        {/* Date */}
        <div className="px-4 py-2 rounded-lg" style={{ backgroundColor: '#e8eef6', border: '1px solid #4A6FA5' }}>
          <p className="text-xs font-bold uppercase" style={{ color: '#4A6FA5' }}>{t('date')}</p>
          <p className="text-sm font-bold" style={{ color: '#2C2C2C' }}>{formatDate(currentTime, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        {/* Time */}
        <div className="px-4 py-2 rounded-lg" style={{ backgroundColor: '#e8faf1', border: '1px solid #2ECC71' }}>
          <p className="text-xs font-bold uppercase" style={{ color: '#25a85c' }}>{t('time')}</p>
          <p className="text-lg font-bold font-mono" style={{ color: '#2C2C2C' }}>{formatTime(currentTime)}</p>
        </div>
      </div>
    </nav>
  );
}
