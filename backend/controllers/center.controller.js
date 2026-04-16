const { InspectionCenter, TimeSlot } = require('../models');

// Get all centers
exports.getCenters = async (req, res) => {
  try {
    const centers = await InspectionCenter.findAll({
      order: [['name', 'ASC']]
    });
    res.json({ centers });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Get single center
exports.getCenter = async (req, res) => {
  try {
    const center = await InspectionCenter.findByPk(req.params.id);
    if (!center) {
      return res.status(404).json({ message: 'Không tìm thấy trung tâm' });
    }
    res.json({ center });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Create center (Admin)
exports.createCenter = async (req, res) => {
  try {
    const { name, address, working_hours } = req.body;
    const center = await InspectionCenter.create({ name, address, working_hours });
    res.status(201).json({ message: 'Tạo trung tâm thành công', center });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Update center (Admin)
exports.updateCenter = async (req, res) => {
  try {
    const center = await InspectionCenter.findByPk(req.params.id);
    if (!center) {
      return res.status(404).json({ message: 'Không tìm thấy trung tâm' });
    }
    await center.update(req.body);
    res.json({ message: 'Cập nhật thành công', center });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Delete center (Admin)
exports.deleteCenter = async (req, res) => {
  try {
    const center = await InspectionCenter.findByPk(req.params.id);
    if (!center) {
      return res.status(404).json({ message: 'Không tìm thấy trung tâm' });
    }
    await center.destroy();
    res.json({ message: 'Xóa trung tâm thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Get available time slots for a center on a date
exports.getTimeSlots = async (req, res) => {
  try {
    const { centerId } = req.params;
    const { date } = req.query;

    const where = { center_id: centerId };
    if (date) {
      const { Op } = require('sequelize');
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      where.slot_time = { [Op.between]: [startOfDay, endOfDay] };
    }

    let slots = await TimeSlot.findAll({
      where,
      order: [['slot_time', 'ASC']]
    });

    // Auto-generate slots if none exist for this date and date is in the future
    if (slots.length === 0 && date) {
      const requestedDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (requestedDate >= today) {
        const center = await InspectionCenter.findByPk(centerId);
        if (center) {
          // Parse working_hours (e.g. "07:30 - 16:30" or "08:00 - 17:00")
          let startHour = 8, startMin = 0, endHour = 17, endMin = 0;
          if (center.working_hours) {
            const match = center.working_hours.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
            if (match) {
              startHour = parseInt(match[1]);
              startMin = parseInt(match[2]);
              endHour = parseInt(match[3]);
              endMin = parseInt(match[4]);
            }
          }

          // Generate hourly slots within working hours
          const slotsToCreate = [];
          for (let h = startHour; h < endHour; h++) {
            // Skip lunch break (12:00 - 13:00)
            if (h === 12) continue;

            const slotTime = new Date(date);
            slotTime.setHours(h, h === startHour ? startMin : 0, 0, 0);

            slotsToCreate.push({
              center_id: parseInt(centerId),
              slot_time: slotTime,
              max_capacity: 10,
              booked_count: 0
            });
          }

          if (slotsToCreate.length > 0) {
            await TimeSlot.bulkCreate(slotsToCreate, { ignoreDuplicates: true });

            // Re-fetch the newly created slots
            slots = await TimeSlot.findAll({
              where,
              order: [['slot_time', 'ASC']]
            });
          }
        }
      }
    }

    res.json({ timeSlots: slots });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Create time slots (Admin)
exports.createTimeSlot = async (req, res) => {
  try {
    const { center_id, slot_time, max_capacity } = req.body;
    const slot = await TimeSlot.create({ center_id, slot_time, max_capacity });
    res.status(201).json({ message: 'Tạo slot thành công', timeSlot: slot });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'Slot thời gian này đã tồn tại' });
    }
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Delete time slot (Admin)
exports.deleteTimeSlot = async (req, res) => {
  try {
    const { Schedule } = require('../models');
    const slot = await TimeSlot.findByPk(req.params.id);
    if (!slot) {
      return res.status(404).json({ message: 'Không tìm thấy slot' });
    }
    // Check actual active bookings instead of booked_count
    const activeBookings = await Schedule.count({
      where: { slot_id: slot.id, status: 'BOOKED' }
    });
    if (activeBookings > 0) {
      return res.status(400).json({ message: `Không thể xóa slot đang có ${activeBookings} lịch hẹn` });
    }
    await slot.destroy();
    res.json({ message: 'Xóa slot thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Update time slot (Admin)
exports.updateTimeSlot = async (req, res) => {
  try {
    const slot = await TimeSlot.findByPk(req.params.id);
    if (!slot) {
      return res.status(404).json({ message: 'Không tìm thấy slot' });
    }
    const { max_capacity, slot_time } = req.body;
    const updateData = {};
    if (max_capacity !== undefined) updateData.max_capacity = max_capacity;
    if (slot_time) updateData.slot_time = slot_time;

    await slot.update(updateData);
    res.json({ message: 'Cập nhật slot thành công', timeSlot: slot });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'Slot thời gian này đã tồn tại' });
    }
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Generate a full day of slots for a center (Admin)
exports.generateDaySlots = async (req, res) => {
  try {
    const { center_id, date, max_capacity = 10 } = req.body;

    if (!center_id || !date) {
      return res.status(400).json({ message: 'center_id và date là bắt buộc' });
    }

    const center = await InspectionCenter.findByPk(center_id);
    if (!center) {
      return res.status(404).json({ message: 'Không tìm thấy trung tâm' });
    }

    // Parse working_hours
    let startHour = 8, endHour = 17;
    if (center.working_hours) {
      const match = center.working_hours.match(/(\d{1,2}):\d{2}\s*-\s*(\d{1,2}):\d{2}/);
      if (match) {
        startHour = parseInt(match[1]);
        endHour = parseInt(match[2]);
      }
    }

    const slotsToCreate = [];
    for (let h = startHour; h < endHour; h++) {
      if (h === 12) continue; // Skip lunch
      const slotTime = new Date(date);
      slotTime.setHours(h, 0, 0, 0);
      slotsToCreate.push({
        center_id: parseInt(center_id),
        slot_time: slotTime,
        max_capacity: parseInt(max_capacity),
        booked_count: 0
      });
    }

    const created = await TimeSlot.bulkCreate(slotsToCreate, { ignoreDuplicates: true });

    // Re-fetch all slots for this date
    const { Op } = require('sequelize');
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const slots = await TimeSlot.findAll({
      where: {
        center_id,
        slot_time: { [Op.between]: [startOfDay, endOfDay] }
      },
      order: [['slot_time', 'ASC']]
    });

    res.status(201).json({ 
      message: `Tạo ${slotsToCreate.length} slot thành công`, 
      timeSlots: slots 
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};
