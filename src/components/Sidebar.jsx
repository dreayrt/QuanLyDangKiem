import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Car, Calendar, FileText, 
  CreditCard, ClipboardList, Users, Settings, Activity
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SidebarItem = ({ to, icon, label }) => {
  return (
    <NavLink 
      to={to} 
      style={({ isActive }) => ({
        display: 'flex',
        alignItems: 'center',
        padding: '0.875rem 1rem',
        gap: '0.75rem',
        textDecoration: 'none',
        color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
        background: isActive ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
        borderLeft: isActive ? '3px solid var(--primary-accent)' : '3px solid transparent',
        transition: 'all 0.2s ease',
        fontWeight: isActive ? 600 : 400
      })}
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
};

const Sidebar = () => {
  const { user } = useAuth();

  const getLinksByRole = () => {
    switch(user?.role) {
      case 'ADMIN':
        return [
          { to: '/admin', icon: <Activity size={20} />, label: 'Tổng quan' },
          { to: '/admin/centers', icon: <LayoutDashboard size={20} />, label: 'Trung tâm đăng kiểm' },
          { to: '/admin/users', icon: <Users size={20} />, label: 'Quản lý tài khoản' },
          { to: '/admin/regulations', icon: <Settings size={20} />, label: 'Quy định & Chu kỳ' },
        ];
      case 'STAFF':
        return [
          { to: '/staff', icon: <LayoutDashboard size={20} />, label: 'Trang chủ' },
          { to: '/staff/appointments', icon: <Calendar size={20} />, label: 'Danh sách lịch hẹn' },
          { to: '/staff/inspections', icon: <ClipboardList size={20} />, label: 'Kiểm định xe' },
        ];
      default: // USER
        return [
          { to: '/user', icon: <LayoutDashboard size={20} />, label: 'Trang chủ' },
          { to: '/user/vehicles', icon: <Car size={20} />, label: 'Phương tiện của tôi' },
          { to: '/user/book', icon: <Calendar size={20} />, label: 'Đặt lịch đăng kiểm' },
          { to: '/user/appointments', icon: <FileText size={20} />, label: 'Lịch hẹn của tôi' },
          { to: '/user/history', icon: <ClipboardList size={20} />, label: 'Lịch sử kiểm định' },
          { to: '/user/payments', icon: <CreditCard size={20} />, label: 'Thanh toán' },
        ];
    }
  };

  const links = getLinksByRole();

  return (
    <aside className="glass-panel" style={{ 
      width: '260px', 
      height: '100vh', 
      position: 'fixed', 
      left: 0, 
      top: 0,
      borderTop: 'none',
      borderBottom: 'none',
      borderLeft: 'none',
      borderRadius: 0,
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{ 
        padding: '1.5rem', 
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem'
      }}>
        <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'var(--primary-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Car size={20} color="white" />
        </div>
        <h1 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, letterSpacing: '0.5px' }}>
          Đăng Kiểm <span style={{ color: 'var(--primary-accent)' }}>VN</span>
        </h1>
      </div>

      <nav style={{ padding: '1.5rem 0', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {links.map(link => (
          <SidebarItem key={link.to} to={link.to} icon={link.icon} label={link.label} />
        ))}
      </nav>
      
      <div style={{ marginTop: 'auto', padding: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          © 2026 Hệ Thống Đăng Kiểm VN
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
