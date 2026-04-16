import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Trash2 } from 'lucide-react';
import DataTable from '../../components/DataTable';
import api from '../../api';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'STAFF'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data.users);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ADMIN': return <span className="badge badge-danger">ADMIN</span>;
      case 'STAFF': return <span className="badge badge-primary">STAFF</span>;
      default: return <span className="badge" style={{background: 'rgba(255,255,255,0.1)'}}>USER</span>;
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn khóa/xóa tài khoản này?')) {
      try {
        await api.delete(`/admin/users/${id}`);
        fetchUsers();
      } catch (err) {
        alert(err.response?.data?.message || 'Có lỗi xảy ra');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', formData);
      setShowModal(false);
      fetchUsers();
      setFormData({ name: '', email: '', phone: '', password: '', role: 'STAFF' });
    } catch (err) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const columns = [
    { header: 'Họ tên', accessor: 'name' },
    { header: 'Email', accessor: 'email', cell: r => <strong style={{color: 'var(--text-secondary)'}}>{r.email}</strong> },
    { header: 'Số điện thoại', accessor: 'phone' },
    { header: 'Vai trò', accessor: 'role', cell: r => getRoleBadge(r.role) },
    { header: 'Ngày đăng ký', accessor: 'created_at', cell: r => new Date(r.created_at).toLocaleDateString('vi-VN') },
    { header: 'Thao tác', align: 'right', cell: r => (
      r.role !== 'ADMIN' && <button onClick={() => handleDelete(r.id)} className="btn btn-danger" style={{ padding: '0.25rem 0.5rem', float: 'right' }}><Trash2 size={16} /></button>
    )}
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h2>Danh sách tài khoản hệ thống</h2>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <Plus size={18} /> Thêm nhân viên / Account
        </button>
      </div>
      
      {loading ? <div>Đang tải...</div> : (
        <DataTable columns={columns} data={users} />
      )}

      {showModal && createPortal(
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
        }}>
          <div className="glass-card animate-fade-in" style={{ width: '400px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Thêm tài khoản mới</h3>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label className="input-label">Họ và tên</label>
                <input type="text" className="input-field" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="input-group">
                <label className="input-label">Email</label>
                <input type="email" className="input-field" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className="input-group">
                <label className="input-label">Số điện thoại</label>
                <input type="text" className="input-field" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>
              <div className="input-group">
                <label className="input-label">Mật khẩu</label>
                <input type="password" className="input-field" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
              </div>
              <div className="input-group">
                <label className="input-label">Vai trò (Role)</label>
                <select className="input-field" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                  <option value="STAFF">Nhân viên (STAFF)</option>
                  <option value="USER">Khách hàng (USER)</option>
                  <option value="ADMIN">Quản trị viên (ADMIN)</option>
                </select>
              </div>
              <div className="flex gap-2 mt-6">
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Tạo tài khoản</button>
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

export default ManageUsers;
