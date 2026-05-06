const { DataTypes, Model } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/sequelize');

class User extends Model {
  async matchPassword(enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
  }

  toJSON() {
    const values = { ...this.get() };
    values._id = values.id;
    delete values.password;
    return values;
  }
}

User.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    set(value) {
      this.setDataValue('email', value?.toLowerCase().trim());
    },
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM('ADMIN', 'STUDENT', 'FACULTY_COORDINATOR', 'HOD'),
    allowNull: false,
  },
  sapId: { type: DataTypes.STRING, allowNull: true },
  rollNo: { type: DataTypes.STRING, allowNull: true },
  year: {
    type: DataTypes.ENUM('SY', 'TY', 'Final Year'),
    allowNull: true,
  },
  division: { type: DataTypes.STRING, allowNull: true },
  batch: { type: DataTypes.STRING, allowNull: true },
  shortCode: { type: DataTypes.STRING, allowNull: true },
  department: { type: DataTypes.STRING, allowNull: false, defaultValue: 'AI & DS' },
  assignedYear: { type: DataTypes.STRING, allowNull: true },
  mustChangePassword: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  phone: { type: DataTypes.STRING, allowNull: true },
  approvalStatus: {
    type: DataTypes.ENUM('APPROVED', 'PENDING', 'REJECTED'),
    allowNull: false,
    defaultValue: 'APPROVED',
  },
  rejectionReason: { type: DataTypes.TEXT, allowNull: true },
  idCardProof: { type: DataTypes.STRING, allowNull: true },
}, {
  sequelize,
  modelName: 'User',
  tableName: 'users',
  timestamps: true,
  hooks: {
    beforeCreate: async (user) => {
      const salt = await bcrypt.genSalt(12);
      user.password = await bcrypt.hash(user.password, salt);
    },
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        const salt = await bcrypt.genSalt(12);
        user.password = await bcrypt.hash(user.password, salt);
      }
    },
  },
});

module.exports = User;
