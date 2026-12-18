// توابع کمکی برای فرم‌های تاریخ شمسی
// قابل استفاده در همه فرم‌های آینده (Semester, GatePass, Disciplinary, Attendance, ...)

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/**
 * تبدیل اعداد فارسی/عربی به لاتین
 * مثال: '۱۴۰۴/۰۷/۰۱' → '1404/07/01'
 */
export function toLatinDigits(str: string): string {
  if (!str) return '';
  return str
    .split('')
    .map((ch) => {
      const pIdx = PERSIAN_DIGITS.indexOf(ch);
      if (pIdx !== -1) return String(pIdx);
      const aIdx = ARABIC_DIGITS.indexOf(ch);
      if (aIdx !== -1) return String(aIdx);
      return ch;
    })
    .join('');
}

/**
 * فرمت خودکار: رشته‌ای از ارقام را به YYYY/MM/DD تبدیل می‌کند
 * مثال: '14040701' → '1404/07/01'
 *        '1404070'  → '1404/07/0'
 *        '14040'    → '1404/0'
 */
export function autoFormatPersianDate(input: string): string {
  const digits = toLatinDigits(input).replace(/[^\d]/g, '');
  let result = '';

  if (digits.length >= 1) {
    result += digits.slice(0, 4);
  }
  if (digits.length >= 5) {
    result += '/' + digits.slice(4, 6);
  }
  if (digits.length >= 7) {
    result += '/' + digits.slice(6, 8);
  }

  return result;
}

/**
 * نرمال‌سازی: '۱۴۰۴-۷-۱' → '1404/07/01'
 * (روز و ماه یک‌رقمی را با صفر پر می‌کند)
 */
export function normalizePersianDate(str: string): string {
  const digits = toLatinDigits(str).replace(/[^\d]/g, '');
  if (digits.length !== 8) return str;
  return `${digits.slice(0, 4)}/${digits.slice(4, 6)}/${digits.slice(6, 8)}`;
}

/**
 * اعتبارسنجی فرمت تاریخ شمسی (ساختاری، نه دقیق)
 * @returns {{ valid: boolean; error?: string }}
 */
export function validatePersianDate(str: string): { valid: boolean; error?: string } {
  if (!str || !str.trim()) {
    return { valid: false, error: 'تاریخ الزامی است' };
  }

  const normalized = toLatinDigits(str.trim()).replace(/-/g, '/');
  const parts = normalized.split('/');

  if (parts.length !== 3) {
    return { valid: false, error: 'فرمت تاریخ باید YYYY/MM/DD باشد' };
  }

  const [yearStr, monthStr, dayStr] = parts;
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);

  if (yearStr.length !== 4 || isNaN(year) || year < 1300 || year > 1500) {
    return { valid: false, error: 'سال باید ۴ رقم باشد (مثال: 1404)' };
  }
  if (isNaN(month) || month < 1 || month > 12) {
    return { valid: false, error: 'ماه باید بین ۱ تا ۱۲ باشد' };
  }
  if (isNaN(day) || day < 1 || day > 31) {
    return { valid: false, error: 'روز باید بین ۱ تا ۳۱ باشد' };
  }

  return { valid: true };
}

/**
 * آیا تاریخ ۱ معتبر و از تاریخ ۲ بزرگ‌تر است؟
 * فرض: هر دو به فرمت YYYY/MM/DD نرمال شده‌اند
 */
export function isAfterDate(date1: string, date2: string): boolean {
  const d1 = normalizePersianDate(date1);
  const d2 = normalizePersianDate(date2);
  // مقایسه رشته‌ای در فرمت YYYY/MM/DD درست کار می‌کند
  return d1 > d2;
}