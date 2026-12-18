const { Setting } = require('../models');

// @desc    دریافت تمام تنظیمات
// @route   GET /api/settings
// @access  Private
exports.getAllSettings = async (req, res, next) => {
  try {
    const settings = await Setting.findAll();
    
    // تبدیل آرایه به آبجکت برای دسترسی آسان‌تر
    const settingsObj = {};
    settings.forEach(setting => {
      settingsObj[setting.key] = setting.value;
    });

    res.json({
      success: true,
      data: settingsObj
    });
  } catch (error) {
    next(error);
  }
};

// @desc    دریافت یک تنظیم خاص
// @route   GET /api/settings/:key
// @access  Private
exports.getSetting = async (req, res, next) => {
  try {
    const setting = await Setting.findByPk(req.params.key);
    
    if (!setting) {
      return res.status(404).json({
        success: false,
        message: 'تنظیم یافت نشد'
      });
    }

    res.json({
      success: true,
      data: {
        key: setting.key,
        value: setting.value
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی تنظیمات
// @route   PUT /api/settings
// @access  Private (admin, principal)
exports.updateSettings = async (req, res, next) => {
  try {
    const settings = req.body;
    
    // به‌روزرسانی یا ایجاد هر تنظیم
    for (const [key, value] of Object.entries(settings)) {
      await Setting.upsert({
        key,
        value: String(value),
        description: key
      });
    }

    res.json({
      success: true,
      message: 'تنظیمات با موفقیت ذخیره شد'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    به‌روزرسانی یک تنظیم خاص
// @route   PUT /api/settings/:key
// @access  Private (admin, principal)
exports.updateSetting = async (req, res, next) => {
  try {
    const { key } = req.params;
    const { value } = req.body;

    await Setting.upsert({
      key,
      value: String(value),
      description: key
    });

    res.json({
      success: true,
      message: 'تنظیم با موفقیت به‌روزرسانی شد'
    });
  } catch (error) {
    next(error);
  }
};
