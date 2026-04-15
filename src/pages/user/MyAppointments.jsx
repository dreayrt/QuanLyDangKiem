import React, { useEffect, useState } from 'react';
import DataTable from '../../components/DataTable';
import api from '../../api';

const MyAppointments = () => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      const res = await api.get('/schedules/my');
      setSchedules(res.data.schedules);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (window.confirm('Bạn có chắc muốn hủy lịch hẹn này?')) {
      try {
        await api.put(`/schedules/${id}/cancel`);
        alert('Đã hủy lịch!');
        fetchSchedules();
      } catch (err) {
        alert(err.response?.data?.message || 'Có lỗi xảy ra');
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'BOOKED': return <span className="badge badge-warning">ĐANG CHỜ</span>;
      case 'COMPLETED': return <span className="badge badge-success">HOÀN TẤT</span>;
      case 'CANCELLED': return <span className="badge badge-danger">ĐÃ HỦY</span>;
      default: return null;
    }
  };

  const columns = [
    { header: 'Mã lịch', accessor: 'id', cell: r => `#${r.id}` },
    { header: 'Biển số xe', accessor: 'vehicle', cell: r => <strong style={{color: 'var(--primary-accent)'}}>{r.vehicle.plate_number}</strong> },
    { header: 'Trung tâm đăng kiểm', accessor: 'center', cell: r => r.center.name },
    { header: 'Thời gian', accessor: 'time', cell: r => new Date(r.appointment_time).toLocaleString('vi-VN') },
    { header: 'Thanh toán', accessor: 'payment', cell: r => (
      <span style={{ fontSize: '0.8rem', color: r.payment?.status === 'SUCCESS' ? 'var(--success)' : 'var(--warning)' }}>
        {r.payment ? (r.payment.status === 'SUCCESS' ? 'Đã thanh toán' : 'Chưa thanh toán') : 'N/A'}
      </span>
    )},
    { header: 'Trạng thái', accessor: 'status', cell: r => getStatusBadge(r.status) },
    { header: 'Thao tác', align: 'right', cell: r => (
      r.status === 'BOOKED' ? (
        <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={() => handleCancel(r.id)}>
          Hủy lịch
        </button>
      ) : null
    )}
  ];

  return (
    <div className="flex flex-col gap-6">
      <h2>Lịch hẹn của tôi</h2>
      <DataTable columns={columns} data={schedules} emptyMessage="Bạn không có lịch hẹn đăng kiểm nào." />
    </div>
  );
};

export default MyAppointments;
