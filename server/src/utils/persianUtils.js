// persianUtils.js — نرمال‌سازی متن فارسی برای مقایسه ایمن

/**
 * حذف ZWNJ (نیم‌فاصله) و نرمال‌سازی فاصله‌ها
 * @param {string} str
 * @returns {string}
 */
function normalizePersianText(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(/\u200c/g, ' ')  // ZWNJ (نیم‌فاصله) → فاصله
    .replace(/\u200f/g, '')   // RLM (Right-to-Left Mark)
    .replace(/\u200e/g, '')   // LRM (Left-to-Right Mark)
    .replace(/\u064a/g, '\u06cc') // ي عربی → ی فارسی
    .replace(/\u0643/g, '\u06a9') // ك عربی → ک فارسی
    .replace(/\s+/g, ' ')     // چند فاصله → یک فاصله
    .trim();
}

/**
 * نرمال‌سازی بهینه برای مقایسه: حذف همه فاصله‌ها و ZWNJ
 * @param {string} str
 * @returns {string}
 */
function stripPersian(str) {
  if (typeof str !== 'string') return str;
  return normalizePersianText(str).replace(/\s/g, '');
}

/**
 * تبدیل یک مقدار ورودی به مقدار معتبر در لیست داده‌شده
 * @param {string} input
 * @param {string[]} validValues
 * @returns {string|null} مقدار معتبر، یا null اگر مطابقتی پیدا نشد
 */
function matchEnumValue(input, validValues) {
  if (!input || !Array.isArray(validValues)) return null;
  const inputStripped = stripPersian(input);
  for (const valid of validValues) {
    if (stripPersian(valid) === inputStripped) {
      return valid;
    }
  }
  return null;
}

module.exports = {
  normalizePersianText,
  stripPersian,
  matchEnumValue,
};