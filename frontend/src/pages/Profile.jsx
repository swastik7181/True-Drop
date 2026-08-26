import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { updateProfile } from '../services/api';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function Profile() {
  const { user, updateLocalUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name || '',
    phone: user.phone || '',
    bloodGroup: user.bloodGroup || 'O+',
    age: user.age || '',
    weightKg: user.weightKg || '',
    isAvailable: user.isAvailable,
    lastDonationDate: user.lastDonationDate ? user.lastDonationDate.slice(0, 10) : '',
    city: user.location?.city || ''
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSaved(false);
    try {
      const payload = {
        name: form.name,
        phone: form.phone,
        bloodGroup: form.bloodGroup,
        age: form.age ? Number(form.age) : undefined,
        weightKg: form.weightKg ? Number(form.weightKg) : undefined,
        isAvailable: form.isAvailable,
        lastDonationDate: form.lastDonationDate || null,
        location: { ...user.location, city: form.city }
      };
      const res = await updateProfile(payload);
      updateLocalUser(res.data.user);
      setSaved(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="card">
        <h1 className="text-2xl font-bold mb-1">Your Profile</h1>
        <p className="text-sm text-gray-500 mb-6">Keep this up to date for accurate donor matching.</p>

        {saved && <div className="mb-4 text-sm text-green-700 bg-green-50 rounded-lg p-3">Profile updated!</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Name</label>
            <input className="input" name="name" value={form.name} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" name="phone" value={form.phone} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Blood group</label>
            <select className="input" name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
              {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Age</label>
            <input className="input" type="number" name="age" value={form.age} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Weight (kg)</label>
            <input className="input" type="number" name="weightKg" value={form.weightKg} onChange={handleChange} />
          </div>
          <div>
            <label className="label">City</label>
            <input className="input" name="city" value={form.city} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Last donation date</label>
            <input className="input" type="date" name="lastDonationDate" value={form.lastDonationDate} onChange={handleChange} />
          </div>
          <div className="sm:col-span-2 flex items-center gap-2">
            <input type="checkbox" name="isAvailable" checked={form.isAvailable} onChange={handleChange} id="avail" />
            <label htmlFor="avail" className="text-sm text-gray-700">Available to donate right now</label>
          </div>
          <div className="sm:col-span-2">
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
