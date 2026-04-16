import React, { useEffect, useState } from 'react';
import DataTable from '../../components/DataTable';
import api from '../../api';

const ManageRegulations = () => {
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTypes();
  }, []);

  const fetchTypes = async () => {
    try {
      const res = await api.get('/admin/vehicle-types');
      setTypes(res.data.vehicleTypes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { header: 'Loại phương tiện', accessor: 'name', cell: r => <strong style={{color: 'var(--primary-accent)'}}>{r.name}</strong> },
    { header: 'Chu kỳ đăng kiểm (Tháng)', accessor: 'inspection_cycle_months', cell: r => <span className="badge badge-warning">{r.inspection_cycle_months} tháng</span> },
    { header: 'Mức phí niêm yết', accessor: 'price', cell: r => r.price?.price ? parseInt(r.price.price).toLocaleString('vi-VN') + ' VNĐ' : 'Chưa quy định' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h2>Cấu hình Quy định Đăng kiểu & Giá phí</h2>
      </div>
      
      <div className="glass-card mb-4" style={{ background: 'var(--primary-glow)', borderColor: 'var(--primary-accent)' }}>
        <h4 style={{ color: 'white', margin: 0 }}>Lưu ý về nghiệp vụ</h4>
        <p style={{ margin: 0, fontSize: '0.875rem', marginTop: '0.5rem', color: 'rgba(255,255,255,0.8)' }}>
          Hệ thống sẽ tự động tính toán thời hạn đăng kiểm tiếp theo dựa trên "Chu kỳ đăng kiểm" này. Vui lòng cẩn thận khi thay đổi vì nó sẽ ảnh hưởng đến thông báo nhắc lịch cho người dùng.
        </p>
      </div>

      {loading ? <div>Đang tải...</div> : (
        <DataTable columns={columns} data={types} />
      )}
    </div>
  );
};

export default ManageRegulations;
