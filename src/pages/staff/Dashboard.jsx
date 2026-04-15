import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../../components/StatCard';
import { Calendar as CalIcon, ClipboardCheck, Clock } from 'lucide-react';
import api from '../../api';

const StaffDashboard = () => {
  const [stats, setStats] = useState({
    todaySchedules: 0,
    completedToday: 0,
    pendingToday: 0
  });
  const [recentSchedules, setRecentSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const res = await api.get(`/schedules/all?date=${today}`);
      const schedules = res.data.schedules || [];
      
      const completed = schedules.filter(s => s.status === 'COMPLETED').length;
      const pending = schedules.filter(s => s.status === 'BOOKED').length;

      setStats({
        todaySchedules: schedules.length,
        completedToday: completed,
        pendingToday: pending
      });

      setRecentSchedules(schedules.slice(0, 5));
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
          title="Lịch hẹn hôm nay" 
          value={stats.todaySchedules} 
          icon={<CalIcon size={20} />} 
          color="59, 130, 246" 
        />
        <StatCard 
          title="Đã kiểm định" 
          value={stats.completedToday} 
          icon={<ClipboardCheck size={20} />} 
          color="16, 185, 129" 
        />
        <StatCard 
          title="Đang chờ xử lý" 
          value={stats.pendingToday} 
          icon={<Clock size={20} />} 
          color="245, 158, 11" 
        />
      </div>

      <div className="glass-card mt-4">
        <div className="flex justify-between items-center mb-4">
          <h3 style={{ margin: 0, fontSize: '1.125rem' }}>Lịch hẹn gần nhất</h3>
          <Link to="/staff/appointments" className="btn btn-secondary" style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}>
            Xem toàn bộ danh sách
          </Link>
        </div>

        {recentSchedules.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>
            Không có lịch hẹn nào hôm nay
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Thời gian</th>
                  <th>Biển số</th>
                  <th>Chủ xe</th>
                  <th>Trạng thái</th>
                  <th>Thanh toán</th>
                </tr>
              </thead>
              <tbody>
                {recentSchedules.map(r => (
                  <tr key={r.id}>
                    <td><strong>{new Date(r.appointment_time).toLocaleTimeString('vi-VN')}</strong></td>
                    <td style={{ color: 'var(--primary-accent)', fontWeight: 600 }}>{r.vehicle?.plate_number}</td>
                    <td>{r.vehicle?.owner?.name}</td>
                    <td>
                      <span className={`badge ${r.status === 'BOOKED' ? 'badge-warning' : (r.status === 'COMPLETED' ? 'badge-success' : 'badge-danger')}`}>
                        {r.status}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.8rem', color: r.payment?.status === 'SUCCESS' ? 'var(--success)' : 'var(--warning)' }}>
                        {r.payment ? (r.payment.status === 'SUCCESS' ? 'Đã Thanh Toán' : 'Chưa thu tiền') : '-'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default StaffDashboard;
