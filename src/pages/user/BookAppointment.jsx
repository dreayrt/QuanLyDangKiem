import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Calendar as CalIcon, CreditCard, ChevronRight } from 'lucide-react';
import api from '../../api';

const BookAppointment = () => {
  const [vehicles, setVehicles] = useState([]);
  const [centers, setCenters] = useState([]);
  const [slots, setSlots] = useState([]);
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [booking, setBooking] = useState({
    vehicle_id: '',
    center_id: '',
    date: new Date().toISOString().split('T')[0],
    slot_id: '',
    method: 'VNPAY'
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (booking.center_id && booking.date) {
      fetchSlots();
    }
  }, [booking.center_id, booking.date]);

  const fetchInitialData = async () => {
    try {
      const [vRes, cRes] = await Promise.all([
        api.get('/vehicles'),
        api.get('/centers')
      ]);
      setVehicles(vRes.data.vehicles);
      setCenters(cRes.data.centers);
      if (vRes.data.vehicles.length > 0) setBooking(b => ({ ...b, vehicle_id: vRes.data.vehicles[0].id }));
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSlots = async () => {
    try {
      const res = await api.get(`/centers/${booking.center_id}/slots?date=${booking.date}`);
      setSlots(res.data.timeSlots);
      setBooking(b => ({ ...b, slot_id: '' })); // reset slot
    } catch (err) {
      console.error(err);
    }
  };

  const handleBook = async () => {
    try {
      // 1. Tạo lịch hẹn
      const schedRes = await api.post('/schedules', {
        vehicle_id: booking.vehicle_id,
        center_id: booking.center_id,
        slot_id: booking.slot_id
      });

      // 2. Tạo thanh toán
      await api.post('/payments', {
        schedule_id: schedRes.data.schedule.id,
        method: booking.method
      });

      alert('Đặt lịch thành công!');
      navigate('/user/appointments');

    } catch (err) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const selectedVehicle = vehicles.find(v => v.id == booking.vehicle_id);
  const selectedCenter = centers.find(c => c.id == booking.center_id);
  const selectedSlot = slots.find(s => s.id == booking.slot_id);

  if (vehicles.length === 0) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
        <h3>Bạn chưa có phương tiện nào!</h3>
        <p>Vui lòng thêm phương tiện trước khi đặt lịch.</p>
        <button className="btn btn-primary mt-4" onClick={() => navigate('/user/vehicles')}>Thêm phương tiện</button>
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ padding: '2rem' }}>
      <h2 style={{ marginBottom: '2rem' }}>Đặt lịch đăng kiểm trực tuyến</h2>

      {/* Progress */}
      <div className="flex items-center gap-4 mb-8" style={{ color: 'var(--text-muted)' }}>
        <span style={{ color: step >= 1 ? 'var(--primary-accent)' : '', fontWeight: step >= 1 ? 600 : 400 }}>1. Xe & Trung tâm</span>
        <ChevronRight size={16} />
        <span style={{ color: step >= 2 ? 'var(--primary-accent)' : '', fontWeight: step >= 2 ? 600 : 400 }}>2. Thời gian</span>
        <ChevronRight size={16} />
        <span style={{ color: step >= 3 ? 'var(--primary-accent)' : '', fontWeight: step >= 3 ? 600 : 400 }}>3. Xác nhận & Thanh toán</span>
      </div>

      {step === 1 && (
        <div className="animate-fade-in flex flex-col gap-6">
          <div className="input-group">
            <label className="input-label">Chọn xe cần đăng kiểm</label>
            <div className="grid grid-cols-2 gap-4">
              {vehicles.map(v => (
                <div 
                  key={v.id} 
                  onClick={() => setBooking({...booking, vehicle_id: v.id})}
                  style={{ 
                    border: `2px solid ${booking.vehicle_id == v.id ? 'var(--primary-accent)' : 'var(--border-color)'}`,
                    borderRadius: 'var(--radius-md)', padding: '1rem', cursor: 'pointer', background: 'rgba(255,255,255,0.02)'
                  }}
                >
                  <h4 style={{ margin: 0, color: booking.vehicle_id == v.id ? 'var(--primary-accent)' : 'inherit' }}>{v.plate_number}</h4>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{v.vehicleType?.name}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Chọn trung tâm đăng kiểm</label>
            <div className="grid grid-cols-2 gap-4">
              {centers.map(c => (
                <div 
                  key={c.id} 
                  onClick={() => setBooking({...booking, center_id: c.id})}
                  style={{ 
                    border: `2px solid ${booking.center_id == c.id ? 'var(--primary-accent)' : 'var(--border-color)'}`,
                    borderRadius: 'var(--radius-md)', padding: '1rem', cursor: 'pointer', background: 'rgba(255,255,255,0.02)'
                  }}
                >
                  <div className="flex gap-2 items-center mb-2">
                    <Building2 size={16} color={booking.center_id == c.id ? 'var(--primary-accent)' : 'currentColor'} />
                    <h4 style={{ margin: 0, color: booking.center_id == c.id ? 'var(--primary-accent)' : 'inherit' }}>{c.name}</h4>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{c.address}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end mt-4">
            <button 
              className="btn btn-primary" 
              disabled={!booking.vehicle_id || !booking.center_id}
              onClick={() => setStep(2)}
            >
              Tiếp tục <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="animate-fade-in flex flex-col gap-6">
          <div className="input-group" style={{ maxWidth: '300px' }}>
            <label className="input-label">Chọn ngày</label>
            <input 
              type="date" className="input-field" 
              value={booking.date} 
              min={new Date().toISOString().split('T')[0]}
              onChange={e => setBooking({...booking, date: e.target.value})} 
            />
          </div>

          <div>
            <label className="input-label mb-2">Chọn khung giờ</label>
            {slots.length === 0 ? (
              <p style={{ color: 'var(--warning)' }}>Không có khung giờ nào trống trong ngày này. Vui lòng chọn ngày khác.</p>
            ) : (
              <div className="grid grid-cols-4 gap-4">
                {slots.map(s => {
                  const isFull = s.booked_count >= s.max_capacity;
                  const timeStr = new Date(s.slot_time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
                  return (
                    <div 
                      key={s.id} 
                      onClick={() => !isFull && setBooking({...booking, slot_id: s.id})}
                      style={{ 
                        border: `2px solid ${booking.slot_id == s.id ? 'var(--primary-accent)' : 'var(--border-color)'}`,
                        borderRadius: 'var(--radius-md)', padding: '1rem', textAlign: 'center',
                        cursor: isFull ? 'not-allowed' : 'pointer',
                        background: isFull ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.02)',
                        opacity: isFull ? 0.5 : 1
                      }}
                    >
                      <h4 style={{ margin: 0 }}>{timeStr}</h4>
                      <p style={{ margin: 0, fontSize: '0.75rem', marginTop: '0.25rem', color: isFull ? 'var(--danger)' : 'var(--success)' }}>
                        {isFull ? 'Hết chỗ' : `Còn ${s.max_capacity - s.booked_count} chỗ`}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex justify-between mt-4">
            <button className="btn btn-secondary" onClick={() => setStep(1)}>Quay lại</button>
            <button 
              className="btn btn-primary" 
              disabled={!booking.slot_id}
              onClick={() => setStep(3)}
            >
              Tiếp tục <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="animate-fade-in flex flex-col gap-6">
          <div className="glass-card" style={{ background: 'rgba(59, 130, 246, 0.05)' }}>
            <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1rem' }}>Thông tin lịch hẹn</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-muted mb-1" style={{ fontSize: '0.875rem' }}>Biển số xe</p>
                <h4 style={{ color: 'var(--primary-accent)' }}>{selectedVehicle?.plate_number}</h4>
              </div>
              <div>
                <p className="text-muted mb-1" style={{ fontSize: '0.875rem' }}>Loại xe</p>
                <h4>{selectedVehicle?.vehicleType?.name}</h4>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <p className="text-muted mb-1" style={{ fontSize: '0.875rem' }}>Trung tâm</p>
                <h4>{selectedCenter?.name}</h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{selectedCenter?.address}</p>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <p className="text-muted mb-1" style={{ fontSize: '0.875rem' }}>Thời gian</p>
                <h4>{new Date(selectedSlot?.slot_time).toLocaleString('vi-VN')}</h4>
              </div>
            </div>
            
            <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px dashed var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p style={{ margin: 0, fontSize: '1.125rem' }}>Phí đăng kiểm tạm tính:</p>
              <h2 style={{ margin: 0, color: 'var(--warning)' }}>
                {parseInt(selectedVehicle?.vehicleType?.price?.price || 340000).toLocaleString('vi-VN')} VNĐ
              </h2>
            </div>
          </div>

          <div>
            <h4 className="mb-4">Phương thức thanh toán</h4>
            <div className="flex gap-4">
              <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', border: `2px solid ${booking.method === 'VNPAY' ? 'var(--primary-accent)' : 'var(--border-color)'}`, borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
                <input type="radio" value="VNPAY" checked={booking.method === 'VNPAY'} onChange={e => setBooking({...booking, method: e.target.value})} />
                <CreditCard /> <span>VNPAY / Thẻ ngân hàng</span>
              </label>
              <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', border: `2px solid ${booking.method === 'CASH' ? 'var(--primary-accent)' : 'var(--border-color)'}`, borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
                <input type="radio" value="CASH" checked={booking.method === 'CASH'} onChange={e => setBooking({...booking, method: e.target.value})} />
                <Building2 /> <span>Trả tiền mặt tại trung tâm</span>
              </label>
            </div>
          </div>

          <div className="flex justify-between mt-4">
            <button className="btn btn-secondary" onClick={() => setStep(2)}>Quay lại</button>
            <button className="btn btn-primary" onClick={handleBook}>
              Xác Nhận Đặt Lịch
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookAppointment;
