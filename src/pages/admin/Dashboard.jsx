import React, { useEffect, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell 
} from 'recharts';
import { Users, Car, ClipboardCheck, DollarSign } from 'lucide-react';
import StatCard from '../../components/StatCard';
import api from '../../api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/stats/dashboard');
      setStats(res.data.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) return <div>Đang tải bảng điều khiển...</div>;

  const passFailData = [
    { name: 'Đạt', value: stats.passCount || 0 },
    { name: 'Không đạt', value: stats.failCount || 0 },
  ];

  const COLORS = ['#10b981', '#ef4444']; // success vs danger

  // Mock monthly data cho chart dep mat hon neu chua co data
  const monthlyData = [
    { name: 'T1', completed: 40, revenue: 15 },
    { name: 'T2', completed: 30, revenue: 12 },
    { name: 'T3', completed: 45, revenue: 18 },
    { name: 'T4', completed: stats.totalCompleted, revenue: (stats.revenue/1000000) },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-4 gap-6">
        <StatCard 
          title="Tổng người dùng" 
          value={stats.totalUsers} 
          icon={<Users size={20} />} 
          color="59, 130, 246" 
        />
        <StatCard 
          title="Phương tiện đăng ký" 
          value={stats.totalVehicles} 
          icon={<Car size={20} />} 
          color="245, 158, 11" 
        />
        <StatCard 
          title="Lượt kiểm định (Tháng)" 
          value={stats.totalCompleted} 
          icon={<ClipboardCheck size={20} />} 
          color="16, 185, 129" 
        />
        <StatCard 
          title="Doanh thu (VNĐ)" 
          value={`${parseInt(stats.revenue).toLocaleString('vi-VN')}`} 
          icon={<DollarSign size={20} />} 
          color="139, 92, 246" 
        />
      </div>

      <div className="grid grid-cols-3 gap-6 mt-4">
        <div className="glass-card col-span-2">
          <h3 className="mb-4">Biểu đồ lượt đăng kiểm & Doanh thu</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" />
                <YAxis yAxisId="left" orientation="left" stroke="var(--text-secondary)" />
                <YAxis yAxisId="right" orientation="right" stroke="var(--text-secondary)" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
                  itemStyle={{ color: 'var(--text-primary)' }}
                />
                <Legend />
                <Bar yAxisId="left" dataKey="completed" name="Lượt đăng kiểm" fill="var(--primary-accent)" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="revenue" name="Doanh thu (Triệu VNĐ)" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card">
          <h3 className="mb-4">Tỷ lệ đạt chuẩn</h3>
          <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {stats.totalCompleted === 0 ? (
              <p className="text-muted">Chưa có dữ liệu</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={passFailData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {passFailData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="text-center mt-4">
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Tỷ lệ xe nhận đánh giá <strong style={{color: 'var(--success)'}}>PASS</strong> là <strong>{stats.passRate}%</strong></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
