// Middleware مدیریت خطاها
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // خطاهای Sequelize
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map(e => ({
      field: e.path,
      message: e.message
    }));
    return res.status(400).json({
      success: false,
      message: 'خطای اعتبارسنجی',
      errors
    });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      success: false,
      message: 'رکورد تکراری - این مقدار قبلاً ثبت شده است',
      errors: err.errors.map(e => ({
        field: e.path,
        message: e.message
      }))
    });
  }

  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      success: false,
      message: 'خطای مرجع - رکورد مرتبط یافت نشد'
    });
  }

  // خطاهای سفارشی
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message
    });
  }

  // خطای عمومی
  res.status(500).json({
    success: false,
    message: 'خطای داخلی سرور',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
};

// Middleware برای مسیرهای یافت نشده
const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `مسیر ${req.originalUrl} یافت نشد`
  });
};

module.exports = { errorHandler, notFound };
