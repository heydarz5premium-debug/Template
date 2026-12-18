require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const { sequelize, testConnection } = require('./config/database');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const roleRoutes = require('./routes/roles');              // ⭐ جدید
const permissionRoutes = require('./routes/permissions');  // ⭐ جدید
const subRoleRoutes = require('./routes/subRoles');  // ⭐ جدید
const userRoleRoutes = require('./routes/userRoles');  // ⭐ جدید
const studentRoutes = require('./routes/students');
const teacherRoutes = require('./routes/teachers');
const courseRoutes = require('./routes/courses');
const workshopRoutes = require('./routes/workshops');
const attendanceRoutes = require('./routes/attendance');
const gradeRoutes = require('./routes/grades');
const settingRoutes = require('./routes/settings');
const periodRoutes = require('./routes/periods');
const semesterRoutes = require('./routes/semesters');
const campusRoutes = require('./routes/campuses');
const buildingRoutes = require('./routes/buildings');
const floorRoutes = require('./routes/floors');
const locationRoutes = require('./routes/locations');
const fieldRoutes = require('./routes/fields');
const scheduleRoutes = require('./routes/schedules');
const disciplinaryRoutes = require('./routes/disciplinary');
const gatePassRoutes = require('./routes/gatePasses');
const classRepresentativeRoutes = require('./routes/classRepresentatives');
const studentGroupRoutes = require('./routes/studentGroups');

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'تعداد تلاش‌های ورود بیش از حد مجاز است. لطفاً ۱۵ دقیقه صبر کنید.' },
});

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: (req) => req.method === 'GET',
  message: { success: false, message: 'تعداد درخواست‌های نوشتن بیش از حد مجاز است. لطفاً کمی صبر کنید.' },
});

const readLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1000,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: (req) => req.method !== 'GET',
  message: { success: false, message: 'تعداد درخواست‌ها بیش از حد مجاز است. لطفاً کمی صبر کنید.' },
});

app.use('/api', writeLimiter);
app.use('/api', readLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(morgan('dev'));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/roles', roleRoutes);                         // ⭐ جدید
app.use('/api/permissions', permissionRoutes);             // ⭐ جدید
app.use('/api/subroles', subRoleRoutes);  // ⭐ جدید
app.use('/api/userroles', userRoleRoutes);  // ⭐ جدید
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/workshops', workshopRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/grades', gradeRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/periods', periodRoutes);
app.use('/api/semesters', semesterRoutes);
app.use('/api/campuses', campusRoutes);
app.use('/api/buildings', buildingRoutes);
app.use('/api/floors', floorRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/fields', fieldRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/disciplinary', disciplinaryRoutes);
app.use('/api/gate-passes', gatePassRoutes);
app.use('/api/class-representatives', classRepresentativeRoutes);
app.use('/api/student-groups', studentGroupRoutes);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🎓 به API سامانه مدیریت هنرستان خوش آمدید',
    version: '2.2.0',
  });
});

app.get('/api/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ success: true, status: 'healthy', database: 'connected' });
  } catch (error) {
    res.status(500).json({ success: false, status: 'unhealthy' });
  }
});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await testConnection();

    app.listen(PORT, () => {
      console.log(`
╔═══════════════════════════════════════════════════════════╗
║   🎓 سامانه مدیریت هنرستان - Backend API v2.2.0           ║
║   🔒 امنیت: Helmet + HttpOnly Cookies + Rate Limit v2     ║
║   🗂️  Migrations: sequelize-cli (manual/CI)               ║
║   🔐 RBAC: Role + Permission + UserRole                   ║
║   🚀 پورت: ${PORT}                                           ║
╚═══════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ خطا در شروع سرور:', error);
    process.exit(1);
  }
};

startServer();