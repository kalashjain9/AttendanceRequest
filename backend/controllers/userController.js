const { Op } = require('sequelize');
const User = require('../models/User');
const csv = require('csv-parser');
const fs = require('fs');

exports.getUsers = async (req, res) => {
  try {
    const { role, year, division, search, page = 1, limit = 50 } = req.query;
    const where = {};

    if (role) where.role = role;
    if (year) where.year = year;
    if (division) where.division = division;
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { sapId: { [Op.iLike]: `%${search}%` } },
        { rollNo: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { rows, count } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']],
      offset,
      limit: parseInt(limit),
    });

    res.json({ users: rows, total: count, page: parseInt(page), pages: Math.ceil(count / limit) });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { email } = req.body;
    const existing = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (existing) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const defaultPassword = req.body.password || 'djsce@123';
    const user = await User.create({
      ...req.body,
      password: defaultPassword,
      mustChangePassword: true,
      isActive: true,
      approvalStatus: 'APPROVED',
      rejectionReason: null,
    });

    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { password, ...updateData } = req.body;
    await user.update(updateData);

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.approveUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.update({
      isActive: true,
      approvalStatus: 'APPROVED',
      rejectionReason: null,
    });

    res.json({ message: 'User approved successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.rejectUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.update({
      isActive: false,
      approvalStatus: 'REJECTED',
      rejectionReason: req.body.reason || 'Registration rejected by admin',
    });

    res.json({ message: 'User rejected successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    await user.update({ isActive: false });
    res.json({ message: 'User deactivated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.update({
      password: req.body.password || 'djsce@123',
      mustChangePassword: true,
    });

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.bulkUploadStudents = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a CSV file' });
    }

    const results = [];
    const errors = [];
    const defaultPassword = 'djsce@123';

    const stream = fs.createReadStream(req.file.path).pipe(csv());

    for await (const row of stream) {
      try {
        const email = (row.email || '').toLowerCase().trim();
        if (!email) {
          errors.push({ row: 'unknown', reason: 'Missing email' });
          continue;
        }

        const existing = await User.findOne({ where: { email } });
        if (existing) {
          errors.push({ row: row.email, reason: 'Email already exists' });
          continue;
        }

        const user = await User.create({
          name: row.name,
          email,
          password: defaultPassword,
          role: 'STUDENT',
          sapId: row.sapId || row.sap_id,
          rollNo: row.rollNo || row.roll_no,
          year: row.year || 'TY',
          division: row.division || 'A',
          batch: row.batch || null,
          mustChangePassword: true,
          isActive: true,
          approvalStatus: 'APPROVED',
        });
        results.push(user.email);
      } catch (err) {
        errors.push({ row: row.email || 'unknown', reason: err.message });
      }
    }

    fs.unlinkSync(req.file.path);

    res.json({
      message: `Uploaded ${results.length} students successfully`,
      created: results.length,
      errors: errors.length,
      errorDetails: errors,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getFaculty = async (req, res) => {
  try {
    const faculty = await User.findAll({
      where: {
        role: { [Op.in]: ['FACULTY_COORDINATOR', 'HOD'] },
        isActive: true,
      },
      attributes: { exclude: ['password'] },
    });
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
