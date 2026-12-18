// dateUtils.js — توابع کمکی تاریخ شمسی
// محاسبه هفته زوج/فرد بر اساس «روز-از-ماه شنبه همان هفته» (روش A)

const jalaali = require('jalaali-js');

// ترتیب روزها از شنبه تا جمعه (شنبه = 0)
const PERSIAN_DAYS = [
  'شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'
];

/**
 * تبدیل JS Date به اجزای تاریخ شمسی
 * @param {Date} date
 * @returns {{ jy: number, jm: number, jd: number }}
 */
function toPersianDate(date) {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0); // ظهر — برای جلوگیری از خطای منطقه زمانی
  return jalaali.toJalaali(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

/**
 * شماره روز هفته به سبک ایرانی (شنبه = 0، جمعه = 6)
 * @param {Date} date
 * @returns {number}
 */
function getPersianDayOfWeek(date) {
  // JS: Sunday=0, ..., Saturday=6
  // Persian: Saturday=0, Sunday=1, ..., Friday=6
  return (date.getDay() + 1) % 7;
}

/**
 * نام روز هفته به فارسی
 * @param {Date} date
 * @returns {string}
 */
function getPersianDayName(date) {
  return PERSIAN_DAYS[getPersianDayOfWeek(date)];
}

/**
 * پارس رشته تاریخ شمسی "1404/07/08" → { jy, jm, jd }
 * پشتیبانی از / و - و یک‌رقمی
 * @param {string} str
 * @returns {{ jy: number, jm: number, jd: number } | null}
 */
function parsePersianDateString(str) {
  if (!str || typeof str !== 'string') return null;
  const normalized = str.trim().replace(/-/g, '/');
  const parts = normalized.split('/');
  if (parts.length !== 3) return null;
  const jy = parseInt(parts[0], 10);
  const jm = parseInt(parts[1], 10);
  const jd = parseInt(parts[2], 10);
  if (isNaN(jy) || isNaN(jm) || isNaN(jd)) return null;
  if (jm < 1 || jm > 12) return null;
  if (jd < 1 || jd > 31) return null;
  return { jy, jm, jd };
}

/**
 * رشته تاریخ شمسی "1404/07/08" → JS Date
 * @param {string} str
 * @returns {Date | null}
 */
function persianStringToDate(str) {
  const parts = parsePersianDateString(str);
  if (!parts) return null;
  const { gy, gm, gd } = jalaali.toGregorian(parts.jy, parts.jm, parts.jd);
  return new Date(gy, gm - 1, gd, 12, 0, 0);
}

/**
 * JS Date → رشته تاریخ شمسی "1404/07/08"
 * @param {Date} date
 * @returns {string}
 */
function formatPersianDate(date) {
  const { jy, jm, jd } = toPersianDate(date);
  const pad = (n) => String(n).padStart(2, '0');
  return `${jy}/${pad(jm)}/${pad(jd)}`;
}

/**
 * شنبه هفته شامل این تاریخ را برمی‌گرداند
 * @param {Date} date
 * @returns {Date}
 */
function getSaturdayOfWeek(date) {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0);
  const dayOfWeek = getPersianDayOfWeek(d);
  d.setDate(d.getDate() - dayOfWeek);
  return d;
}

/**
 * زوج یا فرد بودن هفته (روش A: بر اساس روز-از-ماه شنبه)
 * @param {Date} date
 * @returns {'even' | 'odd'}
 */
function getWeekParity(date) {
  const saturday = getSaturdayOfWeek(date);
  const { jd } = toPersianDate(saturday);
  return jd % 2 === 0 ? 'even' : 'odd';
}

/**
 * آیا یک برنامه با weekParity مشخص، در تاریخ داده‌شده اجرا می‌شود؟
 * @param {'both' | 'even' | 'odd'} scheduleParity
 * @param {Date} date
 * @returns {boolean}
 */
function parityMatches(scheduleParity, date) {
  if (scheduleParity === 'both') return true;
  return getWeekParity(date) === scheduleParity;
}

module.exports = {
  PERSIAN_DAYS,
  toPersianDate,
  getPersianDayOfWeek,
  getPersianDayName,
  parsePersianDateString,
  persianStringToDate,
  formatPersianDate,
  getSaturdayOfWeek,
  getWeekParity,
  parityMatches,
};