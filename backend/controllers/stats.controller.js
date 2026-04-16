const { Op } = require('sequelize');
const sequelize = require('../config/db');
const { Schedule, InspectionResult, Vehicle, InspectionCenter, VehicleType, Payment, User } = require('../models');

// Dashboard stats (Admin)
exports.getDashboardStats = async (req, res) => {
  try {
    // Total vehicles
    const totalVehicles = await Vehicle.count();

    // Total active schedules
    const totalSchedules = await Schedule.count({ where: { status: 'BOOKED' } });

    // Total inspections completed
    const totalCompleted = await InspectionResult.count();

    // Pass/Fail counts
    const passCount = await InspectionResult.count({ where: { result: 'PASS' } });
    const failCount = await InspectionResult.count({ where: { result: 'FAIL' } });

    // Total users
    const totalUsers = await User.count({ where: { role: 'USER', deleted_at: null } });

    // Revenue
    const revenue = await Payment.sum('amount', { where: { status: 'SUCCESS' } });

    // Today's schedules
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const todaySchedules = await Schedule.count({
      where: {
        appointment_time: { [Op.between]: [today, tomorrow] },
        status: 'BOOKED'
      }
    });

    // Expired vehicles
    const expiredVehicles = await Vehicle.count({ where: { status: 'EXPIRED' } });

    res.json({
      stats: {
        totalVehicles,
        totalSchedules,
        totalCompleted,
        passCount,
        failCount,
        passRate: totalCompleted > 0 ? ((passCount / totalCompleted) * 100).toFixed(1) : 0,
        totalUsers,
        revenue: revenue || 0,
        todaySchedules,
        expiredVehicles
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Stats by center
exports.getCenterStats = async (req, res) => {
  try {
    const centers = await InspectionCenter.findAll();
    const centerStats = [];

    for (const center of centers) {
      const totalSchedules = await Schedule.count({ where: { center_id: center.id } });
      const completedSchedules = await Schedule.count({ where: { center_id: center.id, status: 'COMPLETED' } });

      const scheduleIds = (await Schedule.findAll({
        where: { center_id: center.id },
        attributes: ['id']
      })).map(s => s.id);

      const passCount = await InspectionResult.count({
        where: { schedule_id: { [Op.in]: scheduleIds }, result: 'PASS' }
      });
      const failCount = await InspectionResult.count({
        where: { schedule_id: { [Op.in]: scheduleIds }, result: 'FAIL' }
      });

      centerStats.push({
        center: { id: center.id, name: center.name, address: center.address },
        totalSchedules,
        completedSchedules,
        passCount,
        failCount,
        passRate: (passCount + failCount) > 0 ? ((passCount / (passCount + failCount)) * 100).toFixed(1) : 0
      });
    }

    res.json({ centerStats });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};

// Monthly stats
exports.getMonthlyStats = async (req, res) => {
  try {
    const year = req.query.year || new Date().getFullYear();
    const monthlyData = [];

    for (let month = 1; month <= 12; month++) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);

      const completed = await Schedule.count({
        where: {
          appointment_time: { [Op.between]: [startDate, endDate] },
          status: 'COMPLETED'
        }
      });

      const scheduleIds = (await Schedule.findAll({
        where: {
          appointment_time: { [Op.between]: [startDate, endDate] }
        },
        attributes: ['id']
      })).map(s => s.id);

      const pass = await InspectionResult.count({
        where: { schedule_id: { [Op.in]: scheduleIds }, result: 'PASS' }
      });
      const fail = await InspectionResult.count({
        where: { schedule_id: { [Op.in]: scheduleIds }, result: 'FAIL' }
      });

      const revenue = await Payment.sum('amount', {
        where: {
          schedule_id: { [Op.in]: scheduleIds },
          status: 'SUCCESS'
        }
      });

      monthlyData.push({
        month,
        completed,
        pass,
        fail,
        revenue: revenue || 0
      });
    }

    res.json({ year, monthlyData });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server', error: error.message });
  }
};
