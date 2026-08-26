import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const FEATURES = [
  { icon: '🤖', title: 'AI-Powered Matching', text: 'Donors and recipients are matched using a scoring engine that weighs blood compatibility, proximity, and eligibility.' },
  { icon: '⚡', title: 'Real-Time Alerts', text: 'Urgent requests instantly notify the best-matched donors via live notifications, no page refresh needed.' },
  { icon: '🔒', title: 'Secure Donor Portal', text: 'JWT-secured registration, eligibility checks, and donation booking — all in one dashboard.' },
  { icon: '📈', title: 'Predictive Analytics', text: 'Demand forecasting highlights which blood types are trending short before shortages happen.' },
  { icon: '💬', title: 'Chatbot Support', text: 'Ask about eligibility, blood types, or how to donate any time, day or night.' },
  { icon: '📅', title: 'Easy Booking', text: 'Matched donors can book a donation slot in a couple of clicks.' }
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div>
      <section className="bg-gradient-to-b from-brand-50 to-white">
        <div className="max-w-6xl mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-gray-900">
            Every drop <span className="text-brand-600">counts</span>.
          </h1>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
            TRUE DROP connects blood donors with recipients in real time using AI-powered matching —
            so urgent requests find the right donor, fast.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            {user ? (
              <Link to="/dashboard" className="btn-primary px-6 py-3 text-base">Go to Dashboard</Link>
            ) : (
              <>
                <Link to="/register" className="btn-primary px-6 py-3 text-base">Become a Donor</Link>
                <Link to="/requests" className="btn-secondary px-6 py-3 text-base">View Requests</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => (
            <div key={f.title} className="card">
              <div className="text-3xl mb-2">{f.icon}</div>
              <h3 className="font-semibold text-gray-900">{f.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{f.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
