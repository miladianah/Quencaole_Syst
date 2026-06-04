const palette = {
  blue:   { bg: '#e8eef6', border: '#4A6FA5', text: '#4A6FA5' },
  green:  { bg: '#e8faf1', border: '#2ECC71', text: '#25a85c' },
  amber:  { bg: '#fff8e6', border: '#F0A500', text: '#cc8c00' },
  red:    { bg: '#fef2f2', border: '#ef4444', text: '#dc2626' },
  purple: { bg: '#f5f3ff', border: '#8b5cf6', text: '#7c3aed' },
};

export default function StatCard({ label, value, sub, color = 'blue' }) {
  const c = palette[color] || palette.blue;
  return (
    <div className="rounded-xl p-4 shadow-sm" style={{ backgroundColor: c.bg, border: `2px solid ${c.border}` }}>
      <p className="text-xs font-bold uppercase tracking-wide" style={{ color: '#6b7280' }}>{label}</p>
      <p className="text-2xl font-bold mt-1" style={{ color: c.text }}>{value}</p>
      {sub && <p className="text-xs mt-1" style={{ color: '#9ca3af' }}>{sub}</p>}
    </div>
  );
}
