const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const InspectionCenter = sequelize.define('InspectionCenter', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  working_hours: {
    type: DataTypes.STRING(100),
    allowNull: true
  }
}, {
  tableName: 'inspection_centers',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

module.exports = InspectionCenter;
