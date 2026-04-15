import React, { useEffect, useState } from 'react';
import DataTable from '../../components/DataTable';
import api from '../../api';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const res = await api.get('/payments/my');
      setPayments(res.data.payments);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const payOnline = async (transaction_code) => {
    // Simulate VNPAY payment callback wrapper logic
    alert('Đang chuyển hướng sang cổng thanh toán VNPAY...');
    try {
      await api.post('/payments/callback', {
        transaction_code,
        status: 'success'
      });
      alert('Thanh toán thành công! (Simulated)');
      fetchPayments();
    } catch (err) {
      alert('Lỗi thanh toán');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING': return <span className="badge badge-warning">CHỜ THANH TOÁN</span>;
      case 'SUCCESS': return <span className="badge badge-success">THÀNH CÔNG</span>;
      case 'FAILED': return <span className="badge badge-danger">THẤT BẠI</span>;
      default: return null;
    }
  };

  const columns = [
    { header: 'Mã GD', accessor: 'transaction_code' },
    { header: 'Lịch hẹn', accessor: 'schedule', cell: r => `#${r.schedule_id} - Biển số ${r.schedule?.vehicle?.plate_number}` },
    { header: 'Số tiền', accessor: 'amount', cell: r => <strong style={{color: 'var(--success)'}}>{parseInt(r.amount).toLocaleString('vi-VN')} VNĐ</strong> },
    { header: 'Phương thức', accessor: 'method' },
    { header: 'Trạng thái', accessor: 'status', cell: r => getStatusBadge(r.status) },
    { header: 'Ngày tạo', accessor: 'created_at', cell: r => new Date(r.created_at).toLocaleString('vi-VN') },
    { header: 'Thao tác', align: 'right', cell: r => (
      (r.status === 'PENDING' && r.method !== 'CASH') ? (
        <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => payOnline(r.transaction_code)}>
          Thanh toán ngay
        </button>
      ) : null
    )}
  ];

  return (
    <div className="flex flex-col gap-6">
      <h2>Lịch sử thanh toán phí đăng kiểm</h2>
      <DataTable columns={columns} data={payments} emptyMessage="Bạn không có giao dịch nào." />
    </div>
  );
};

export default Payments;
