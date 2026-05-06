require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const User = require('../models/User');
const Timetable = require('../models/Timetable');
const EventType = require('../models/EventType');

const connectDB = require('../config/db');

const seedData = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await User.destroy({ where: {}, truncate: true, cascade: true, restartIdentity: true });
  await Timetable.destroy({ where: {}, truncate: true, cascade: true, restartIdentity: true });
  await EventType.destroy({ where: {}, truncate: true, cascade: true, restartIdentity: true });

  // ===================== USERS =====================
  console.log('Creating users...');

  const admin = await User.create({
    name: 'Admin',
    email: 'admin@djsce.ac.in',
    password: 'admin@123',
    role: 'ADMIN',
    department: 'AI & DS',
    mustChangePassword: false,
  });

  const hod = await User.create({
    name: 'Dr. HOD AI-DS',
    email: 'hod.aids@djsce.ac.in',
    password: 'hod@123',
    role: 'HOD',
    department: 'AI & DS',
    mustChangePassword: false,
  });

  const coordinator = await User.create({
    name: 'Faculty Coordinator TY',
    email: 'coordinator.ty@djsce.ac.in',
    password: 'coord@123',
    role: 'FACULTY_COORDINATOR',
    department: 'AI & DS',
    assignedYear: 'TY',
    mustChangePassword: false,
  });

  // Sample students
  const students = [
    { name: 'Aarav Sharma', email: 'aarav.sharma@djsce.ac.in', sapId: '60004230001', rollNo: '01', batch: 'A1' },
    { name: 'Priya Patel', email: 'priya.patel@djsce.ac.in', sapId: '60004230002', rollNo: '02', batch: 'A1' },
    { name: 'Rohan Singh', email: 'rohan.singh@djsce.ac.in', sapId: '60004230003', rollNo: '03', batch: 'A2' },
    { name: 'Sneha Desai', email: 'sneha.desai@djsce.ac.in', sapId: '60004230004', rollNo: '04', batch: 'A2' },
    { name: 'Kalash Jain', email: 'kalash.jain@djsce.ac.in', sapId: '60004230005', rollNo: '05', batch: 'A1' },
  ];

  for (const s of students) {
    await User.create({
      ...s,
      password: 'djsce@123',
      role: 'STUDENT',
      year: 'TY',
      division: 'A',
      department: 'AI & DS',
      mustChangePassword: true,
    });
  }

  // ===================== EVENT TYPES =====================
  console.log('Creating event types...');
  const eventTypes = [
    'Technical Event',
    'Sports',
    'Cultural',
    'Workshop / Seminar',
    'Hackathon',
    'Conference',
    'Guest Lecture',
    'Industrial Visit',
    'Other',
  ];
  for (const name of eventTypes) {
    await EventType.create({ name });
  }

  // ===================== TIMETABLE (TE AI-DS SEM VI) =====================
  console.log('Seeding timetable...');

  const commonFields = {
    year: 'TY',
    division: 'A',
    semester: 'VI',
    isActive: true,
    effectiveFrom: new Date('2026-01-27'),
  };

  const timetableEntries = [
    // ---- MONDAY ----
    { ...commonFields, day: 'Monday', startTime: '08:00', endTime: '09:00', subjectCode: 'LLM', subjectName: 'Large Language Models', type: 'PR', batch: 'A1', facultyShortCode: 'NR', facultyFullName: 'Prof. NR', room: 'PE' },
    { ...commonFields, day: 'Monday', startTime: '08:00', endTime: '09:00', subjectCode: 'DL', subjectName: 'Deep Learning', type: 'PR', batch: 'A2', facultyShortCode: 'DP', facultyFullName: 'Prof. DP', room: 'L5' },
    { ...commonFields, day: 'Monday', startTime: '09:00', endTime: '10:00', subjectCode: 'LLM', subjectName: 'Large Language Models', type: 'PR', batch: 'A1', facultyShortCode: 'NR', facultyFullName: 'Prof. NR', room: 'PE' },
    { ...commonFields, day: 'Monday', startTime: '09:00', endTime: '10:00', subjectCode: 'DL', subjectName: 'Deep Learning', type: 'PR', batch: 'A2', facultyShortCode: 'DP', facultyFullName: 'Prof. DP', room: 'L5' },
    { ...commonFields, day: 'Monday', startTime: '11:00', endTime: '12:00', subjectCode: 'LLM', subjectName: 'Large Language Models', type: 'TH', batch: null, facultyShortCode: 'NR', facultyFullName: 'Prof. NR', room: '33' },
    { ...commonFields, day: 'Monday', startTime: '12:00', endTime: '13:00', subjectCode: 'SD', subjectName: 'System Design', type: 'TH', batch: null, facultyShortCode: 'ND', facultyFullName: 'Prof. ND', room: '33' },
    { ...commonFields, day: 'Monday', startTime: '13:00', endTime: '14:00', subjectCode: 'SD', subjectName: 'System Design', type: 'TH', batch: null, facultyShortCode: 'ND', facultyFullName: 'Prof. ND', room: '33' },
    { ...commonFields, day: 'Monday', startTime: '14:00', endTime: '15:00', subjectCode: 'FTS', subjectName: 'FinTech & Systems', type: 'TH', batch: null, facultyShortCode: 'MA', facultyFullName: 'Prof. MA', room: '32' },
    { ...commonFields, day: 'Monday', startTime: '16:00', endTime: '17:00', subjectCode: 'SAP', subjectName: 'SAP', type: 'TH', batch: null, facultyShortCode: '-', facultyFullName: '-', room: '-' },

    // ---- TUESDAY ----
    { ...commonFields, day: 'Tuesday', startTime: '08:00', endTime: '09:00', subjectCode: 'HON', subjectName: 'Honors', type: 'TH', batch: null, facultyShortCode: 'MR', facultyFullName: 'Prof. MR', room: 'Online' },
    { ...commonFields, day: 'Tuesday', startTime: '10:00', endTime: '11:00', subjectCode: 'AJL', subjectName: 'Advanced Java Lab', type: 'PR', batch: 'A1', facultyShortCode: 'PK', facultyFullName: 'Prof. PK', room: 'PE' },
    { ...commonFields, day: 'Tuesday', startTime: '10:00', endTime: '11:00', subjectCode: 'MLOps', subjectName: 'MLOps', type: 'PR', batch: 'A2', facultyShortCode: 'DK', facultyFullName: 'Prof. DK', room: 'L5' },
    { ...commonFields, day: 'Tuesday', startTime: '13:00', endTime: '14:00', subjectCode: 'MLOps', subjectName: 'MLOps', type: 'TH', batch: null, facultyShortCode: 'DK', facultyFullName: 'Prof. DK', room: '32' },
    { ...commonFields, day: 'Tuesday', startTime: '14:00', endTime: '15:00', subjectCode: 'DL', subjectName: 'Deep Learning', type: 'TH', batch: null, facultyShortCode: 'DP', facultyFullName: 'Prof. DP', room: '32' },
    { ...commonFields, day: 'Tuesday', startTime: '15:00', endTime: '16:00', subjectCode: 'ADS', subjectName: 'Advanced Data Structures', type: 'TH', batch: null, facultyShortCode: 'PP', facultyFullName: 'Prof. PP', room: '32' },
    { ...commonFields, day: 'Tuesday', startTime: '15:00', endTime: '16:00', subjectCode: 'FTS', subjectName: 'FinTech & Systems', type: 'TH', batch: null, facultyShortCode: 'MA', facultyFullName: 'Prof. MA', room: '33' },
    { ...commonFields, day: 'Tuesday', startTime: '16:00', endTime: '17:00', subjectCode: 'FTS', subjectName: 'FinTech & Systems', type: 'TH', batch: null, facultyShortCode: 'DP', facultyFullName: 'Prof. DP', room: '33' },

    // ---- WEDNESDAY ----
    { ...commonFields, day: 'Wednesday', startTime: '08:00', endTime: '09:00', subjectCode: 'AJL', subjectName: 'Advanced Java Lab', type: 'PR', batch: 'A1', facultyShortCode: 'SS', facultyFullName: 'Prof. SS', room: 'PE' },
    { ...commonFields, day: 'Wednesday', startTime: '08:00', endTime: '09:00', subjectCode: 'SD', subjectName: 'System Design', type: 'PR', batch: 'A2', facultyShortCode: 'ND', facultyFullName: 'Prof. ND', room: 'L5' },
    { ...commonFields, day: 'Wednesday', startTime: '10:00', endTime: '11:00', subjectCode: 'SD', subjectName: 'System Design', type: 'PR', batch: 'A1', facultyShortCode: 'ND', facultyFullName: 'Prof. ND', room: 'L5' },
    { ...commonFields, day: 'Wednesday', startTime: '10:00', endTime: '11:00', subjectCode: 'AJL', subjectName: 'Advanced Java Lab', type: 'PR', batch: 'A2', facultyShortCode: 'SS', facultyFullName: 'Prof. SS', room: 'PE' },
    { ...commonFields, day: 'Wednesday', startTime: '14:00', endTime: '15:00', subjectCode: 'MLOps', subjectName: 'MLOps', type: 'PR', batch: 'A1', facultyShortCode: 'DK', facultyFullName: 'Prof. DK', room: 'PE' },
    { ...commonFields, day: 'Wednesday', startTime: '14:00', endTime: '15:00', subjectCode: 'LLM', subjectName: 'Large Language Models', type: 'PR', batch: 'A2', facultyShortCode: 'NR', facultyFullName: 'Prof. NR', room: 'L5' },
    { ...commonFields, day: 'Wednesday', startTime: '17:00', endTime: '18:00', subjectCode: 'HON', subjectName: 'Honors', type: 'TH', batch: null, facultyShortCode: 'TC', facultyFullName: 'Prof. TC', room: 'Online' },

    // ---- THURSDAY ----
    { ...commonFields, day: 'Thursday', startTime: '08:00', endTime: '09:00', subjectCode: 'HON', subjectName: 'Honors', type: 'TH', batch: null, facultyShortCode: 'TC', facultyFullName: 'Prof. TC', room: 'Online' },
    { ...commonFields, day: 'Thursday', startTime: '09:00', endTime: '10:00', subjectCode: 'ADS', subjectName: 'Advanced Data Structures', type: 'TH', batch: null, facultyShortCode: 'PP', facultyFullName: 'Prof. PP', room: 'PE' },
    { ...commonFields, day: 'Thursday', startTime: '10:00', endTime: '11:00', subjectCode: 'ADS', subjectName: 'Advanced Data Structures', type: 'TH', batch: null, facultyShortCode: 'PP', facultyFullName: 'Prof. PP', room: '32' },
    { ...commonFields, day: 'Thursday', startTime: '12:00', endTime: '13:00', subjectCode: 'FTS', subjectName: 'FinTech & Systems', type: 'PR', batch: 'A1', facultyShortCode: 'MA', facultyFullName: 'Prof. MA', room: 'PE' },
    { ...commonFields, day: 'Thursday', startTime: '12:00', endTime: '13:00', subjectCode: 'ADS', subjectName: 'Advanced Data Structures', type: 'PR', batch: 'A2', facultyShortCode: 'PP', facultyFullName: 'Prof. PP', room: 'L5' },
    { ...commonFields, day: 'Thursday', startTime: '15:00', endTime: '16:00', subjectCode: 'COI', subjectName: 'Constitution of India', type: 'TH', batch: null, facultyShortCode: 'H', facultyFullName: 'Prof. H', room: '32' },
    { ...commonFields, day: 'Thursday', startTime: '16:00', endTime: '17:00', subjectCode: 'HON-LAB', subjectName: 'Honors Lab', type: 'PR', batch: null, facultyShortCode: 'MR', facultyFullName: 'Prof. MR', room: 'PE' },

    // ---- FRIDAY ----
    { ...commonFields, day: 'Friday', startTime: '09:00', endTime: '10:00', subjectCode: 'SD', subjectName: 'System Design', type: 'TH', batch: null, facultyShortCode: 'ND', facultyFullName: 'Prof. ND', room: '32' },
    { ...commonFields, day: 'Friday', startTime: '10:00', endTime: '11:00', subjectCode: 'DL', subjectName: 'Deep Learning', type: 'TH', batch: null, facultyShortCode: 'DP', facultyFullName: 'Prof. DP', room: '32' },
    { ...commonFields, day: 'Friday', startTime: '11:00', endTime: '12:00', subjectCode: 'MLOps', subjectName: 'MLOps', type: 'TH', batch: null, facultyShortCode: 'DK', facultyFullName: 'Prof. DK', room: '32' },
    { ...commonFields, day: 'Friday', startTime: '12:00', endTime: '13:00', subjectCode: 'LLM', subjectName: 'Large Language Models', type: 'TH', batch: null, facultyShortCode: 'NR', facultyFullName: 'Prof. NR', room: '32' },
    { ...commonFields, day: 'Friday', startTime: '14:00', endTime: '15:00', subjectCode: 'DL', subjectName: 'Deep Learning', type: 'PR', batch: 'A1', facultyShortCode: 'DP', facultyFullName: 'Prof. DP', room: 'L5' },
    { ...commonFields, day: 'Friday', startTime: '14:00', endTime: '15:00', subjectCode: 'AJL', subjectName: 'Advanced Java Lab', type: 'PR', batch: 'A2', facultyShortCode: 'PK', facultyFullName: 'Prof. PK', room: 'PE' },
    { ...commonFields, day: 'Friday', startTime: '16:00', endTime: '17:00', subjectCode: 'LLM', subjectName: 'Large Language Models', type: 'TH', batch: null, facultyShortCode: 'NR', facultyFullName: 'Prof. NR', room: '32' },

    // ---- SATURDAY ----
    { ...commonFields, day: 'Saturday', startTime: '09:00', endTime: '17:00', subjectCode: 'IPD-IV', subjectName: 'Interdisciplinary Project IV', type: 'PR', batch: null, facultyShortCode: '-', facultyFullName: '-', room: '-' },
  ];

  await Timetable.bulkCreate(timetableEntries);

  console.log('====================================');
  console.log('Seed completed successfully!');
  console.log('====================================');
  console.log('Login Credentials:');
  console.log('  Admin:       admin@djsce.ac.in / admin@123');
  console.log('  HOD:         hod.aids@djsce.ac.in / hod@123');
  console.log('  Coordinator: coordinator.ty@djsce.ac.in / coord@123');
  console.log('  Student:     aarav.sharma@djsce.ac.in / djsce@123');
  console.log('  Student:     kalash.jain@djsce.ac.in / djsce@123');
  console.log('====================================');

  process.exit(0);
};

seedData().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
