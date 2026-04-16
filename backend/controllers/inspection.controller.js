const { InspectionResult, Schedule, Vehicle, VehicleType, User, Notification } = require('../models');

// Submit inspection result (Staff)
exports.submitResult = async (req, res) => {
  try {
    const { schedule_id, result, notes } = req.body;

    // Check schedule exists
    const schedule = await Schedule.findByPk(schedule_id, {
      include: [{ model: Vehicle, as: 'vehicle', include: [{ model: VehicleType, as: 'vehicleType' }] }]
    });
    if (!schedule) {
      return res.status(404).json({ message: 'Không tìm thấy lịch hẹn' });
    }

    if (schedule.status === 'CANCELLED') {
      return res.status(400).json({ message: 'Lịch hẹn đã bị hủy' });
    }

    // Check if already inspected
    const existing = await InspectionResult.findOne({ where: { schedule_id } });
    if (existing) {
      return res.status(400).json({ message: 'Lịch hẹn này đã có kết quả kiểm định' });
    }

    // Calculate next inspection date if PASS
    let next_inspection_date = null;
    if (result === 'PASS') {
      const today = new Date();
      const cycleMonths = schedule.vehicle.vehicleType.inspection_cycle_months;
      const nextDate = new Date(today);
      nextDate.setMonth(nextDate.getMonth() + cycleMonths);
      next_inspection_date = nextDate.toISOString().split('T')[0];

      // Update vehicle
      await schedule.vehicle.update({
        last_inspection_date: today.toISOString().split('T')[0],
        next_inspection_date,
        status: 'ACTIVE'
      });
    }

    const inspectionResult = await InspectionResult.create({
      schedule_id,
      staff_id: req.user.id,
      result,
      next_inspection_date,
      notes
    });

    // Update schedule status
    await schedule.update({ status: 'COMPLETED' });

    // Create notification for vehicle owner
    const resultText = result === 'PASS' ? 'ĐẠT' : 'KHÔNG ĐẠT';
    await Notification.create({
      user_id: schedule.vehicle.user_id,
      vehicle_id: schedule.vehicle.id,
      message: `Xe ${schedule.vehicle.plate_number} có kết quả kiểm định: ${resultText}. ${notes || ''}`,
      type: 'RESULT',
      status: 'SENT'
    });

    res.status(201).json({ message: 'Cập nhật kết quả thành công', inspectionResult });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Get inspection history for a vehicle
exports.getVehicleHistory = async (req, res) => {
  try {
    const { vehicleId } = req.params;
    
    const vehicle = await Vehicle.findByPk(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: 'Không tìm thấy phương tiện' });
    }

    // Check ownership for USER role
    if (req.user.role === 'USER' && vehicle.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Không có quyền' });
    }

    const schedules = await Schedule.findAll({
      where: { vehicle_id: vehicleId, status: 'COMPLETED' },
      include: [
        { model: InspectionResult, as: 'inspectionResult', include: [{ model: User, as: 'staff', attributes: ['id', 'name'] }] },
        { model: require('../models/InspectionCenter'), as: 'center' }
      ],
      order: [['appointment_time', 'DESC']]
    });

    res.json({ history: schedules });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Get all results (Admin)
exports.getAllResults = async (req, res) => {
  try {
    const results = await InspectionResult.findAll({
      include: [
        { model: Schedule, as: 'schedule', include: [
          { model: Vehicle, as: 'vehicle', include: [{ model: VehicleType, as: 'vehicleType' }] },
          { model: require('../models/InspectionCenter'), as: 'center' }
        ]},
        { model: User, as: 'staff', attributes: ['id', 'name'] }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ results });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};
