const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/sequelize');

class AttendanceRequest extends Model {}

AttendanceRequest.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  requestNo: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: true,
  },
  studentId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  eventType: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  eventName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  organizedBy: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  venue: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  eventDates: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: [],
  },
  missedLectures: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: [],
  },
  proofDocument: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  proofDocumentName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'COORDINATOR_APPROVED', 'HOD_APPROVED', 'REJECTED'),
    allowNull: false,
    defaultValue: 'PENDING',
  },
  coordinatorApproval: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {
      approved: null,
      approvedById: null,
      approvedAt: null,
      remarks: '',
    },
  },
  hodApproval: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {
      approved: null,
      approvedById: null,
      approvedAt: null,
      remarks: '',
    },
  },
  statusHistory: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: [],
  },
  studentRemarks: {
    type: DataTypes.TEXT,
    allowNull: true,
    defaultValue: '',
  },
  academicYear: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: '2025-2026',
  },
}, {
  sequelize,
  modelName: 'AttendanceRequest',
  tableName: 'attendance_requests',
  timestamps: true,
  hooks: {
    beforeCreate: async (request) => {
      if (!request.requestNo) {
        const count = await AttendanceRequest.count();
        request.requestNo = `AR-${String(count + 1).padStart(5, '0')}`;
      }
    },
  },
});

module.exports = AttendanceRequest;
