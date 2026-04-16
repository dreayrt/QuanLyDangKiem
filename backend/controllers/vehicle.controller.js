const { Vehicle, VehicleType, Price, Schedule } = require('../models');

// Get all vehicles of current user
exports.getMyVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.findAll({
      where: { user_id: req.user.id },
      include: [
        { model: VehicleType, as: 'vehicleType', include: [{ model: Price, as: 'price' }] }
      ],
      order: [['id', 'DESC']]
    });
    res.json({ vehicles });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Get single vehicle
exports.getVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({
      where: { id: req.params.id, user_id: req.user.id },
      include: [
        { model: VehicleType, as: 'vehicleType', include: [{ model: Price, as: 'price' }] }
      ]
    });
    if (!vehicle) {
      return res.status(404).json({ message: 'Không tìm thấy phương tiện' });
    }
    res.json({ vehicle });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Create vehicle
exports.createVehicle = async (req, res) => {
  try {
    const { plate_number, vehicle_type_id, manufacture_year, last_inspection_date } = req.body;

    // Check duplicate plate
    const existing = await Vehicle.findOne({ where: { plate_number } });
    if (existing) {
      return res.status(400).json({ message: 'Biển số xe đã tồn tại trong hệ thống' });
    }

    // Get inspection cycle
    const vehicleType = await VehicleType.findByPk(vehicle_type_id);
    if (!vehicleType) {
      return res.status(400).json({ message: 'Loại xe không hợp lệ' });
    }

    // Calculate next inspection date
    let next_inspection_date = null;
    if (last_inspection_date) {
      const nextDate = new Date(last_inspection_date);
      nextDate.setMonth(nextDate.getMonth() + vehicleType.inspection_cycle_months);
      next_inspection_date = nextDate.toISOString().split('T')[0];
    }

    // Determine status
    const status = next_inspection_date && new Date(next_inspection_date) < new Date() ? 'EXPIRED' : 'ACTIVE';

    const vehicle = await Vehicle.create({
      user_id: req.user.id,
      plate_number,
      vehicle_type_id,
      manufacture_year,
      last_inspection_date,
      next_inspection_date,
      status
    });

    const result = await Vehicle.findByPk(vehicle.id, {
      include: [{ model: VehicleType, as: 'vehicleType', include: [{ model: Price, as: 'price' }] }]
    });

    res.status(201).json({ message: 'Thêm phương tiện thành công', vehicle: result });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Update vehicle
exports.updateVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({
      where: { id: req.params.id, user_id: req.user.id }
    });
    if (!vehicle) {
      return res.status(404).json({ message: 'Không tìm thấy phương tiện' });
    }

    const { plate_number, vehicle_type_id, manufacture_year, last_inspection_date } = req.body;

    // Check duplicate plate if changed
    if (plate_number && plate_number !== vehicle.plate_number) {
      const existing = await Vehicle.findOne({ where: { plate_number } });
      if (existing) {
        return res.status(400).json({ message: 'Biển số xe đã tồn tại' });
      }
    }

    // Recalculate next_inspection_date if needed
    let next_inspection_date = vehicle.next_inspection_date;
    const typeId = vehicle_type_id || vehicle.vehicle_type_id;
    const lastDate = last_inspection_date || vehicle.last_inspection_date;
    
    if (vehicle_type_id || last_inspection_date) {
      const vehicleType = await VehicleType.findByPk(typeId);
      if (lastDate && vehicleType) {
        const nextDate = new Date(lastDate);
        nextDate.setMonth(nextDate.getMonth() + vehicleType.inspection_cycle_months);
        next_inspection_date = nextDate.toISOString().split('T')[0];
      }
    }

    const status = next_inspection_date && new Date(next_inspection_date) < new Date() ? 'EXPIRED' : 'ACTIVE';

    await vehicle.update({
      plate_number: plate_number || vehicle.plate_number,
      vehicle_type_id: typeId,
      manufacture_year: manufacture_year || vehicle.manufacture_year,
      last_inspection_date: lastDate,
      next_inspection_date,
      status
    });

    const result = await Vehicle.findByPk(vehicle.id, {
      include: [{ model: VehicleType, as: 'vehicleType', include: [{ model: Price, as: 'price' }] }]
    });

    res.json({ message: 'Cập nhật thành công', vehicle: result });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Delete vehicle
exports.deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findOne({
      where: { id: req.params.id, user_id: req.user.id }
    });
    if (!vehicle) {
      return res.status(404).json({ message: 'Không tìm thấy phương tiện' });
    }

    // Check if vehicle has active schedules
    const activeSchedule = await Schedule.findOne({
      where: { vehicle_id: vehicle.id, status: 'BOOKED' }
    });
    if (activeSchedule) {
      return res.status(400).json({ message: 'Không thể xóa xe đang có lịch hẹn' });
    }

    await vehicle.destroy();
    res.json({ message: 'Xóa phương tiện thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Get all vehicle types
exports.getVehicleTypes = async (req, res) => {
  try {
    const types = await VehicleType.findAll({
      include: [{ model: Price, as: 'price' }]
    });
    res.json({ vehicleTypes: types });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};
