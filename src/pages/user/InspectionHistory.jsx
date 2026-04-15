import React, { useEffect, useState } from 'react';
import DataTable from '../../components/DataTable';
import api from '../../api';

const InspectionHistory = () => {
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVehicles();
  }, []);

  useEffect(() => {
    if (selectedVehicleId) {
      fetchHistory(selectedVehicleId);
    }
  }, [selectedVehicleId]);

  const fetchVehicles = async () => {
    try {
      const res = await api.get('/vehicles');
      setVehicles(res.data.vehicles);
      if (res.data.vehicles.length > 0) {
        setSelectedVehicleId(res.data.vehicles[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async (vid) => {
    try {
      const res = await api.get(`/inspections/history/${vid}`);
      setHistory(res.data.history);
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    { header: 'Trung tâm đăng kiểm', accessor: 'center', cell: r => r.center?.name },
    { header: 'Ngày kiểm định', accessor: 'date', cell: r => new Date(r.inspectionResult?.created_at).toLocaleString('vi-VN') },
    { header: 'Nhân viên kiểm định', accessor: 'staff', cell: r => r.inspectionResult?.staff?.name },
    { header: 'Ghi chú', accessor: 'notes', cell: r => r.inspectionResult?.notes || '-' },
    { header: 'Kết quả', accessor: 'result', cell: r => (
      <span className={`badge ${r.inspectionResult?.result === 'PASS' ? 'badge-success' : 'badge-danger'}`}>
        {r.inspectionResult?.result === 'PASS' ? 'ĐẠT' : 'KHÔNG ĐẠT'}
      </span>
    )}
  ];

  if (loading) return <div>Đang tải...</div>;

  return (
    <div className="flex flex-col gap-6">
      <h2>Lịch sử kiểm định</h2>

      {vehicles.length === 0 ? (
        <div className="glass-card text-center p-8">
          Bạn chưa có phương tiện nào.
        </div>
      ) : (
        <>
          <div className="input-group" style={{ maxWidth: '300px' }}>
            <label className="input-label">Chọn phương tiện</label>
            <select 
              className="input-field" 
              value={selectedVehicleId} 
              onChange={e => setSelectedVehicleId(e.target.value)}
            >
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>{v.plate_number} - {v.vehicleType?.name}</option>
              ))}
            </select>
          </div>

          <DataTable columns={columns} data={history} emptyMessage="Chưa có lịch sử kiểm định cho phương tiện này." />
        </>
      )}
    </div>
  );
};

export default InspectionHistory;
