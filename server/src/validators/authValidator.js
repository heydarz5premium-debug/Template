const { z } = require('zod');

// ============ اسکیمای ورود ============
const loginSchema = z.object({
  nationalId: z.string().regex(/^\d{10}$/, 'کد ملی باید دقیقاً ۱۰ رقم باشد'),
  password: z.string().min(6, 'رمز عبور حداقل ۶ کاراکتر است'),
});

// ============ اسکیمای ثبت‌نام ============
const registerSchema = z.object({
  nationalId: z.string().regex(/^\d{10}$/, 'کد ملی باید دقیقاً ۱۰ رقم باشد'),
  password: z.string().min(6, 'رمز عبور حداقل ۶ کاراکتر است').max(100),
  name: z.string().min(2, 'نام حداقل ۲ کاراکتر است').max(100),
  email: z.string().email('ایمیل نامعتبر است').optional().or(z.literal('')),
  phone: z.string().optional(),
  role: z
    .enum(['admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'])
    .optional(),
});

// ============ اسکیمای تغییر رمز ============
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'رمز فعلی الزامی است'),
  newPassword: z.string().min(6, 'رمز جدید حداقل ۶ کاراکتر است').max(100),
});

// ============ اسکیمای انتخاب نقش ============
// ⭐ هم role (legacy) و هم userRoleId (جدید) را می‌پذیرد
const selectRoleSchema = z
  .object({
    role: z
      .enum(['admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'])
      .optional(),
    userRoleId: z.string().uuid('userRoleId باید UUID معتبر باشد').optional(),
    selectionToken: z.string().optional(),
  })
  .refine(
    (data) => data.role !== undefined || data.userRoleId !== undefined,
    {
      message: 'یکی از role یا userRoleId الزامی است',
      path: ['userRoleId'],
    }
  );

// ============ اسکیمای سوییچ نقش ============
// ⭐ هم role (legacy) و هم userRoleId (جدید) را می‌پذیرد
const switchRoleSchema = z
  .object({
    role: z
      .enum(['admin', 'principal', 'vice_principal', 'teacher', 'student', 'parent'])
      .optional(),
    userRoleId: z.string().uuid('userRoleId باید UUID معتبر باشد').optional(),
  })
  .refine(
    (data) => data.role !== undefined || data.userRoleId !== undefined,
    {
      message: 'یکی از role یا userRoleId الزامی است',
      path: ['userRoleId'],
    }
  );

module.exports = {
  loginSchema,
  registerSchema,
  changePasswordSchema,
  selectRoleSchema,
  switchRoleSchema,
};