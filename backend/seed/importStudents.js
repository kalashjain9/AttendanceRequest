const XLSX = require('xlsx');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('../config/db');
const User = require('../models/User');

const EXCEL_PATH = path.join(__dirname, '..', '..', 'T.E. AIDS.XLSX');
const DEFAULT_PASSWORD = 'djsce@123';

async function importStudents() {
  try {
    await connectDB();

    const wb = XLSX.readFile(EXCEL_PATH);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

    let headerIdx = -1;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (row && row[0] && String(row[0]).toLowerCase().includes('sr')) {
        headerIdx = i;
        break;
      }
    }

    if (headerIdx === -1) {
      console.error('Could not find header row in Excel');
      process.exit(1);
    }

    const dataRows = rows.slice(headerIdx + 1).filter((r) => r && r[0] && typeof r[0] === 'number');
    console.log(`Found ${dataRows.length} student records`);

    const deleted = await User.destroy({ where: { role: 'STUDENT' } });
    console.log(`Removed ${deleted} existing student records`);

    const students = [];
    for (const row of dataRows) {
      const sapId = String(row[1]);
      const rollNo = String(row[2]);
      const lastName = (row[3] || '').trim();
      const firstName = (row[4] || '').trim();
      const middleName = (row[5] || '').trim();

      const fullName = middleName ? `${firstName} ${middleName} ${lastName}` : `${firstName} ${lastName}`;

      const emailName = `${firstName.toLowerCase()}.${lastName.toLowerCase()}`.replace(/\s+/g, '');
      let email = `${emailName}@djsce.ac.in`;

      const rollNum = parseInt(rollNo.replace(/\D/g, ''), 10);
      let batch = 'C';
      if (rollNum <= 24) batch = 'A';
      else if (rollNum <= 48) batch = 'B';

      students.push({
        name: fullName,
        email,
        password: DEFAULT_PASSWORD,
        role: 'STUDENT',
        sapId,
        rollNo,
        year: 'TY',
        division: '1',
        batch,
        department: 'AI & DS',
        mustChangePassword: true,
        isActive: true,
        approvalStatus: 'APPROVED',
      });
    }

    const emailCount = {};
    for (const s of students) {
      emailCount[s.email] = (emailCount[s.email] || 0) + 1;
      if (emailCount[s.email] > 1) {
        s.email = s.email.replace('@', `.${s.rollNo.toLowerCase()}@`);
      }
    }

    const result = await User.bulkCreate(students);
    console.log(`Successfully imported ${result.length} students`);

    process.exit(0);
  } catch (error) {
    console.error('Import failed:', error.message);
    process.exit(1);
  }
}

importStudents();
