const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    // ⭐ فیلدهای جدید: نام و نام خانوادگی جدا
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'نام الزامی است' }
      }
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: { msg: 'نام خانوادگی الزامی است' }
      }
    },
    // ⚠️ فیلد name حذف شد
    
    // ⭐ کد ملی، تنها شناسه لاگین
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

  // ⭐ Virtual field: نام کامل (برای سازگاری با کدهای قدیمی)
  User.prototype.getFullName = function () {
    return `${this.firstName} ${this.lastName}`.trim();
  };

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

  // حذف رمز عبور از خروجی JSON + اضافه کردن name مجازی
  User.prototype.toJSON = function () {
    const values = { ...this.get() };
    delete values.password;
    // ⭐ اضافه کردن name مجازی برای سازگاری با فرانت‌اند قدیمی
    values.name = `${values.firstName} ${values.lastName}`.trim();
    return values;
  };

  return User;
};