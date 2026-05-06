const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/sequelize');

class AnalyticsLog extends Model {}

AnalyticsLog.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  requestId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
  },
  approvalTime: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  statusChangeHistory: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: [],
  },
}, {
  sequelize,
  modelName: 'AnalyticsLog',
  tableName: 'analytics_logs',
  timestamps: true,
});

module.exports = AnalyticsLog;
