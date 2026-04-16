import React, { useEffect, useState } from 'react';
import DataTable from '../../components/DataTable';
import api from '../../api';

const ManageCenters = () => {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);

  // Focus only on listing for brevity and layout
  useEffect(() => {
    fetchCenters();
  }, []);

  const fetchCenters = async () => {
    try {
      const res = await api.get('/centers');
      setCenters(res.data.centers);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteCenter = async (id) => {
    if (window.confirm('Xóa trung tâm này?')) {
      try {
        await api.delete(`/centers/${id}`);
        fetchCenters();
      } catch (err) {
        alert(err.response?.data?.message || 'Có lỗi');
      }
    }
  };

  const columns = [
    { header: 'ID', accessor: 'id' },
    { header: 'Tên trung tâm', accessor: 'name', cell: r => <strong style={{color: 'var(--primary-accent)'}}>{r.name}</strong> },
    { header: 'Địa chỉ', accessor: 'address' },
    { header: 'Giờ làm việc', accessor: 'working_hours' },
    { header: 'Thao tác', align: 'right', cell: r => (
      <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => deleteCenter(r.id)}>
        Xóa
      </button>
    )}
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h2>Quản lý Trung tâm đăng kiểm</h2>
        <button className="btn btn-primary">Thêm trung tâm</button>
      </div>
      
      {loading ? <div>Đang tải...</div> : (
        <DataTable columns={columns} data={centers} />
      )}
    </div>
  );
};

export default ManageCenters;
