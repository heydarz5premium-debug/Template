const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    // ⭐ کد ملی، تنها شناسه لاگین (جایگزین username)
    nationalId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: { msg: 'کد ملی الزامی است' },
        is: {
          args: /^\d{10}$/,
          msg: 'کد ملی باید دقیقاً ۱۰ رقم باشد'
        }
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'رمز عبور الزامی است' },
        len: { args: [6, 100], msg: 'رمز عبور باید حداقل ۶ کاراکتر باشد' }
      }
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: { msg: 'نام الزامی است' } }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: { isEmail: { msg: 'ایمیل نامعتبر است' } }
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true
    },

    // ⚠️ DEPRECATED — برای سازگاری موقت تا Phase 6
    // پس از Phase 6، از UserRole + Role استفاده کنید
    role: {
      type: DataTypes.ENUM('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
      allowNull: true,
      defaultValue: null,
      comment: 'DEPRECATED — از UserRole استفاده کنید'
    },
    // ⚠️ DEPRECATED — برای سازگاری موقت تا Phase 6
    additionalRoles: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: false,
      defaultValue: [],
      comment: 'DEPRECATED — از UserRole استفاده کنید'
    },

    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    tableName: 'users',
    timestamps: true,
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(user.password, salt);
        }
        if (user.additionalRoles && Array.isArray(user.additionalRoles)) {
          user.additionalRoles = [...new Set(user.additionalRoles)];
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) {
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(user.password, salt);
        }
        if (user.changed('additionalRoles') && Array.isArray(user.additionalRoles)) {
          user.additionalRoles = [...new Set(user.additionalRoles)];
        }
      }
    }
  });

  // متد بررسی رمز عبور
  User.prototype.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
  };

  // لیست همه نقش‌های این کاربر (legacy — deprecated)
  User.prototype.getAllRoles = function () {
    const roles = [];
    if (this.role) roles.push(this.role);
    if (Array.isArray(this.additionalRoles)) {
      roles.push(...this.additionalRoles);
    }
    return [...new Set(roles)];
  };

  // حذف رمز عبور از خروجی JSON
  User.prototype.toJSON = function () {
    const values = { ...this.get() };
    delete values.password;
    return values;
  };

  return User;
};