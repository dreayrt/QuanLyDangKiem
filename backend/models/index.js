const User = require('./User');
const VehicleType = require('./VehicleType');
const Price = require('./Price');
const Vehicle = require('./Vehicle');
const InspectionCenter = require('./InspectionCenter');
const TimeSlot = require('./TimeSlot');
const Schedule = require('./Schedule');
const InspectionResult = require('./InspectionResult');
const Notification = require('./Notification');
const Payment = require('./Payment');
const PaymentHistory = require('./PaymentHistory');

// User <-> Vehicle
User.hasMany(Vehicle, { foreignKey: 'user_id', as: 'vehicles' });
Vehicle.belongsTo(User, { foreignKey: 'user_id', as: 'owner' });

// VehicleType <-> Price
VehicleType.hasOne(Price, { foreignKey: 'vehicle_type_id', as: 'price' });
Price.belongsTo(VehicleType, { foreignKey: 'vehicle_type_id', as: 'vehicleType' });

// VehicleType <-> Vehicle
VehicleType.hasMany(Vehicle, { foreignKey: 'vehicle_type_id', as: 'vehicles' });
Vehicle.belongsTo(VehicleType, { foreignKey: 'vehicle_type_id', as: 'vehicleType' });

// InspectionCenter <-> TimeSlot
InspectionCenter.hasMany(TimeSlot, { foreignKey: 'center_id', as: 'timeSlots' });
TimeSlot.belongsTo(InspectionCenter, { foreignKey: 'center_id', as: 'center' });

// Schedule associations
Vehicle.hasMany(Schedule, { foreignKey: 'vehicle_id', as: 'schedules' });
Schedule.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' });

InspectionCenter.hasMany(Schedule, { foreignKey: 'center_id', as: 'schedules' });
Schedule.belongsTo(InspectionCenter, { foreignKey: 'center_id', as: 'center' });

TimeSlot.hasMany(Schedule, { foreignKey: 'slot_id', as: 'schedules' });
Schedule.belongsTo(TimeSlot, { foreignKey: 'slot_id', as: 'timeSlot' });

// Schedule <-> InspectionResult
Schedule.hasOne(InspectionResult, { foreignKey: 'schedule_id', as: 'inspectionResult' });
InspectionResult.belongsTo(Schedule, { foreignKey: 'schedule_id', as: 'schedule' });

// InspectionResult <-> Staff (User)
User.hasMany(InspectionResult, { foreignKey: 'staff_id', as: 'inspections' });
InspectionResult.belongsTo(User, { foreignKey: 'staff_id', as: 'staff' });

// Schedule <-> Payment
Schedule.hasOne(Payment, { foreignKey: 'schedule_id', as: 'payment' });
Payment.belongsTo(Schedule, { foreignKey: 'schedule_id', as: 'schedule' });

// Payment <-> PaymentHistory
Payment.hasMany(PaymentHistory, { foreignKey: 'payment_id', as: 'history' });
PaymentHistory.belongsTo(Payment, { foreignKey: 'payment_id', as: 'payment' });

// Notification associations
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Vehicle.hasMany(Notification, { foreignKey: 'vehicle_id', as: 'notifications' });
Notification.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' });

module.exports = {
  User,
  VehicleType,
  Price,
  Vehicle,
  InspectionCenter,
  TimeSlot,
  Schedule,
  InspectionResult,
  Notification,
  Payment,
  PaymentHistory
};
