const { Op } = require('sequelize');
const AttendanceRequest = require('../models/AttendanceRequest');
const AnalyticsLog = require('../models/AnalyticsLog');
const User = require('../models/User');

const formatMonth = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

exports.getDashboardAnalytics = async (req, res) => {
  try {
    const { month, startDate, endDate } = req.query;
    const where = {};

    if (startDate && endDate) {
      where.createdAt = { [Op.between]: [new Date(startDate), new Date(endDate)] };
    } else if (month) {
      const [y, m] = month.split('-');
      where.createdAt = {
        [Op.gte]: new Date(parseInt(y), parseInt(m) - 1, 1),
        [Op.lt]: new Date(parseInt(y), parseInt(m), 1),
      };
    }

    if (req.user.role === 'FACULTY_COORDINATOR' && req.user.assignedYear) {
      const students = await User.findAll({ where: { year: req.user.assignedYear, role: 'STUDENT' }, attributes: ['id'] });
      where.studentId = { [Op.in]: students.map((s) => s.id) };
    }

    const requests = await AttendanceRequest.findAll({ where, order: [['createdAt', 'ASC']] });

    const totalRequests = requests.length;
    const pending = requests.filter((r) => r.status === 'PENDING').length;
    const coordinatorApproved = requests.filter((r) => r.status === 'COORDINATOR_APPROVED').length;
    const approved = requests.filter((r) => r.status === 'HOD_APPROVED').length;
    const rejected = requests.filter((r) => r.status === 'REJECTED').length;

    const approvalRate = totalRequests > 0 ? (approved / totalRequests) * 100 : 0;
    const rejectionRate = totalRequests > 0 ? (rejected / totalRequests) * 100 : 0;

    const analyticsLogs = await AnalyticsLog.findAll({ where: { approvalTime: { [Op.ne]: null } } });
    const avgApprovalTime = analyticsLogs.length > 0
      ? Math.round(analyticsLogs.reduce((acc, log) => acc + (log.approvalTime || 0), 0) / analyticsLogs.length)
      : 0;

    const monthlyMap = new Map();
    const eventTypeMap = new Map();
    const subjectMap = new Map();
    const dayMap = new Map();
    const studentMap = new Map();
    const facultyMap = new Map();

    for (const reqItem of requests) {
      const monthKey = formatMonth(reqItem.createdAt);
      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, { _id: monthKey, count: 0, approved: 0, rejected: 0 });
      }
      const monthObj = monthlyMap.get(monthKey);
      monthObj.count += 1;
      if (reqItem.status === 'HOD_APPROVED') monthObj.approved += 1;
      if (reqItem.status === 'REJECTED') monthObj.rejected += 1;

      eventTypeMap.set(reqItem.eventType, (eventTypeMap.get(reqItem.eventType) || 0) + 1);

      const missed = reqItem.missedLectures || [];
      for (const lec of missed) {
        if (lec?.subjectName) subjectMap.set(lec.subjectName, (subjectMap.get(lec.subjectName) || 0) + 1);
        if (lec?.day) dayMap.set(lec.day, (dayMap.get(lec.day) || 0) + 1);
        const fac = lec?.facultyFullName || lec?.facultyShortCode;
        if (fac) facultyMap.set(fac, (facultyMap.get(fac) || 0) + 1);
      }

      studentMap.set(reqItem.studentId, (studentMap.get(reqItem.studentId) || 0) + 1);
    }

    const eventTypeDistribution = [...eventTypeMap.entries()].map(([k, v]) => ({ _id: k, count: v })).sort((a, b) => b.count - a.count);
    const missedSubjects = [...subjectMap.entries()].map(([k, v]) => ({ _id: k, count: v })).sort((a, b) => b.count - a.count).slice(0, 10);
    const requestsPerDay = [...dayMap.entries()].map(([k, v]) => ({ _id: k, count: v }));
    const requestsPerFaculty = [...facultyMap.entries()].map(([k, v]) => ({ _id: k, count: v })).sort((a, b) => b.count - a.count).slice(0, 15);
    const monthlyRequests = [...monthlyMap.values()].sort((a, b) => a._id.localeCompare(b._id));

    const topStudentIds = [...studentMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
    const topStudents = [];
    for (const [studentId, count] of topStudentIds) {
      const student = await User.findByPk(studentId, { attributes: ['name', 'sapId'] });
      if (student) {
        topStudents.push({ studentName: student.name, sapId: student.sapId, count });
      }
    }

    const mostFrequentEvent = eventTypeDistribution.length > 0 ? eventTypeDistribution[0]._id : 'N/A';
    const mostMissedSubject = missedSubjects.length > 0 ? missedSubjects[0]._id : 'N/A';

    const kpis = {
      totalRequests,
      pending,
      coordinatorApproved,
      approved,
      rejected,
      approvalRate,
      rejectionRate,
      avgApprovalTime,
      mostFrequentEvent,
      mostMissedSubject,
    };

    res.json({
      kpi: kpis,
      kpis,
      charts: {
        monthlyRequests,
        eventTypeDistribution,
        missedSubjects,
        topStudents,
        requestsPerDay,
        heatmapData: [],
        requestsPerFaculty,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
