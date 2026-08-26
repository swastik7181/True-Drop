import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', bloodGroup: 'O+', role: 'donor', age: '', weightKg: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({
        ...form,
        age: form.age ? Number(form.age) : undefined,
        weightKg: form.weightKg ? Number(form.weightKg) : undefined
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <div className="card">
        <h1 className="text-2xl font-bold mb-1">Create your account</h1>
        <p className="text-sm text-gray-500 mb-6">Join TRUE DROP as a donor or someone seeking blood.</p>

        {error && <div className="mb-4 text-sm text-red-600 bg-red-50 rounded-lg p-3">{error}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Full name</label>
            <input className="input" name="name" required value={form.name} onChange={handleChange} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Email</label>
            <input className="input" type="email" name="email" required value={form.email} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" name="password" required minLength={6} value={form.password} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" name="phone" required value={form.phone} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Blood group</label>
            <select className="input" name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
              {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="label">I am a</label>
            <select className="input" name="role" value={form.role} onChange={handleChange}>
              <option value="donor">Donor</option>
              <option value="recipient">Recipient / requester</option>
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

          <div className="sm:col-span-2">
            <button className="btn-primary w-full" disabled={loading}>
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </div>
        </form>

        <p className="text-sm text-gray-500 mt-4 text-center">
          Already have an account? <Link to="/login" className="text-brand-600 font-medium">Log in</Link>
        </p>
      </div>
    </div>
  );
}
