import React, { useEffect, useState, useCallback } from 'react';
import { listNotifications, markAllNotificationsRead } from '../services/api';
import { getSocket } from '../services/socket';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const load = useCallback(async () => {
    try {
      const res = await listNotifications();
      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unreadCount);
    } catch (err) {
      // silently ignore - notifications are non-critical
    }
  }, []);

  useEffect(() => {
    load();
    const socket = getSocket();
    if (socket) {
      const handler = (n) => {
        setNotifications((prev) => [n, ...prev]);
        setUnreadCount((prev) => prev + 1);
      };
      socket.on('notification', handler);
      return () => socket.off('notification', handler);
    }
  }, [load]);

  const handleOpen = async () => {
    setOpen((o) => !o);
    if (!open && unreadCount > 0) {
      await markAllNotificationsRead();
      setUnreadCount(0);
    }
  };

  return (
    <div className="relative">
      <button onClick={handleOpen} className="relative p-2 rounded-full hover:bg-gray-100" aria-label="Notifications">
        <span className="text-lg">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-brand-600 text-white text-[10px] rounded-full h-4 w-4 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-white shadow-xl rounded-xl border border-gray-100 z-50">
          <div className="p-3 border-b border-gray-100 font-semibold text-sm">Notifications</div>
          {notifications.length === 0 ? (
            <p className="p-4 text-sm text-gray-400">No notifications yet.</p>
          ) : (
            notifications.map((n) => (
              <div key={n._id} className="p-3 border-b border-gray-50 last:border-0">
                <p className="text-sm font-medium text-gray-800">{n.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                <p className="text-[10px] text-gray-300 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
