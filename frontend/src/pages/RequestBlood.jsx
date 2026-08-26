import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRequest } from '../services/api';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function RequestBlood() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    patientName: '', bloodGroup: 'O+', unitsNeeded: 1, urgency: 'medium',
    hospitalName: '', hospitalCity: '', contactPhone: '', notes: '', neededBy: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await createRequest({
        patientName: form.patientName,
        bloodGroup: form.bloodGroup,
        unitsNeeded: Number(form.unitsNeeded),
        urgency: form.urgency,
        hospital: { name: form.hospitalName, city: form.hospitalCity },
        contactPhone: form.contactPhone,
        notes: form.notes,
        neededBy: form.neededBy || undefined
      });
      setSuccess(res.data);
      setTimeout(() => navigate(`/requests`), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="card">
        <h1 className="text-2xl font-bold mb-1">Request Blood</h1>
        <p className="text-sm text-gray-500 mb-6">
          Submitting a request instantly runs our AI matching engine and notifies the best-fit donors in real time.
        </p>

        {error && <div className="mb-4 text-sm text-red-600 bg-red-50 rounded-lg p-3">{error}</div>}
        {success && (
          <div className="mb-4 text-sm text-green-700 bg-green-50 rounded-lg p-3">
            Request created! {success.matchedDonorCount} matching donor(s) notified in real time. Redirecting…
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Patient name</label>
            <input className="input" name="patientName" required value={form.patientName} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Blood group needed</label>
            <select className="input" name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
              {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Units needed</label>
            <input className="input" type="number" min="1" name="unitsNeeded" value={form.unitsNeeded} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Urgency</label>
            <select className="input" name="urgency" value={form.urgency} onChange={handleChange}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <div>
            <label className="label">Needed by</label>
            <input className="input" type="date" name="neededBy" value={form.neededBy} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Hospital name</label>
            <input className="input" name="hospitalName" required value={form.hospitalName} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Hospital city</label>
            <input className="input" name="hospitalCity" value={form.hospitalCity} onChange={handleChange} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Contact phone</label>
            <input className="input" name="contactPhone" required value={form.contactPhone} onChange={handleChange} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Notes (optional)</label>
            <textarea className="input" rows="3" name="notes" value={form.notes} onChange={handleChange} />
          </div>
          <div className="sm:col-span-2">
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? 'Submitting…' : 'Submit request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
