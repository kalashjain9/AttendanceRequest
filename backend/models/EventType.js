const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/sequelize');

class EventType extends Model {}

EventType.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
}, {
  sequelize,
  modelName: 'EventType',
  tableName: 'event_types',
  timestamps: true,
});

module.exports = EventType;
