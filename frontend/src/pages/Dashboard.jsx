import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { myMatchedRequests, myBookings } from '../services/api';
import EligibilityChecker from '../components/EligibilityChecker.jsx';
import BloodRequestCard from '../components/BloodRequestCard.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [m, b] = await Promise.all([myMatchedRequests(), myBookings()]);
        setMatches(m.data.requests);
        setBookings(b.data.bookings);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {user.name.split(' ')[0]} 👋</h1>
        <p className="text-gray-500 text-sm mt-1">
          Blood group <span className="font-semibold text-brand-600">{user.bloodGroup}</span> ·{' '}
          Role: {user.role} · {user.isAvailable ? 'Available to donate' : 'Currently unavailable'}
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-lg">Your matches</h2>
              <Link to="/requests" className="text-sm text-brand-600 font-medium">View all requests →</Link>
            </div>
            {loading ? (
              <p className="text-sm text-gray-400">Loading…</p>
            ) : matches.length === 0 ? (
              <div className="card text-sm text-gray-500">
                No active matches right now. You'll get a real-time notification as soon as a compatible request comes in.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {matches.map((r) => (
                  <BloodRequestCard key={r._id} request={r} />
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="font-semibold text-lg mb-3">Your bookings</h2>
            {bookings.length === 0 ? (
              <div className="card text-sm text-gray-500">No bookings yet.</div>
            ) : (
              <div className="space-y-2">
                {bookings.map((b) => (
                  <div key={b._id} className="card flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{b.request?.patientName} · {b.request?.bloodGroup}</p>
                      <p className="text-xs text-gray-500">{new Date(b.scheduledAt).toLocaleString()} · {b.location}</p>
                    </div>
                    <span className="badge bg-gray-100 text-gray-700">{b.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <EligibilityChecker />
        </div>
      </div>
    </div>
  );
}
