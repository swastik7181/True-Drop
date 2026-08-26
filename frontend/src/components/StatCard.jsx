import React from 'react';

export default function StatCard({ label, value, accent = 'text-brand-600', hint }) {
  return (
    <div className="card">
      <p className="text-xs uppercase tracking-wide text-gray-400">{label}</p>
      <p className={`text-3xl font-black mt-1 ${accent}`}>{value}</p>
      {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    </div>
  );
}
