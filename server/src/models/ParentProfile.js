const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ParentProfile = sequelize.define('ParentProfile', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    relation: {
      type: DataTypes.ENUM(
        'پدر',
        'مادر',
        'قیم قانونی',
        'سرپرست خانوادگی',
        'پدربزرگ',
        'مادربزرگ',
        'عمو',
        'عمه',
        'دایی',
        'خاله',
        'سایر'
      ),
      allowNull: false,
      defaultValue: 'پدر'
    },
    occupation: {
      type: DataTypes.STRING,
      allowNull: true
      // شغل
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    alternatePhone: {
      type: DataTypes.STRING,
      allowNull: true
      // شماره تماس دوم
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    tableName: 'parent_profiles',
    timestamps: true
  });

  return ParentProfile;
};