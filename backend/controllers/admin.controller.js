const bcrypt = require('bcryptjs');
const { User, VehicleType, Price } = require('../models');

// Get all users (Admin)
exports.getUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const where = { deleted_at: null };
    if (role) where.role = role;

    const users = await User.findAll({
      where,
      attributes: { exclude: ['password'] },
      order: [['created_at', 'DESC']]
    });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Create user (Admin)
exports.createUser = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: 'Email đã tồn tại' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name, email, phone, password: hashedPassword, role
    });

    res.status(201).json({
      message: 'Tạo tài khoản thành công',
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Update user (Admin)
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy user' });
    }

    const { name, email, phone, role, password } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (phone) updateData.phone = phone;
    if (role) updateData.role = role;
    if (password) updateData.password = await bcrypt.hash(password, 10);

    await user.update(updateData);
    res.json({
      message: 'Cập nhật thành công',
      user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Soft delete user (Admin)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy user' });
    }
    if (user.role === 'ADMIN') {
      return res.status(400).json({ message: 'Không thể xóa tài khoản Admin' });
    }
    await user.update({ deleted_at: new Date() });
    res.json({ message: 'Xóa tài khoản thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// ---- Vehicle Type Management ----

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

exports.createVehicleType = async (req, res) => {
  try {
    const { name, inspection_cycle_months, price } = req.body;
    const type = await VehicleType.create({ name, inspection_cycle_months });
    if (price) {
      await Price.create({ vehicle_type_id: type.id, price });
    }
    const result = await VehicleType.findByPk(type.id, {
      include: [{ model: Price, as: 'price' }]
    });
    res.status(201).json({ message: 'Tạo loại xe thành công', vehicleType: result });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.updateVehicleType = async (req, res) => {
  try {
    const type = await VehicleType.findByPk(req.params.id);
    if (!type) {
      return res.status(404).json({ message: 'Không tìm thấy loại xe' });
    }

    const { name, inspection_cycle_months, price } = req.body;
    if (name) type.name = name;
    if (inspection_cycle_months) type.inspection_cycle_months = inspection_cycle_months;
    await type.save();

    if (price !== undefined) {
      const existingPrice = await Price.findOne({ where: { vehicle_type_id: type.id } });
      if (existingPrice) {
        await existingPrice.update({ price });
      } else {
        await Price.create({ vehicle_type_id: type.id, price });
      }
    }

    const result = await VehicleType.findByPk(type.id, {
      include: [{ model: Price, as: 'price' }]
    });
    res.json({ message: 'Cập nhật thành công', vehicleType: result });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

exports.deleteVehicleType = async (req, res) => {
  try {
    const type = await VehicleType.findByPk(req.params.id);
    if (!type) {
      return res.status(404).json({ message: 'Không tìm thấy loại xe' });
    }
    await type.destroy();
    res.json({ message: 'Xóa loại xe thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};
