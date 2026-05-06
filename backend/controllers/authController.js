const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
};

const getRoleValue = (roleInput) => {
  const normalized = (roleInput || '').toString().trim().toUpperCase();
  if (normalized === 'COORDINATOR' || normalized === 'FACULTY_COORDINATOR') {
    return 'FACULTY_COORDINATOR';
  }
  if (normalized === 'HOD' || normalized === 'STUDENT') {
    return normalized;
  }
  return null;
};

// @desc    Register first-time user (pending admin approval)
// @route   POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const {
      role,
      firstName,
      lastName,
      name,
      email,
      password,
      sapId,
      phone,
      year,
    } = req.body;

    const mappedRole = getRoleValue(role);
    if (!mappedRole) {
      return res.status(400).json({ message: 'Role must be Student, Coordinator, or HOD' });
    }

    if (!email || !password || password.length < 6) {
      return res.status(400).json({ message: 'Email and password (min 6 chars) are required' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'ID card proof is required' });
    }

    const existing = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (existing) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    let resolvedName = '';
    const trimmedFirst = (firstName || '').trim();
    const trimmedLast = (lastName || '').trim();
    const trimmedName = (name || '').trim();

    if (mappedRole === 'STUDENT') {
      if (!trimmedFirst || !trimmedLast || !sapId || !year || !phone) {
        return res.status(400).json({
          message: 'For students, first name, last name, SAP ID, year, and phone are required',
        });
      }
      resolvedName = `${trimmedFirst} ${trimmedLast}`;
    } else {
      if (!trimmedName || !phone) {
        return res.status(400).json({ message: 'For coordinator/HOD, name and phone are required' });
      }
      resolvedName = trimmedName;
    }

    await User.create({
      name: resolvedName,
      email,
      password,
      role: mappedRole,
      sapId: mappedRole === 'STUDENT' ? sapId : null,
      year: mappedRole === 'STUDENT' ? year : null,
      phone,
      mustChangePassword: false,
      isActive: false,
      approvalStatus: 'PENDING',
      idCardProof: req.file.filename,
      rejectionReason: null,
    });

    res.status(201).json({
      message: 'Registration submitted successfully. You can login after admin approval.',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      if (user.approvalStatus === 'PENDING') {
        return res.status(401).json({ message: 'Your account is pending admin approval' });
      }
      if (user.approvalStatus === 'REJECTED') {
        return res.status(401).json({
          message: user.rejectionReason || 'Your registration was rejected. Contact admin.',
        });
      }
      return res.status(401).json({ message: 'Account is deactivated' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user.id);

    res.json({
      token,
      user: {
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
        sapId: user.sapId,
        rollNo: user.rollNo,
        year: user.year,
        division: user.division,
        batch: user.batch,
        department: user.department,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Change password
// @route   POST /api/auth/change-password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!await user.matchPassword(currentPassword)) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    user.password = newPassword;
    user.mustChangePassword = false;
    await user.save();

    const token = generateToken(user.id);
    res.json({ message: 'Password changed successfully', token });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
