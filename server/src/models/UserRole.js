const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const UserRole = sequelize.define('UserRole', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    },
    roleId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'roles', key: 'id' },
      onDelete: 'RESTRICT',
      onUpdate: 'CASCADE'
    },
    // subRoleId می‌تواند null باشد (مثلاً «پرسنل بدون زیر-نقش»)
    subRoleId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'sub_roles', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE'
    },
    // زمینه (context): برای والدین { childrenIds }, برای نماینده { classId, fieldId, gradeLevel }
    context: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: null
    },
    // برای انتصاب‌های موقت (نماینده کلاس) — تاریخ شمسی (مثل 1404/07/01)
    startDate: {
      type: DataTypes.STRING,
      allowNull: true
    },
    endDate: {
      type: DataTypes.STRING,
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'user_roles',
    timestamps: true,
    indexes: [
      { fields: ['userId', 'isActive'] },
      { fields: ['roleId'] },
      { fields: ['subRoleId'] },
      // یک کاربر نمی‌تواند هم‌زمان دو UserRole فعال با همان (roleId, subRoleId) داشته باشد
      {
        fields: ['userId', 'roleId', 'subRoleId'],
        unique: true,
        where: { isActive: true },
        name: 'user_roles_user_role_subrole_active_unique'
      }
    ]
  });

  return UserRole;
};