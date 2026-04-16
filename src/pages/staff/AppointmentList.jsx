import React, { useEffect, useState } from 'react';
import DataTable from '../../components/DataTable';
import api from '../../api';

const AppointmentList = () => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchSchedules();
  }, [filterDate]);

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const url = filterDate ? `/schedules/all?date=${filterDate}` : '/schedules/all';
      const res = await api.get(url);
      setSchedules(res.data.schedules);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const confirmPayment = async (paymentId) => {
    if (window.confirm('Xác nhận đã thu tiền mặt cho giao dịch này?')) {
      try {
        await api.put(`/payments/${paymentId}/confirm`, { note: 'Nhân viên thu tiền mặt tại trung tâm' });
        alert('Xác nhận thanh toán thành công!');
        fetchSchedules();
      } catch (err) {
        alert(err.response?.data?.message || 'Có lỗi xảy ra');
      }
    }
  };

  const columns = [
    { header: 'Giờ hẹn', accessor: 'time', cell: r => <strong>{new Date(r.appointment_time).toLocaleTimeString('vi-VN')}</strong> },
    { header: 'Biển số', accessor: 'vehicle', cell: r => <strong style={{color: 'var(--primary-accent)'}}>{r.vehicle?.plate_number}</strong> },
    { header: 'Loại xe', accessor: 'type', cell: r => r.vehicle?.vehicleType?.name },
    { header: 'Chủ xe', accessor: 'owner', cell: r => r.vehicle?.owner?.name },
    { header: 'SĐT', accessor: 'phone', cell: r => r.vehicle?.owner?.phone },
    { header: 'Trạng thái', accessor: 'status', cell: r => (
      <span className={`badge ${r.status === 'BOOKED' ? 'badge-warning' : (r.status === 'COMPLETED' ? 'badge-success' : 'badge-danger')}`}>
        {r.status}
      </span>
    )},
    { header: 'Thanh toán', accessor: 'payment', cell: r => (
      <div>
        {r.payment ? (
          r.payment.status === 'SUCCESS' ? (
            <span style={{ fontSize: '0.8rem', color: 'var(--success)' }}>ĐÃ THANH TOÁN<br/><small>{r.payment.method}</small></span>
          ) : (
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--warning)', display: 'block' }}>CHƯA THU TIỀN</span>
              {r.payment.method === 'CASH' && (
                <button 
                  className="btn btn-secondary mt-1" 
                  style={{ padding: '0.1rem 0.4rem', fontSize: '0.7rem' }}
                  onClick={() => confirmPayment(r.payment.id)}
                >Xác nhận thu</button>
              )}
            </div>
          )
        ) : '-'}
      </div>
    )}
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h2>Danh sách lịch hẹn</h2>
        
        <div className="flex items-center gap-2">
          <span>Lọc theo ngày:</span>
          <input 
            type="date" 
            className="input-field" 
            style={{ width: 'auto', padding: '0.5rem 1rem' }}
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
          />
          {filterDate && (
            <button className="btn btn-secondary" onClick={() => setFilterDate('')}>Tất cả</button>
          )}
        </div>
      </div>

      {loading ? (
        <div>Đang tải...</div>
      ) : (
        <DataTable columns={columns} data={schedules} emptyMessage="Không có lịch hẹn nào." />
      )}
    </div>
  );
};

export default AppointmentList;
