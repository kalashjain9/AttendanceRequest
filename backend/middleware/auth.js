const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - require authentication
const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(decoded.id);
      if (!user || !user.isActive) {
        return res.status(401).json({ message: 'Not authorized, user deactivated' });
      }
      req.user = user.toJSON();
      req.user._id = req.user.id;
      next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Role-based authorization
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: `Role ${req.user.role} is not authorized` });
    }
    next();
  };
};

// Check if user must change password
const checkPasswordChange = (req, res, next) => {
  if (req.user.mustChangePassword && req.path !== '/change-password') {
    return res.status(403).json({
      message: 'Password change required',
      mustChangePassword: true,
    });
  }
  next();
};

module.exports = { protect, authorize, checkPasswordChange };
