const cron = require('node-cron');
const { Op } = require('sequelize');
const { Vehicle, Notification, User } = require('../models');

const startScheduler = () => {
  // cron.schedule('0 8 * * *', async () => { ... } // Chạy mỗi ngày vào đúng 8 giờ 00 phút sáng
  // Run every minute for testing (Chạy 1 phút 1 lần để test)
  cron.schedule('* * * * *', async () => {
    console.log('[Scheduler] Checking vehicles for inspection reminders...');
    
    try {
      const today = new Date();
      const reminderDays = [7, 15, 30];

      for (const days of reminderDays) {
        const targetDate = new Date(today);
        targetDate.setDate(targetDate.getDate() + days);
        const targetDateStr = targetDate.toISOString().split('T')[0];

        // Find vehicles expiring on this target date
        const vehicles = await Vehicle.findAll({
          where: {
            next_inspection_date: targetDateStr,
            status: 'ACTIVE'
          },
          include: [{ model: User, as: 'owner' }]
        });

        for (const vehicle of vehicles) {
          // Check if notification already sent for this vehicle and this reminder
          const existing = await Notification.findOne({
            where: {
              vehicle_id: vehicle.id,
              type: 'REMINDER',
              message: { [Op.like]: `%${days} ngày%` },
              created_at: { [Op.gte]: new Date(today.setHours(0, 0, 0, 0)) }
            }
          });

          if (!existing) {
            await Notification.create({
              user_id: vehicle.user_id,
              vehicle_id: vehicle.id,
              message: `Xe ${vehicle.plate_number} sẽ hết hạn đăng kiểm sau ${days} ngày (ngày ${vehicle.next_inspection_date}). Vui lòng đặt lịch kiểm định.`,
              type: 'REMINDER',
              status: 'SENT'
            });
            console.log(`[Scheduler] Sent ${days}-day reminder for vehicle ${vehicle.plate_number}`);
          }
        }
      }

      // Check for expired vehicles and update status
      await Vehicle.update(
        { status: 'EXPIRED' },
        {
          where: {
            next_inspection_date: { [Op.lt]: today },
            status: 'ACTIVE'
          }
        }
      );

      console.log('[Scheduler] Reminder check completed.');
    } catch (error) {
      console.error('[Scheduler] Error:', error.message);
    }
  });

  console.log('[Scheduler] Inspection reminder scheduler started (runs daily at 8:00 AM)');
};

module.exports = startScheduler;
