const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Workshop = sequelize.define('Workshop', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
      // مثال: "مکانیک خودرو و صنایع فلزی"
    },
    category: {
      type: DataTypes.ENUM(
        'مکانیک خودرو و صنایع فلزی',
        'الکتروتکنیک و الکترونیک',
        'تأسیسات و ماشین‌ابزار',
        'صنایع چوب و عمران',
        'سایر'
      ),
      allowNull: true
      // نوع/گروه کارگاه
    },
    field: {
      type: DataTypes.STRING,
      allowNull: true
      // DEPRECATED — رشته (متن آزاد قدیمی)
    },
    fieldId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'fields', key: 'id' }
      // رشته (FK جدید)
    },
    capacity: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    equipment: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: []
    },
    // مکان فیزیکی
    locationId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'locations', key: 'id' }
    },
    supervisorName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    supervisorId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'teachers', key: 'id' }
    },
    status: {
      type: DataTypes.ENUM('فعال', 'تعمیر', 'غیرفعال'),
      defaultValue: 'فعال'
    }
  }, {
    tableName: 'workshops',
    timestamps: true
  });

  return Workshop;
};