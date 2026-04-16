const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const TimeSlot = sequelize.define('TimeSlot', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  center_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  slot_time: {
    type: DataTypes.DATE,
    allowNull: true
  },
  max_capacity: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  booked_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'time_slots',
  timestamps: false
});

module.exports = TimeSlot;
