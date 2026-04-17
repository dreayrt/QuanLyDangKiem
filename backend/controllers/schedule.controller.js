const { Op } = require('sequelize');
const { Schedule, Vehicle, InspectionCenter, TimeSlot, VehicleType, Payment, InspectionResult, User } = require('../models');

// Book appointment
exports.bookAppointment = async (req, res) => {
  try {
    const { vehicle_id, center_id, slot_id } = req.body;

    // Check vehicle ownership
    const vehicle = await Vehicle.findOne({
      where: { id: vehicle_id, user_id: req.user.id }
    });
    if (!vehicle) {
      return res.status(404).json({ message: 'Không tìm thấy phương tiện' });
    }

    // Check if vehicle already has an active booking
    const existingBooking = await Schedule.findOne({
      where: { vehicle_id, status: 'BOOKED' }
    });
    if (existingBooking) {
      return res.status(400).json({ message: 'Phương tiện này đã có lịch hẹn đang chờ' });
    }

    // Check time slot availability
    const slot = await TimeSlot.findByPk(slot_id);
    if (!slot) {
      return res.status(404).json({ message: 'Không tìm thấy slot thời gian' });
    }
    if (slot.booked_count >= slot.max_capacity) {
      return res.status(400).json({ message: 'Slot này đã hết chỗ' });
    }

    // Check not in the past
    if (new Date(slot.slot_time) < new Date()) {
      return res.status(400).json({ message: 'Không thể đặt lịch trong quá khứ' });
    }

    // Check if there's an existing CANCELLED schedule for the same vehicle + appointment_time
    // This handles the UNIQUE(vehicle_id, appointment_time) constraint when rebooking
    const cancelledSchedule = await Schedule.findOne({
      where: {
        vehicle_id,
        appointment_time: slot.slot_time,
        status: 'CANCELLED'
      }
    });

    let schedule;
    if (cancelledSchedule) {
      // Reactivate the cancelled schedule (update instead of create to avoid UNIQUE violation)
      await cancelledSchedule.update({
        center_id,
        slot_id,
        status: 'BOOKED'
      });
      schedule = cancelledSchedule;
    } else {
      // Create new schedule
      schedule = await Schedule.create({
        vehicle_id,
        center_id,
        slot_id,
        appointment_time: slot.slot_time,
        status: 'BOOKED'
      });
    }

    // Increment booked count
    await slot.update({ booked_count: slot.booked_count + 1 });

    const result = await Schedule.findByPk(schedule.id, {
      include: [
        { model: Vehicle, as: 'vehicle', include: [{ model: VehicleType, as: 'vehicleType' }] },
        { model: InspectionCenter, as: 'center' },
        { model: TimeSlot, as: 'timeSlot' }
      ]
    });

    res.status(201).json({ message: 'Đặt lịch thành công', schedule: result });
  } catch (error) {
    console.error('bookAppointment error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Get my schedules
exports.getMySchedules = async (req, res) => {
  try {
    const vehicles = await Vehicle.findAll({
      where: { user_id: req.user.id },
      attributes: ['id']
    });
    const vehicleIds = vehicles.map(v => v.id);

    const schedules = await Schedule.findAll({
      where: { vehicle_id: { [Op.in]: vehicleIds } },
      include: [
        { model: Vehicle, as: 'vehicle', include: [{ model: VehicleType, as: 'vehicleType' }] },
        { model: InspectionCenter, as: 'center' },
        { model: TimeSlot, as: 'timeSlot' },
        { model: Payment, as: 'payment' },
        { model: InspectionResult, as: 'inspectionResult', include: [{ model: User, as: 'staff', attributes: ['id', 'name'] }] }
      ],
      order: [['appointment_time', 'DESC']]
    });

    res.json({ schedules });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Cancel schedule
exports.cancelSchedule = async (req, res) => {
  try {
    const schedule = await Schedule.findByPk(req.params.id, {
      attributes: ['id', 'status', 'appointment_time', 'created_at'],
      include: [
        { model: Vehicle, as: 'vehicle' },
        { model: Payment, as: 'payment' }
      ]
    });

    if (!schedule) {
      return res.status(404).json({ message: 'Không tìm thấy lịch hẹn' });
    }

    if (schedule.vehicle.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Không có quyền' });
    }

    if (schedule.status !== 'BOOKED') {
      return res.status(400).json({ message: 'Chỉ có thể hủy lịch đang ở trạng thái BOOKED' });
    }

    // Không cho phép hủy lịch nếu đã đến hoặc quá giờ hẹn
    if (new Date() >= new Date(schedule.appointment_time)) {
      return res.status(400).json({ message: 'Không thể hủy lịch vì đã đến hoặc quá giờ hẹn' });
    }

    await schedule.update({ status: 'CANCELLED' });

    // Delete associated payment and payment history so rebooking can create new ones
    if (schedule.payment) {
      const { PaymentHistory } = require('../models');
      await PaymentHistory.destroy({ where: { payment_id: schedule.payment.id } });
      await schedule.payment.destroy();
    }

    // Decrease booked count
    const slot = await TimeSlot.findByPk(schedule.slot_id);
    if (slot && slot.booked_count > 0) {
      await slot.update({ booked_count: slot.booked_count - 1 });
    }

    res.json({ message: 'Hủy lịch thành công' });
  } catch (error) {
    console.error('cancelSchedule error:', error);
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Get all schedules (Staff/Admin)
exports.getAllSchedules = async (req, res) => {
  try {
    const { date, status, center_id } = req.query;
    const where = {};

    if (status) where.status = status;
    if (center_id) where.center_id = center_id;
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      where.appointment_time = { [Op.between]: [startOfDay, endOfDay] };
    }

    const schedules = await Schedule.findAll({
      where,
      include: [
        { model: Vehicle, as: 'vehicle', include: [
          { model: VehicleType, as: 'vehicleType' },
          { model: User, as: 'owner', attributes: ['id', 'name', 'email', 'phone'] }
        ]},
        { model: InspectionCenter, as: 'center' },
        { model: TimeSlot, as: 'timeSlot' },
        { model: Payment, as: 'payment' },
        { model: InspectionResult, as: 'inspectionResult', include: [{ model: User, as: 'staff', attributes: ['id', 'name'] }] }
      ],
      order: [['appointment_time', 'ASC']]
    });

    res.json({ schedules });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};
