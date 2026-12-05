import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toasts, setToasts] = useState([]);

  // Fetch initial notifications when logged in
  useEffect(() => {
    if (user && token) {
      api.getNotifications()
        .then((res) => {
          setNotifications(res.data || []);
          setUnreadCount(res.unreadCount || 0);
        })
        .catch((err) => console.warn('Could not fetch notifications:', err.message));
    } else {
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [user, token]);

  // Establish Socket.IO real-time connection
  useEffect(() => {
    if (!token) {
      if (socket) socket.disconnect();
      return;
    }

    const SOCKET_URL = import.meta.env.VITE_API_URL || window.location.origin;
    const socketInstance = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketInstance.on('connect', () => {
      console.log('[Socket.io] Real-time connection established');
    });

    // Listen for live in-app notifications
    socketInstance.on('notification:new', (newNotification) => {
      console.log('[Socket.io] Live Notification received:', newNotification);
      setNotifications((prev) => [newNotification, ...prev]);
      setUnreadCount((prev) => prev + 1);

      // Trigger floating toast
      addToast({
        id: Date.now(),
        title: newNotification.title,
        message: newNotification.message,
      });
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [token]);

  const addToast = (toast) => {
    setToasts((prev) => [...prev, toast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toast.id));
    }, 6000);
  };

  const markNotificationRead = async (id) => {
    try {
      await api.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllRead = async () => {
    try {
      await api.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        notifications,
        unreadCount,
        markNotificationRead,
        markAllRead,
      }}
    >
      {children}

      {/* Floating Real-time Toast Alerts */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast">
            <div>
              <strong style={{ display: 'block', fontSize: '0.85rem', marginBottom: '2px' }}>
                🔔 {toast.title}
              </strong>
              <p style={{ fontSize: '0.8rem', opacity: 0.9 }}>{toast.message}</p>
            </div>
          </div>
        ))}
      </div>
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) throw new Error('useSocket must be used within a SocketProvider');
  return context;
};
