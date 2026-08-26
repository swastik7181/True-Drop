import React, { useState } from 'react';
import { checkEligibilityApi } from '../services/api';

export default function EligibilityChecker() {
  const [form, setForm] = useState({ age: '', weightKg: '', lastDonationDate: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        age: form.age ? Number(form.age) : undefined,
        weightKg: form.weightKg ? Number(form.weightKg) : undefined,
        lastDonationDate: form.lastDonationDate || undefined
      };
      const res = await checkEligibilityApi(payload);
      setResult(res.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3 className="font-semibold text-lg mb-3">Eligibility Checker</h3>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="label">Age</label>
          <input className="input" type="number" name="age" value={form.age} onChange={handleChange} required />
        </div>
        <div>
          <label className="label">Weight (kg)</label>
          <input className="input" type="number" name="weightKg" value={form.weightKg} onChange={handleChange} required />
        </div>
        <div>
          <label className="label">Last donation date</label>
          <input className="input" type="date" name="lastDonationDate" value={form.lastDonationDate} onChange={handleChange} />
        </div>
        <div className="sm:col-span-3">
          <button className="btn-primary" disabled={loading}>
            {loading ? 'Checking…' : 'Check eligibility'}
          </button>
        </div>
      </form>

      {result && (
        <div className={`mt-4 p-3 rounded-lg text-sm ${result.eligible ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {result.eligible ? (
            <p>✅ You're currently eligible to donate!</p>
          ) : (
            <>
              <p className="font-medium mb-1">Not eligible yet:</p>
              <ul className="list-disc list-inside space-y-0.5">
                {result.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
