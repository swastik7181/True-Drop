import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import NotificationBell from './NotificationBell.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-xl text-brand-600">
          <span aria-hidden>🩸</span>
          TRUE DROP
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
          <Link to="/requests" className="hover:text-brand-600">Requests</Link>
          {user && <Link to="/request/new" className="hover:text-brand-600">Request Blood</Link>}
          {user && <Link to="/bookings" className="hover:text-brand-600">Bookings</Link>}
          {user && <Link to="/analytics" className="hover:text-brand-600">Analytics</Link>}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <NotificationBell />
              <Link to="/dashboard" className="text-sm font-semibold text-gray-700 hover:text-brand-600 hidden sm:inline">
                {user.name?.split(' ')[0]}
              </Link>
              <button
                className="btn-ghost text-sm"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost text-sm">Log in</Link>
              <Link to="/register" className="btn-primary text-sm">Get started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
