import React, { useEffect, useState } from 'react';
import DataTable from '../../components/DataTable';
import api from '../../api';

const InspectionForm = () => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  
  const [resultData, setResultData] = useState({
    result: 'PASS',
    notes: ''
  });

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      const res = await api.get('/schedules/all?status=BOOKED');
      setSchedules(res.data.schedules);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitResult = async (e) => {
    e.preventDefault();
    try {
      await api.post('/inspections/result', {
        schedule_id: selectedSchedule.id,
        result: resultData.result,
        notes: resultData.notes
      });
      alert('Đã cập nhật kết quả kiểm định thành công!');
      setSelectedSchedule(null);
      setResultData({ result: 'PASS', notes: '' });
      fetchSchedules();
    } catch (err) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  if (loading) return <div>Đang tải...</div>;

  return (
    <div className="flex flex-col gap-6">
      <h2>Tiến hành kiểm định</h2>

      <div className="grid grid-cols-2 gap-6">
        <div className="glass-card">
          <h3 className="mb-4">Chọn xe đang chờ kiểm định</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Danh sách các xe đã đặt lịch hôm nay và đang chờ kiểm định:
          </p>
          
          {schedules.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>
              Không có xe nào đang chờ.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {schedules.map(s => (
                <div 
                  key={s.id} 
                  onClick={() => setSelectedSchedule(s)}
                  style={{ 
                    border: `1px solid ${selectedSchedule?.id === s.id ? 'var(--primary-accent)' : 'var(--border-color)'}`,
                    padding: '1rem', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                    background: selectedSchedule?.id === s.id ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255,255,255,0.02)'
                  }}
                >
                  <div className="flex justify-between items-center mb-2">
                    <strong style={{ fontSize: '1.2rem', color: 'var(--primary-accent)' }}>{s.vehicle?.plate_number}</strong>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{new Date(s.appointment_time).toLocaleTimeString('vi-VN')}</span>
                  </div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    Chủ xe: {s.vehicle?.owner?.name} | {s.vehicle?.owner?.phone}
                  </div>
                  {s.payment?.status !== 'SUCCESS' && (
                    <div className="mt-2" style={{ fontSize: '0.75rem', color: 'var(--warning)', fontWeight: 600 }}>
                      ⚠️ CHÚ Ý: KHÁCH CHƯA THANH TOÁN
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          {selectedSchedule ? (
            <div className="glass-card animate-fade-in">
              <h3 className="mb-4">Cập nhật kết quả: {selectedSchedule.vehicle?.plate_number}</h3>
              
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>Loại xe: <strong>{selectedSchedule.vehicle?.vehicleType?.name}</strong></p>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>Năm SX: <strong>{selectedSchedule.vehicle?.manufacture_year}</strong></p>
                <p style={{ margin: 0, fontSize: '0.875rem' }}>Đăng kiểm cũ: <strong>{selectedSchedule.vehicle?.last_inspection_date ? new Date(selectedSchedule.vehicle?.last_inspection_date).toLocaleDateString('vi-VN') : 'Mới'}</strong></p>
              </div>

              <form onSubmit={handleSubmitResult}>
                <div className="input-group">
                  <label className="input-label">Đánh giá chung (Kết quả)</label>
                  <select 
                    className="input-field" 
                    value={resultData.result}
                    onChange={e => setResultData({...resultData, result: e.target.value})}
                  >
                    <option value="PASS">ĐẠT (PASS) - Hợp lệ</option>
                    <option value="FAIL">KHÔNG ĐẠT (FAIL) - Yêu cầu sửa chữa</option>
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label">Ghi chú kiểm định / Các lỗi phát hiện (Nếu có)</label>
                  <textarea 
                    className="input-field" 
                    rows="4" 
                    placeholder="Ghi chú về tình trạng phanh, khí thải, đèn chiếu sáng..."
                    value={resultData.notes}
                    onChange={e => setResultData({...resultData, notes: e.target.value})}
                  ></textarea>
                </div>

                <div className="flex gap-4 mt-6">
                  <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setSelectedSchedule(null)}>Hủy</button>
                  <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>Lưu Kết Quả Đăng Kiểm</button>
                </div>
              </form>
            </div>
          ) : (
            <div className="glass-card" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
              <p style={{ color: 'var(--text-muted)' }}>Vui lòng chọn xe từ danh sách bên trái để nhập kết quả</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InspectionForm;
