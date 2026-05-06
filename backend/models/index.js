const User = require('./User');
const Timetable = require('./Timetable');
const EventType = require('./EventType');
const AttendanceRequest = require('./AttendanceRequest');
const AnalyticsLog = require('./AnalyticsLog');

AttendanceRequest.belongsTo(User, { as: 'student', foreignKey: 'studentId' });
AttendanceRequest.belongsTo(User, { as: 'coordinatorApprovedBy', foreignKey: 'coordinatorApprovedById' });
AttendanceRequest.belongsTo(User, { as: 'hodApprovedBy', foreignKey: 'hodApprovedById' });

AnalyticsLog.belongsTo(AttendanceRequest, { as: 'request', foreignKey: 'requestId' });

module.exports = {
  User,
  Timetable,
  EventType,
  AttendanceRequest,
  AnalyticsLog,
};
