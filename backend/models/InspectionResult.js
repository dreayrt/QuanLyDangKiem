const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const InspectionResult = sequelize.define('InspectionResult', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  schedule_id: {
    type: DataTypes.INTEGER,
    unique: true,
    allowNull: true
  },
  staff_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  result: {
    type: DataTypes.ENUM('PASS', 'FAIL'),
    allowNull: true
  },
  next_inspection_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'inspection_results',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

module.exports = InspectionResult;
