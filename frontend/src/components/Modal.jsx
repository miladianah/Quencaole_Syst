export default function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(44,44,44,0.5)' }}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 relative" style={{ border: '1px solid #e2e6eb' }}>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-lg font-bold transition-all"
          style={{ color: '#9ca3af' }}
          onMouseEnter={e => e.currentTarget.style.color = '#2C2C2C'}
          onMouseLeave={e => e.currentTarget.style.color = '#9ca3af'}
        >
          ✕
        </button>
        <h2 className="text-lg font-bold mb-5" style={{ color: '#2C2C2C' }}>{title}</h2>
        {children}
      </div>
    </div>
  );
}
