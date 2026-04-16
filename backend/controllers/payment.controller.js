const { Payment, PaymentHistory, Schedule, Vehicle, VehicleType, Price } = require('../models');

// Create payment for a schedule
exports.createPayment = async (req, res) => {
  try {
    const { schedule_id, method } = req.body;

    const schedule = await Schedule.findByPk(schedule_id, {
      include: [
        { model: Vehicle, as: 'vehicle', include: [{ model: VehicleType, as: 'vehicleType', include: [{ model: Price, as: 'price' }] }] },
        { model: Payment, as: 'payment' }
      ]
    });

    if (!schedule) {
      return res.status(404).json({ message: 'Không tìm thấy lịch hẹn' });
    }

    if (schedule.payment) {
      return res.status(400).json({ message: 'Lịch hẹn đã có thanh toán' });
    }

    // Get price from vehicle type
    const amount = schedule.vehicle.vehicleType?.price?.price || 340000;

    // Generate transaction code
    const transaction_code = `TXN${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    const payment = await Payment.create({
      schedule_id,
      amount,
      method,
      status: method === 'CASH' ? 'PENDING' : 'PENDING',
      transaction_code,
      currency: 'VND'
    });

    // Create payment history entry
    await PaymentHistory.create({
      payment_id: payment.id,
      status: 'PENDING',
      note: `Tạo thanh toán qua ${method}`
    });

    res.status(201).json({ message: 'Tạo thanh toán thành công', payment });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Confirm payment (Staff - for CASH; simulate online for others)
exports.confirmPayment = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Không tìm thấy thanh toán' });
    }

    if (payment.status === 'SUCCESS') {
      return res.status(400).json({ message: 'Thanh toán đã được xác nhận' });
    }

    await payment.update({
      status: 'SUCCESS',
      paid_at: new Date()
    });

    await PaymentHistory.create({
      payment_id: payment.id,
      status: 'SUCCESS',
      note: req.body.note || 'Xác nhận thanh toán thành công'
    });

    res.json({ message: 'Xác nhận thanh toán thành công', payment });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Simulate online payment callback
exports.onlinePaymentCallback = async (req, res) => {
  try {
    const { transaction_code, status } = req.body;
    
    const payment = await Payment.findOne({ where: { transaction_code } });
    if (!payment) {
      return res.status(404).json({ message: 'Không tìm thấy giao dịch' });
    }

    const newStatus = status === 'success' ? 'SUCCESS' : 'FAILED';
    await payment.update({
      status: newStatus,
      paid_at: newStatus === 'SUCCESS' ? new Date() : null
    });

    await PaymentHistory.create({
      payment_id: payment.id,
      status: newStatus,
      note: `Thanh toán online: ${newStatus}`
    });

    res.json({ message: 'Cập nhật trạng thái thanh toán', payment });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Get payment by schedule
exports.getPaymentBySchedule = async (req, res) => {
  try {
    const payment = await Payment.findOne({
      where: { schedule_id: req.params.scheduleId },
      include: [{ model: PaymentHistory, as: 'history', order: [['created_at', 'DESC']] }]
    });
    res.json({ payment });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Get my payments (User)
exports.getMyPayments = async (req, res) => {
  try {
    const { Vehicle: VehicleModel } = require('../models');
    const vehicles = await VehicleModel.findAll({
      where: { user_id: req.user.id },
      attributes: ['id']
    });
    const vehicleIds = vehicles.map(v => v.id);

    const schedules = await Schedule.findAll({
      where: { vehicle_id: { [require('sequelize').Op.in]: vehicleIds } },
      attributes: ['id']
    });
    const scheduleIds = schedules.map(s => s.id);

    const payments = await Payment.findAll({
      where: { schedule_id: { [require('sequelize').Op.in]: scheduleIds } },
      include: [
        { model: Schedule, as: 'schedule', include: [
          { model: Vehicle, as: 'vehicle' },
          { model: require('../models/InspectionCenter'), as: 'center' }
        ]},
        { model: PaymentHistory, as: 'history' }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({ payments });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};
