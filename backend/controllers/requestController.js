const { Op } = require('sequelize');
const AttendanceRequest = require('../models/AttendanceRequest');
const AnalyticsLog = require('../models/AnalyticsLog');
const User = require('../models/User');

const hydrateRequest = async (request) => {
  const plain = request.toJSON();
  plain._id = plain.id;
  const student = await User.findByPk(plain.studentId, { attributes: { exclude: ['password'] } });

  let coordinatorApproval = plain.coordinatorApproval || null;
  let hodApproval = plain.hodApproval || null;

  if (coordinatorApproval?.approvedById) {
    const approver = await User.findByPk(coordinatorApproval.approvedById, { attributes: ['id', 'name', 'email'] });
    coordinatorApproval = { ...coordinatorApproval, approvedBy: approver };
  }

  if (hodApproval?.approvedById) {
    const approver = await User.findByPk(hodApproval.approvedById, { attributes: ['id', 'name', 'email'] });
    hodApproval = { ...hodApproval, approvedBy: approver };
  }

  return {
    ...plain,
    student,
    coordinatorApproval,
    hodApproval,
  };
};

exports.createRequest = async (req, res) => {
  try {
    const student = req.user;
    if (student.role !== 'STUDENT') {
      return res.status(403).json({ message: 'Only students can create requests' });
    }

    const body = { ...req.body };
    if (typeof body.eventDates === 'string') {
      try { body.eventDates = JSON.parse(body.eventDates); } catch { }
    }
    if (typeof body.missedLectures === 'string') {
      try { body.missedLectures = JSON.parse(body.missedLectures); } catch { }
    }

    const requestData = {
      ...body,
      studentId: student.id,
      status: 'PENDING',
      statusHistory: [{
        status: 'PENDING',
        changedBy: student.id,
        changedAt: new Date(),
        remarks: 'Request submitted',
      }],
      coordinatorApproval: {
        approved: null,
        approvedById: null,
        approvedAt: null,
        remarks: '',
      },
      hodApproval: {
        approved: null,
        approvedById: null,
        approvedAt: null,
        remarks: '',
      },
    };

    if (req.file) {
      requestData.proofDocument = req.file.path;
      requestData.proofDocumentName = req.file.originalname;
    }

    const request = await AttendanceRequest.create(requestData);

    await AnalyticsLog.create({
      requestId: request.id,
      statusChangeHistory: [{
        fromStatus: null,
        toStatus: 'PENDING',
        changedBy: student.id,
        changedAt: new Date(),
        timeTaken: 0,
      }],
    });

    const hydrated = await hydrateRequest(request);
    res.status(201).json(hydrated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getRequests = async (req, res) => {
  try {
    const { status, page = 1, limit = 20, studentId, year } = req.query;
    const where = {};

    if (req.user.role === 'STUDENT') {
      where.studentId = req.user.id;
    } else if (req.user.role === 'FACULTY_COORDINATOR' && req.user.assignedYear) {
      const students = await User.findAll({ where: { year: req.user.assignedYear, role: 'STUDENT' }, attributes: ['id'] });
      where.studentId = { [Op.in]: students.map((s) => s.id) };
    }

    if (status) where.status = status;
    if (studentId) where.studentId = studentId;
    if (year && req.user.role !== 'STUDENT') {
      const students = await User.findAll({ where: { year, role: 'STUDENT' }, attributes: ['id'] });
      where.studentId = { [Op.in]: students.map((s) => s.id) };
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { rows, count } = await AttendanceRequest.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      offset,
      limit: parseInt(limit),
    });

    const requests = await Promise.all(rows.map((r) => hydrateRequest(r)));

    res.json({
      requests,
      total: count,
      page: parseInt(page),
      pages: Math.ceil(count / limit),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getRequest = async (req, res) => {
  try {
    const request = await AttendanceRequest.findByPk(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (req.user.role === 'STUDENT' && request.studentId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const hydrated = await hydrateRequest(request);
    res.json(hydrated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.coordinatorAction = async (req, res) => {
  try {
    const { action, remarks } = req.body;
    const request = await AttendanceRequest.findByPk(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.status !== 'PENDING') {
      return res.status(400).json({ message: 'Request is not in PENDING status' });
    }

    const now = new Date();
    const nextStatus = action === 'approve' ? 'COORDINATOR_APPROVED' : 'REJECTED';

    const statusHistory = [...(request.statusHistory || []), {
      status: nextStatus,
      changedBy: req.user.id,
      changedAt: now,
      remarks: remarks || '',
    }];

    const coordinatorApproval = {
      approved: action === 'approve',
      approvedById: req.user.id,
      approvedAt: now,
      remarks: remarks || '',
    };

    await request.update({
      status: nextStatus,
      coordinatorApproval,
      statusHistory,
    });

    const analyticsLog = await AnalyticsLog.findOne({ where: { requestId: request.id } });
    if (analyticsLog) {
      const timeTaken = Math.round((now - new Date(request.createdAt)) / 60000);
      const history = [...(analyticsLog.statusChangeHistory || []), {
        fromStatus: 'PENDING',
        toStatus: nextStatus,
        changedBy: req.user.id,
        changedAt: now,
        timeTaken,
      }];
      const updateData = { statusChangeHistory: history };
      if (nextStatus === 'REJECTED') updateData.approvalTime = timeTaken;
      await analyticsLog.update(updateData);
    }

    const hydrated = await hydrateRequest(request);
    res.json(hydrated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.hodAction = async (req, res) => {
  try {
    const { action, remarks } = req.body;
    const request = await AttendanceRequest.findByPk(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.status !== 'COORDINATOR_APPROVED') {
      return res.status(400).json({ message: 'Request must be coordinator-approved first' });
    }

    const now = new Date();
    const nextStatus = action === 'approve' ? 'HOD_APPROVED' : 'REJECTED';

    const statusHistory = [...(request.statusHistory || []), {
      status: nextStatus,
      changedBy: req.user.id,
      changedAt: now,
      remarks: remarks || '',
    }];

    const hodApproval = {
      approved: action === 'approve',
      approvedById: req.user.id,
      approvedAt: now,
      remarks: remarks || '',
    };

    await request.update({
      status: nextStatus,
      hodApproval,
      statusHistory,
    });

    const analyticsLog = await AnalyticsLog.findOne({ where: { requestId: request.id } });
    if (analyticsLog) {
      const timeTaken = Math.round((now - new Date(request.createdAt)) / 60000);
      const history = [...(analyticsLog.statusChangeHistory || []), {
        fromStatus: 'COORDINATOR_APPROVED',
        toStatus: nextStatus,
        changedBy: req.user.id,
        changedAt: now,
        timeTaken,
      }];
      await analyticsLog.update({ statusChangeHistory: history, approvalTime: timeTaken });
    }

    const hydrated = await hydrateRequest(request);
    res.json(hydrated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
