import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bell, LogOut, User as UserIcon } from 'lucide-react';
import api from '../api';

const Navbar = ({ title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (user) {
      fetchNotificationCount();
    }
  }, [user]);

  const fetchNotificationCount = async () => {
    try {
      const res = await api.get('/notifications/unread-count');
      setUnreadCount(res.data.unreadCount);
    } catch (err) {
      console.error('Failed to fetch notification count', err);
    }
  };

  const loadNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications.slice(0, 5)); // show recent 5
      setShowNotifications(true);
    } catch (err) {
      console.error('Failed to load notifications', err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="glass-panel" style={{ 
      position: 'sticky', 
      top: 0, 
      zIndex: 50, 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      padding: '1rem 1.5rem',
      borderTop: 'none',
      borderLeft: 'none',
      borderRight: 'none',
      borderRadius: 0
    }}>
      <div>
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>{title || 'Dashboard'}</h2>
      </div>

      <div className="flex items-center gap-4 relative">
        <button 
          className="btn btn-secondary" 
          style={{ padding: '0.5rem', borderRadius: '50%', position: 'relative' }}
          onClick={() => showNotifications ? setShowNotifications(false) : loadNotifications()}
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute', top: -2, right: -2,
              background: 'var(--danger)', color: 'white',
              fontSize: '0.65rem', padding: '0.1rem 0.3rem', borderRadius: '10px'
            }}>
              {unreadCount}
            </span>
          )}
        </button>

        {showNotifications && (
          <div className="glass-card" style={{
            position: 'absolute', top: '120%', right: '3rem', width: '300px', padding: '1rem',
            animation: 'fadeIn 0.2s ease-out'
          }}>
            <h4 style={{ fontSize: '0.875rem', marginBottom: '0.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              Thông báo gần đây
            </h4>
            {notifications.length === 0 ? (
              <p style={{ fontSize: '0.875rem', textAlign: 'center', color: 'var(--text-muted)' }}>Không có thông báo mới</p>
            ) : (
              <div className="flex flex-col gap-2">
                {notifications.map(n => (
                  <div key={n.id} style={{ fontSize: '0.8rem', padding: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                    <p style={{ margin: 0, color: 'var(--text-primary)' }}>{n.message}</p>
                    <small style={{ color: 'var(--text-muted)' }}>{new Date(n.created_at).toLocaleDateString('vi-VN')}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-2" style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '1rem' }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <UserIcon size={20} color="var(--primary-accent)" />
          </div>
          <div className="flex flex-col" style={{ marginRight: '1rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{user?.name}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.role}</span>
          </div>

          <button onClick={handleLogout} className="btn badge-danger" style={{ padding: '0.5rem', border: 'none', background: 'transparent' }} title="Đăng xuất">
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
