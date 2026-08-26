import React, { useEffect, useState } from 'react';
import { listRequests, createBooking } from '../services/api';
import BloodRequestCard from '../components/BloodRequestCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const BLOOD_GROUPS = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function Requests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [bookingFor, setBookingFor] = useState(null);
  const [bookingForm, setBookingForm] = useState({ scheduledAt: '', location: '', unitsCommitted: 1 });
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await listRequests(filter ? { bloodGroup: filter } : {});
      setRequests(res.data.requests);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleBook = (request) => {
    setBookingFor(request);
    setBookingForm({ scheduledAt: '', location: request.hospital?.name || '', unitsCommitted: 1 });
    setMessage('');
  };

  const submitBooking = async (e) => {
    e.preventDefault();
    try {
      await createBooking({
        requestId: bookingFor._id,
        scheduledAt: bookingForm.scheduledAt,
        location: bookingForm.location,
        unitsCommitted: Number(bookingForm.unitsCommitted)
      });
      setMessage('Booking confirmed! The requester has been notified.');
      setTimeout(() => setBookingFor(null), 1200);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not create booking.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h1 className="text-2xl font-bold">Active Blood Requests</h1>
        <select className="input w-40" value={filter} onChange={(e) => setFilter(e.target.value)}>
          {BLOOD_GROUPS.map((g) => (
            <option key={g} value={g}>{g === '' ? 'All blood groups' : g}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Loading requests…</p>
      ) : requests.length === 0 ? (
        <div className="card text-sm text-gray-500">No requests match this filter right now.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {requests.map((r) => (
            <BloodRequestCard key={r._id} request={r} onBook={user ? handleBook : undefined} />
          ))}
        </div>
      )}

      {bookingFor && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="card w-full max-w-md">
            <h2 className="font-semibold text-lg mb-1">Book a donation slot</h2>
            <p className="text-sm text-gray-500 mb-4">
              For {bookingFor.patientName} · {bookingFor.bloodGroup} at {bookingFor.hospital?.name}
            </p>
            {message && <div className="mb-3 text-sm bg-brand-50 text-brand-700 rounded-lg p-2">{message}</div>}
            <form onSubmit={submitBooking} className="space-y-3">
              <div>
                <label className="label">Date &amp; time</label>
                <input
                  className="input"
                  type="datetime-local"
                  required
                  value={bookingForm.scheduledAt}
                  onChange={(e) => setBookingForm({ ...bookingForm, scheduledAt: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Location</label>
                <input
                  className="input"
                  required
                  value={bookingForm.location}
                  onChange={(e) => setBookingForm({ ...bookingForm, location: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Units you can donate</label>
                <input
                  className="input"
                  type="number"
                  min="1"
                  value={bookingForm.unitsCommitted}
                  onChange={(e) => setBookingForm({ ...bookingForm, unitsCommitted: e.target.value })}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" className="btn-ghost flex-1" onClick={() => setBookingFor(null)}>Cancel</button>
                <button type="submit" className="btn-primary flex-1">Confirm booking</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
