import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../../components/StatCard';
import { Car, CalendarCheck, Clock, AlertTriangle } from 'lucide-react';
import api from '../../api';

const UserDashboard = () => {
  const [stats, setStats] = useState({
    totalVehicles: 0,
    upcomingAppointments: 0,
    expiredVehicles: 0
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Get vehicles
      const vRes = await api.get('/vehicles');
      const vehicles = vRes.data.vehicles || [];
      const expiredCount = vehicles.filter(v => v.status === 'EXPIRED').length;

      // Get schedules
      const aRes = await api.get('/schedules/my');
      const schedules = aRes.data.schedules || [];
      const upcoming = schedules.filter(s => s.status === 'BOOKED');

      setStats({
        totalVehicles: vehicles.length,
        upcomingAppointments: upcoming.length,
        expiredVehicles: expiredCount
      });

      setRecentAppointments(upcoming.slice(0, 5));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Đang tải dữ liệu...</div>;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-3 gap-6">
        <StatCard 
          title="Phương tiện của tôi" 
          value={stats.totalVehicles} 
          icon={<Car size={20} />} 
          color="59, 130, 246" // blue
        />
        <StatCard 
          title="Lịch hẹn sắp tới" 
          value={stats.upcomingAppointments} 
          icon={<CalendarCheck size={20} />} 
          color="16, 185, 129" // green
        />
        <StatCard 
          title="Xe cần đăng kiểm ngay" 
          value={stats.expiredVehicles} 
          icon={<AlertTriangle size={20} />} 
          color="239, 68, 68" // red
        />
      </div>

      <div className="grid grid-cols-2 gap-6 mt-4">
        {/* Lịch hẹn sắp tới */}
        <div className="glass-card">
          <div className="flex justify-between items-center mb-4">
            <h3 style={{ margin: 0, fontSize: '1.125rem' }}>Lịch hẹn sắp tới</h3>
            <Link to="/user/appointments" className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}>
              Xem tất cả
            </Link>
          </div>
          
          {recentAppointments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>
              Không có lịch hẹn nào sắp tới
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {recentAppointments.map(app => (
                <div key={app.id} style={{ 
                  display: 'flex', alignItems: 'center', gap: '1rem', 
                  padding: '1rem', background: 'rgba(255,255,255,0.03)', 
                  borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' 
                }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Clock size={20} color="var(--primary-accent)" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: 0, fontSize: '0.875rem' }}>Biển số: <span style={{ color: 'var(--primary-accent)' }}>{app.vehicle?.plate_number}</span></h4>
                    <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {app.center?.name} • {new Date(app.appointment_time).toLocaleString('vi-VN')}
                    </p>
                  </div>
                  <div>
                    <span className="badge badge-warning">ĐANG CHỜ</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cảnh báo xe hết hạn */}
        <div className="glass-card">
          <h3 style={{ margin: 0, fontSize: '1.125rem', marginBottom: '1rem' }}>Thông báo cần chú ý</h3>
          {stats.expiredVehicles > 0 ? (
            <div style={{ 
              background: 'var(--danger-bg)', border: '1px solid var(--danger)', 
              borderRadius: 'var(--radius-md)', padding: '1rem', display: 'flex', gap: '1rem' 
            }}>
              <AlertTriangle color="var(--danger)" />
              <div>
                <h4 style={{ margin: 0, color: 'var(--danger)' }}>Phát hiện xe hết hạn đăng kiểm</h4>
                <p style={{ margin: 0, fontSize: '0.875rem', color: 'rgba(239,68,68,0.8)', marginTop: '0.5rem' }}>
                  Bạn có {stats.expiredVehicles} xe đã hết hạn hoặc sắp hết hạn. Vui lòng đặt lịch đăng kiểm ngay để tránh bị phạt.
                </p>
                <Link to="/user/book" className="btn btn-danger mt-4">Đặt lịch ngay</Link>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>
              Không có thông báo hệ thống
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
