import React, { useEffect, useState } from 'react';
import { myBookings, updateBookingStatus } from '../services/api';

const STATUS_STYLES = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-600',
  no_show: 'bg-red-100 text-red-700'
};

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await myBookings();
      setBookings(res.data.bookings);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const changeStatus = async (id, status) => {
    await updateBookingStatus(id, { status });
    load();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">Your Bookings</h1>
      {loading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : bookings.length === 0 ? (
        <div className="card text-sm text-gray-500">You haven't booked any donation slots yet.</div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b._id} className="card flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">{b.request?.patientName} · {b.request?.bloodGroup}</p>
                <p className="text-sm text-gray-500">{new Date(b.scheduledAt).toLocaleString()} · {b.location}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`badge ${STATUS_STYLES[b.status] || 'bg-gray-100'}`}>{b.status}</span>
                {b.status === 'pending' && (
                  <>
                    <button className="btn-secondary text-xs" onClick={() => changeStatus(b._id, 'confirmed')}>Confirm</button>
                    <button className="btn-ghost text-xs" onClick={() => changeStatus(b._id, 'cancelled')}>Cancel</button>
                  </>
                )}
                {b.status === 'confirmed' && (
                  <button className="btn-primary text-xs" onClick={() => changeStatus(b._id, 'completed')}>Mark completed</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
