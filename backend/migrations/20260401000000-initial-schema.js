'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');

    await queryInterface.createTable('users', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('uuid_generate_v4()'), primaryKey: true },
      name: { type: Sequelize.STRING, allowNull: false },
      email: { type: Sequelize.STRING, allowNull: false, unique: true },
      password: { type: Sequelize.STRING, allowNull: false },
      role: { type: Sequelize.ENUM('ADMIN', 'STUDENT', 'FACULTY_COORDINATOR', 'HOD'), allowNull: false },
      sapId: { type: Sequelize.STRING, allowNull: true },
      rollNo: { type: Sequelize.STRING, allowNull: true },
      year: { type: Sequelize.ENUM('SY', 'TY', 'Final Year'), allowNull: true },
      division: { type: Sequelize.STRING, allowNull: true },
      batch: { type: Sequelize.STRING, allowNull: true },
      shortCode: { type: Sequelize.STRING, allowNull: true },
      department: { type: Sequelize.STRING, allowNull: false, defaultValue: 'AI & DS' },
      assignedYear: { type: Sequelize.STRING, allowNull: true },
      mustChangePassword: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      isActive: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      phone: { type: Sequelize.STRING, allowNull: true },
      approvalStatus: { type: Sequelize.ENUM('APPROVED', 'PENDING', 'REJECTED'), allowNull: false, defaultValue: 'APPROVED' },
      rejectionReason: { type: Sequelize.TEXT, allowNull: true },
      idCardProof: { type: Sequelize.STRING, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.createTable('event_types', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('uuid_generate_v4()'), primaryKey: true },
      name: { type: Sequelize.STRING, allowNull: false, unique: true },
      isActive: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.createTable('timetable_entries', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('uuid_generate_v4()'), primaryKey: true },
      year: { type: Sequelize.ENUM('SY', 'TY', 'Final Year'), allowNull: false },
      division: { type: Sequelize.STRING, allowNull: false },
      batch: { type: Sequelize.STRING, allowNull: true },
      day: { type: Sequelize.ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'), allowNull: false },
      startTime: { type: Sequelize.STRING, allowNull: false },
      endTime: { type: Sequelize.STRING, allowNull: false },
      subjectCode: { type: Sequelize.STRING, allowNull: false },
      subjectName: { type: Sequelize.STRING, allowNull: false },
      type: { type: Sequelize.ENUM('TH', 'PR'), allowNull: false },
      facultyShortCode: { type: Sequelize.STRING, allowNull: false },
      facultyFullName: { type: Sequelize.STRING, allowNull: true, defaultValue: '' },
      room: { type: Sequelize.STRING, allowNull: true, defaultValue: '' },
      semester: { type: Sequelize.STRING, allowNull: false, defaultValue: 'VI' },
      effectiveFrom: { type: Sequelize.DATE, allowNull: true },
      isActive: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.createTable('attendance_requests', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('uuid_generate_v4()'), primaryKey: true },
      requestNo: { type: Sequelize.STRING, allowNull: true, unique: true },
      studentId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      eventType: { type: Sequelize.STRING, allowNull: false },
      eventName: { type: Sequelize.STRING, allowNull: false },
      organizedBy: { type: Sequelize.STRING, allowNull: false },
      venue: { type: Sequelize.STRING, allowNull: false },
      eventDates: { type: Sequelize.JSONB, allowNull: false, defaultValue: [] },
      missedLectures: { type: Sequelize.JSONB, allowNull: false, defaultValue: [] },
      proofDocument: { type: Sequelize.STRING, allowNull: true },
      proofDocumentName: { type: Sequelize.STRING, allowNull: true },
      status: { type: Sequelize.ENUM('PENDING', 'COORDINATOR_APPROVED', 'HOD_APPROVED', 'REJECTED'), allowNull: false, defaultValue: 'PENDING' },
      coordinatorApproval: { type: Sequelize.JSONB, allowNull: false, defaultValue: { approved: null, approvedById: null, approvedAt: null, remarks: '' } },
      hodApproval: { type: Sequelize.JSONB, allowNull: false, defaultValue: { approved: null, approvedById: null, approvedAt: null, remarks: '' } },
      statusHistory: { type: Sequelize.JSONB, allowNull: false, defaultValue: [] },
      studentRemarks: { type: Sequelize.TEXT, allowNull: true, defaultValue: '' },
      academicYear: { type: Sequelize.STRING, allowNull: false, defaultValue: '2025-2026' },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.createTable('analytics_logs', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('uuid_generate_v4()'), primaryKey: true },
      requestId: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        references: { model: 'attendance_requests', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      approvalTime: { type: Sequelize.INTEGER, allowNull: true },
      statusChangeHistory: { type: Sequelize.JSONB, allowNull: false, defaultValue: [] },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('timetable_entries', ['year', 'division', 'day', 'isActive']);
    await queryInterface.addIndex('attendance_requests', ['studentId', 'status', 'createdAt']);
    await queryInterface.addIndex('attendance_requests', ['status', 'createdAt']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('analytics_logs');
    await queryInterface.dropTable('attendance_requests');
    await queryInterface.dropTable('timetable_entries');
    await queryInterface.dropTable('event_types');
    await queryInterface.dropTable('users');

    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_users_role";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_users_year";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_users_approvalStatus";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_timetable_entries_year";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_timetable_entries_day";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_timetable_entries_type";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_attendance_requests_status";');
  },
};
