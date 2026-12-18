const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Teacher = sequelize.define('Teacher', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    nationalId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true
    },
    specialization: {
      type: DataTypes.STRING,
      allowNull: false
    },
    // نوع نیروی انسانی (جدید)
    type: {
      type: DataTypes.ENUM(
        'دبیر',
        'هنرآموز',
        'استادکار',
        'مدیر',
        'معاون',
        'سرپرست',
        'انباردار',
        'سایر'
      ),
      allowNull: false,
      defaultValue: 'دبیر'
    },
    workshop: {
      type: DataTypes.STRING,
      allowNull: true
    },
    experience: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    status: {
      type: DataTypes.ENUM('فعال', 'غیرفعال'),
      defaultValue: 'فعال'
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    }
  }, {
    tableName: 'teachers',
    timestamps: true
  });

  return Teacher;
};