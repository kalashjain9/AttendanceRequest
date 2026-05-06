const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/sequelize');

class Timetable extends Model {}

Timetable.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  year: {
    type: DataTypes.ENUM('SY', 'TY', 'Final Year'),
    allowNull: false,
  },
  division: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  batch: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  day: {
    type: DataTypes.ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'),
    allowNull: false,
  },
  startTime: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  endTime: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  subjectCode: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  subjectName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM('TH', 'PR'),
    allowNull: false,
  },
  facultyShortCode: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  facultyFullName: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: '',
  },
  room: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: '',
  },
  semester: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'VI',
  },
  effectiveFrom: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
}, {
  sequelize,
  modelName: 'Timetable',
  tableName: 'timetable_entries',
  timestamps: true,
  indexes: [
    { fields: ['year', 'division', 'day', 'isActive'] },
  ],
});

module.exports = Timetable;
