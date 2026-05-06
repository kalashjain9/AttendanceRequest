const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const path = require('path');

/**
 * Generate attendance request PDF matching the official DJSCE format
 */
async function generateAttendanceRequestPDF(request, studentInfo) {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 40, bottom: 40, left: 50, right: 50 },
      });

      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      const pageWidth = doc.page.width - 100; // margins

      // ============= DEPARTMENT COPY =============
      // Header
      doc.fontSize(10).font('Helvetica');
      doc.text(`No.: ${request.requestNo}`, 50, 40, { continued: true });
      doc.text(`Date: ${new Date(request.createdAt).toLocaleDateString('en-IN')}`, { align: 'right' });

      doc.moveDown(0.5);
      doc.text('To,');
      doc.text('Head, Department of Artificial Intelligence & Data Science.');
      doc.moveDown(0.3);

      doc.font('Helvetica-Bold').fontSize(11);
      doc.text('Subject: Request to grant attendance for participation in the approved activity', { align: 'center' });
      doc.moveDown(0.3);

      doc.font('Helvetica').fontSize(10);
      doc.text('Respected Ma\'am,');
      doc.text('I/we request permission to participate in the following activity and to grant attendance as per institute norms.');
      doc.moveDown(0.5);

      // Activity Type
      const eventTypes = ['Technical Event', 'Sports', 'Cultural', 'Workshop / Seminar', 'Other'];
      let activityLine = 'Activity Type (✓): ';
      eventTypes.forEach(type => {
        const checked = request.eventType.toLowerCase().includes(type.toLowerCase().split(' ')[0].toLowerCase());
        activityLine += `${checked ? '☑' : '☐'} ${type}    `;
      });
      doc.text(activityLine);
      doc.moveDown(0.3);

      doc.text(`Name of Event / Activity: ${request.eventName}`);
      doc.text(`Organized by: ${request.organizedBy}`);
      doc.text(`Venue: ${request.venue}`);
      doc.text(`Date(s) of Activity: ${request.eventDates.map(d => new Date(d).toLocaleDateString('en-IN')).join(', ')}`);
      doc.moveDown(0.5);

      // Student Details Table
      doc.font('Helvetica-Bold').text('Student Details:');
      doc.moveDown(0.3);

      const studentCols = ['Sr.No.', 'Year', 'Div', 'Batch', 'SAP ID', 'Roll No', 'Student Name'];
      const studentColWidths = [35, 40, 30, 35, 80, 50, pageWidth - 270];
      let tableY = doc.y;
      let tableX = 50;

      // Header row
      doc.font('Helvetica-Bold').fontSize(8);
      studentCols.forEach((col, i) => {
        const x = tableX + studentColWidths.slice(0, i).reduce((a, b) => a + b, 0);
        doc.rect(x, tableY, studentColWidths[i], 18).stroke();
        doc.text(col, x + 2, tableY + 4, { width: studentColWidths[i] - 4, align: 'center' });
      });
      tableY += 18;

      // Student row
      doc.font('Helvetica').fontSize(8);
      const studentRow = [
        '1',
        studentInfo.year || 'TY',
        studentInfo.division || 'A',
        studentInfo.batch || '-',
        studentInfo.sapId || '-',
        studentInfo.rollNo || '-',
        studentInfo.name || '-',
      ];
      studentRow.forEach((val, i) => {
        const x = tableX + studentColWidths.slice(0, i).reduce((a, b) => a + b, 0);
        doc.rect(x, tableY, studentColWidths[i], 16).stroke();
        doc.text(val, x + 2, tableY + 3, { width: studentColWidths[i] - 4, align: 'center' });
      });
      tableY += 16;

      doc.y = tableY + 10;

      // Missed Lecture Details
      doc.font('Helvetica-Bold').fontSize(10);
      doc.text('Missed Lecture/Practical Details: (Department Copy – To be retained by Class Teacher / Subject Teacher)');
      doc.moveDown(0.3);

      const lecCols = ['Sr.No.', 'Date', 'Time', 'Subject (TH/PR)', 'Faculty Name', 'Roll No'];
      const lecColWidths = [35, 65, 65, 120, pageWidth - 365, 80];
      tableY = doc.y;

      doc.font('Helvetica-Bold').fontSize(8);
      lecCols.forEach((col, i) => {
        const x = tableX + lecColWidths.slice(0, i).reduce((a, b) => a + b, 0);
        doc.rect(x, tableY, lecColWidths[i], 18).stroke();
        doc.text(col, x + 2, tableY + 4, { width: lecColWidths[i] - 4, align: 'center' });
      });
      tableY += 18;

      doc.font('Helvetica').fontSize(7);
      request.missedLectures.forEach((lec, idx) => {
        if (tableY > doc.page.height - 150) {
          doc.addPage();
          tableY = 40;
        }
        const row = [
          String(idx + 1),
          new Date(lec.date).toLocaleDateString('en-IN'),
          `${lec.startTime}-${lec.endTime}`,
          `${lec.subjectName} (${lec.type})`,
          lec.facultyFullName || lec.facultyShortCode,
          studentInfo.rollNo || '-',
        ];
        row.forEach((val, i) => {
          const x = tableX + lecColWidths.slice(0, i).reduce((a, b) => a + b, 0);
          doc.rect(x, tableY, lecColWidths[i], 15).stroke();
          doc.text(val, x + 2, tableY + 3, { width: lecColWidths[i] - 4, align: 'center' });
        });
        tableY += 15;
      });

      doc.y = tableY + 15;

      // Signatures
      doc.font('Helvetica').fontSize(9);
      doc.text('Students Signature: _____________________');
      doc.moveDown(0.5);
      doc.text('Name and signature of the Faculty co-ordinator of the club/committee:');
      doc.text('_______________________');
      doc.moveDown(0.3);
      doc.text('HOD\'s Signature: ________________________');
      doc.moveDown(0.5);

      // Status info
      doc.font('Helvetica-Bold').fontSize(9);
      doc.text('--- Approval Status ---');
      doc.font('Helvetica').fontSize(8);
      doc.text(`Status: ${request.status}`);
      if (request.coordinatorApproval && request.coordinatorApproval.approvedAt) {
        doc.text(`Coordinator: ${request.coordinatorApproval.approved ? 'Approved' : 'Rejected'} on ${new Date(request.coordinatorApproval.approvedAt).toLocaleDateString('en-IN')}`);
        if (request.coordinatorApproval.remarks) doc.text(`  Remarks: ${request.coordinatorApproval.remarks}`);
      }
      if (request.hodApproval && request.hodApproval.approvedAt) {
        doc.text(`HOD: ${request.hodApproval.approved ? 'Approved' : 'Rejected'} on ${new Date(request.hodApproval.approvedAt).toLocaleDateString('en-IN')}`);
        if (request.hodApproval.remarks) doc.text(`  Remarks: ${request.hodApproval.remarks}`);
      }

      // ============= QR Code (optional verification) =============
      try {
        const qrData = JSON.stringify({
          requestNo: request.requestNo,
          student: studentInfo.name,
          sapId: studentInfo.sapId,
          status: request.status,
          event: request.eventName,
        });
        const qrImage = await QRCode.toDataURL(qrData, { width: 80 });
        const qrBuffer = Buffer.from(qrImage.split(',')[1], 'base64');
        doc.image(qrBuffer, doc.page.width - 130, doc.y - 10, { width: 70 });
      } catch (qrErr) {
        // QR generation is optional, continue without it
      }

      // ============= PAGE 2: STUDENT COPY =============
      doc.addPage();

      doc.fontSize(10).font('Helvetica');
      doc.text(`No.: ${request.requestNo}`, 50, 40, { continued: true });
      doc.text(`Date: ${new Date(request.createdAt).toLocaleDateString('en-IN')}`, { align: 'right' });

      doc.moveDown(0.5);
      doc.font('Helvetica-Bold').fontSize(12);
      doc.text('Attendance Approval Slip (Student Copy)', { align: 'center' });
      doc.moveDown(0.3);

      doc.font('Helvetica').fontSize(10);
      doc.text('This is to certify that the following student(s) are permitted and eligible for attendance for the activity mentioned below.');
      doc.moveDown(0.5);

      doc.text(`Name of Event / Activity: ${request.eventName}`);
      doc.text(`Date(s) of Activity: ${request.eventDates.map(d => new Date(d).toLocaleDateString('en-IN')).join(', ')}`);
      doc.moveDown(0.5);

      // Student table again
      tableY = doc.y;
      doc.font('Helvetica-Bold').fontSize(8);
      studentCols.forEach((col, i) => {
        const x = tableX + studentColWidths.slice(0, i).reduce((a, b) => a + b, 0);
        doc.rect(x, tableY, studentColWidths[i], 18).stroke();
        doc.text(col, x + 2, tableY + 4, { width: studentColWidths[i] - 4, align: 'center' });
      });
      tableY += 18;

      doc.font('Helvetica').fontSize(8);
      studentRow.forEach((val, i) => {
        const x = tableX + studentColWidths.slice(0, i).reduce((a, b) => a + b, 0);
        doc.rect(x, tableY, studentColWidths[i], 16).stroke();
        doc.text(val, x + 2, tableY + 3, { width: studentColWidths[i] - 4, align: 'center' });
      });
      tableY += 16;

      doc.y = tableY + 15;
      doc.font('Helvetica').fontSize(10);
      doc.text(`Approved for ${request.missedLectures.length} Lecture(s) / Practical(s)`);
      doc.moveDown(0.8);

      doc.text('Name and signature of the Faculty co-ordinator of the club/committee:');
      doc.text('_______________________');
      doc.moveDown(0.5);
      doc.text('HOD\'s Signature: ________________________');
      doc.moveDown(0.8);

      doc.font('Helvetica-Bold').fontSize(8);
      doc.text('Note:');
      doc.font('Helvetica').fontSize(8);
      doc.text('(1) Student Copy – For record purpose only');
      doc.text('(2) This copy does not authorize self-marking of attendance');

      // QR on student copy too
      try {
        const qrData = JSON.stringify({
          requestNo: request.requestNo,
          student: studentInfo.name,
          sapId: studentInfo.sapId,
          status: request.status,
        });
        const qrImage = await QRCode.toDataURL(qrData, { width: 80 });
        const qrBuffer = Buffer.from(qrImage.split(',')[1], 'base64');
        doc.image(qrBuffer, doc.page.width - 130, doc.y - 10, { width: 70 });
      } catch (qrErr) { }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = { generateAttendanceRequestPDF };
