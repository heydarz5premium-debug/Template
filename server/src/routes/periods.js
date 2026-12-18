const express = require('express');
const router = express.Router();
const periodController = require('../controllers/periodController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// GET: همه نقش‌ها می‌توانند ببینند (برای نمایش برنامه هفتگی)
router.get('/',
  authorize('admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'),
  periodController.getAllPeriods
);

router.get('/:id', periodController.getPeriod);

// POST, PUT: فقط مدیران
router.post('/',
  authorize('admin', 'principal', 'vice_principal'),
  periodController.createPeriod
);

router.put('/:id',
  authorize('admin', 'principal', 'vice_principal'),
  periodController.updatePeriod
);

// DELETE: فقط admin و principal
router.delete('/:id',
  authorize('admin', 'principal'),
  periodController.deletePeriod
);

module.exports = router;