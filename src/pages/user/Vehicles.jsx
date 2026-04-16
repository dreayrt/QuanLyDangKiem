import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Edit, Trash2 } from 'lucide-react';
import DataTable from '../../components/DataTable';
import api from '../../api';

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({
    plate_number: '',
    vehicle_type_id: '',
    manufacture_year: new Date().getFullYear(),
    last_inspection_date: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [vRes, tRes] = await Promise.all([
        api.get('/vehicles'),
        api.get('/vehicles/types')
      ]);
      setVehicles(vRes.data.vehicles);
      setVehicleTypes(tRes.data.vehicleTypes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const plateRegex = /^[1-9][0-9][A-Z][A-Z0-9]?-\d{3}(\.\d{2}|\d{1,2})$/;
    if (!plateRegex.test(formData.plate_number)) {
      alert('Biển số xe không hợp lệ! Định dạng chuẩn: 2 số + chữ + (số/chữ) + "-" + 4/5 số (VD: 51A-123.45, 29C1-12345)');
      return;
    }

    try {
      if (editingId) {
        await api.put(`/vehicles/${editingId}`, formData);
      } else {
        await api.post('/vehicles', formData);
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa phương tiện này?')) {
      try {
        await api.delete(`/vehicles/${id}`);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.message || 'Có lỗi xảy ra');
      }
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      plate_number: '',
      vehicle_type_id: vehicleTypes.length > 0 ? vehicleTypes[0].id : '',
      manufacture_year: new Date().getFullYear(),
      last_inspection_date: ''
    });
    setShowModal(true);
  };

  const openEditModal = (vehicle) => {
    setEditingId(vehicle.id);
    setFormData({
      plate_number: vehicle.plate_number,
      vehicle_type_id: vehicle.vehicle_type_id,
      manufacture_year: vehicle.manufacture_year,
      last_inspection_date: vehicle.last_inspection_date || ''
    });
    setShowModal(true);
  };

  const columns = [
    { header: 'Biển số', accessor: 'plate_number', cell: r => <strong style={{ color: 'var(--primary-accent)' }}>{r.plate_number}</strong> },
    { header: 'Loại xe', accessor: 'vehicle_type', cell: r => r.vehicleType?.name },
    { header: 'Năm SX', accessor: 'manufacture_year' },
    { header: 'Đăng kiểm lần cuối', accessor: 'last_inspection_date', cell: r => r.last_inspection_date ? new Date(r.last_inspection_date).toLocaleDateString('vi-VN') : 'Chưa có' },
    { header: 'Hạn đăng kiểm', accessor: 'next_inspection_date', cell: r => r.next_inspection_date ? new Date(r.next_inspection_date).toLocaleDateString('vi-VN') : 'Cần cập nhật' },
    { header: 'Trạng thái', accessor: 'status', cell: r => (
      <span className={`badge ${r.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
        {r.status === 'ACTIVE' ? 'Hợp lệ' : 'Hết hạn'}
      </span>
    )},
    { header: 'Thao tác', align: 'right', cell: r => (
      <div className="flex justify-between gap-2" style={{ justifyContent: 'flex-end' }}>
        <button onClick={() => openEditModal(r)} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }}><Edit size={16} /></button>
        <button onClick={() => handleDelete(r.id)} className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }}><Trash2 size={16} /></button>
      </div>
    )}
  ];

  if (loading) return <div>Đang tải...</div>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h2>Danh sách phương tiện</h2>
        <button onClick={openAddModal} className="btn btn-primary">
          <Plus size={18} /> Thêm phương tiện mới
        </button>
      </div>

      <DataTable columns={columns} data={vehicles} emptyMessage="Bạn chưa thêm phương tiện nào" />

      {/* Basic Modal */}
      {showModal && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
        }}>
          <div className="glass-card animate-fade-in" style={{ width: '400px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>{editingId ? 'Sửa thông tin xe' : 'Thêm xe mới'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label className="input-label">Biển số xe</label>
                <input type="text" className="input-field" required value={formData.plate_number} onChange={e => setFormData({...formData, plate_number: e.target.value.toUpperCase()})} placeholder="VD: 51A-12345" />
              </div>
              <div className="input-group">
                <label className="input-label">Loại xe</label>
                <select className="input-field" required value={formData.vehicle_type_id} onChange={e => setFormData({...formData, vehicle_type_id: e.target.value})}>
                  <option value="">-- Chọn loại xe --</option>
                  {vehicleTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Năm sản xuất</label>
                <input type="number" className="input-field" required value={formData.manufacture_year} onChange={e => setFormData({...formData, manufacture_year: e.target.value})} />
              </div>
              <div className="input-group">
                <label className="input-label">Ngày đăng kiểm gần nhất (Không bắt buộc)</label>
                <input type="date" className="input-field" value={formData.last_inspection_date} onChange={e => setFormData({...formData, last_inspection_date: e.target.value})} />
              </div>
              
              <div className="flex gap-2 mt-6">
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Lưu</button>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Hủy</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default Vehicles;
