const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Schedule = sequelize.define('Schedule', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  vehicle_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  center_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  slot_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  appointment_time: {
    type: DataTypes.DATE,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('BOOKED', 'CANCELLED', 'COMPLETED', 'LATE', 'NO_SHOW'),
    defaultValue: 'BOOKED'
  }
}, {
  tableName: 'schedules',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

module.exports = Schedule;
