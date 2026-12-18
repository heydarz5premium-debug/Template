import React, { useState, useEffect } from 'react';
import { Semester, SemesterTerm } from '../../types';
import { semestersAPI } from '../../api/services';
import {
  autoFormatPersianDate,
  validatePersianDate,
  isAfterDate,
  normalizePersianDate,
} from '../../utils/dateInput';

interface SemesterFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  semester?: Semester | null;
}

interface FormState {
  name: string;
  academicYear: string;
  term: SemesterTerm;
  startDate: string;
  endDate: string;
  isActive: boolean;
  description: string;
}

const EMPTY_FORM: FormState = {
  name: '',
  academicYear: '',
  term: 'اول',
  startDate: '',
  endDate: '',
  isActive: false,
  description: '',
};

const SemesterFormModal: React.FC<SemesterFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  semester = null,
}) => {
  const isEdit = !!semester;

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // بارگذاری مقادیر در حالت ویرایش
  useEffect(() => {
    if (isOpen) {
      if (semester) {
        setForm({
          name: semester.name || '',
          academicYear: semester.academicYear || '',
          term: semester.term || 'اول',
          startDate: semester.startDate || '',
          endDate: semester.endDate || '',
          isActive: semester.isActive || false,
          description: semester.description || '',
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setErrors({});
      setServerError(null);
    }
  }, [isOpen, semester]);

  if (!isOpen) return null;

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // پاک کردن خطای همان فیلد
    if (errors[key as string]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key as string];
        return next;
      });
    }
    setServerError(null);
  };

  const handleStartDateChange = (raw: string) => {
    setField('startDate', autoFormatPersianDate(raw));
  };

  const handleEndDateChange = (raw: string) => {
    setField('endDate', autoFormatPersianDate(raw));
  };

  // اعتبارسنجی سمت کلاینت
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    // نام
    if (!form.name.trim()) {
      newErrors.name = 'نام نیمسال الزامی است';
    } else if (form.name.trim().length < 3) {
      newErrors.name = 'نام نیمسال باید حداقل ۳ کاراکتر باشد';
    }

    // سال تحصیلی
    if (!form.academicYear.trim()) {
      newErrors.academicYear = 'سال تحصیلی الزامی است';
    } else if (!/^\d{4}-\d{4}$/.test(form.academicYear.trim())) {
      newErrors.academicYear = 'فرمت سال تحصیلی باید YYYY-YYYY باشد (مثال: 1404-1405)';
    }

    // تاریخ شروع
    const startValidation = validatePersianDate(form.startDate);
    if (!startValidation.valid) {
      newErrors.startDate = startValidation.error || 'تاریخ شروع نامعتبر است';
    }

    // تاریخ پایان
    const endValidation = validatePersianDate(form.endDate);
    if (!endValidation.valid) {
      newErrors.endDate = endValidation.error || 'تاریخ پایان نامعتبر است';
    }

    // مقایسه
    if (startValidation.valid && endValidation.valid) {
      if (!isAfterDate(form.endDate, form.startDate)) {
        newErrors.endDate = 'تاریخ پایان باید بعد از تاریخ شروع باشد';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    setServerError(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        academicYear: form.academicYear.trim(),
        term: form.term,
        startDate: normalizePersianDate(form.startDate),
        endDate: normalizePersianDate(form.endDate),
        isActive: form.isActive,
        description: form.description.trim() || undefined,
      };

      if (isEdit && semester) {
        const response = await semestersAPI.update(semester.id, payload);
        if (response.success) {
          onSuccess('نیمسال با موفقیت به‌روزرسانی شد');
        } else {
          setServerError(response.message || 'خطا در به‌روزرسانی');
        }
      } else {
        const response = await semestersAPI.create(payload);
        if (response.success) {
          onSuccess('نیمسال با موفقیت ایجاد شد');
        } else {
          setServerError(response.message || 'خطا در ایجاد');
        }
      }
    } catch (err: any) {
      setServerError(err.response?.data?.message || 'خطا در ارتباط با سرور');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="font-bold text-slate-800">
            {isEdit ? 'ویرایش نیمسال' : 'ایجاد نیمسال جدید'}
          </h3>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 disabled:opacity-50"
          >
            <i className="fas fa-times text-slate-500 text-sm"></i>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* نام */}
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">
              نام نیمسال <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="مثال: نیمسال اول 1404-1405"
              disabled={isSubmitting}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 disabled:opacity-50 ${
                errors.name
                  ? 'border-red-400 focus:ring-red-500/20'
                  : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
              }`}
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          {/* سال + ترم */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">
                سال تحصیلی <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.academicYear}
                onChange={(e) => setField('academicYear', e.target.value)}
                placeholder="1404-1405"
                disabled={isSubmitting}
                dir="ltr"
                className={`w-full px-3 py-2 border rounded-lg text-sm text-center focus:outline-none focus:ring-2 disabled:opacity-50 ${
                  errors.academicYear
                    ? 'border-red-400 focus:ring-red-500/20'
                    : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                }`}
              />
              {errors.academicYear && <p className="text-xs text-red-500 mt-1">{errors.academicYear}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">
                ترم <span className="text-red-500">*</span>
              </label>
              <select
                value={form.term}
                onChange={(e) => setField('term', e.target.value as SemesterTerm)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
              >
                <option value="اول">اول</option>
                <option value="دوم">دوم</option>
                <option value="تابستان">تابستان</option>
              </select>
            </div>
          </div>

          {/* تاریخ شروع + پایان */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">
                تاریخ شروع <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                placeholder="1404/07/01"
                disabled={isSubmitting}
                dir="ltr"
                className={`w-full px-3 py-2 border rounded-lg text-sm text-center font-mono focus:outline-none focus:ring-2 disabled:opacity-50 ${
                  errors.startDate
                    ? 'border-red-400 focus:ring-red-500/20'
                    : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                }`}
              />
              <p className="text-[10px] text-slate-400 mt-1">مثال: 1404/07/01</p>
              {errors.startDate && <p className="text-xs text-red-500 mt-1">{errors.startDate}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">
                تاریخ پایان <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.endDate}
                onChange={(e) => handleEndDateChange(e.target.value)}
                placeholder="1404/10/30"
                disabled={isSubmitting}
                dir="ltr"
                className={`w-full px-3 py-2 border rounded-lg text-sm text-center font-mono focus:outline-none focus:ring-2 disabled:opacity-50 ${
                  errors.endDate
                    ? 'border-red-400 focus:ring-red-500/20'
                    : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                }`}
              />
              <p className="text-[10px] text-slate-400 mt-1">مثال: 1404/10/30</p>
              {errors.endDate && <p className="text-xs text-red-500 mt-1">{errors.endDate}</p>}
            </div>
          </div>

          {/* نیمسال فعال */}
          <div>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setField('isActive', e.target.checked)}
                disabled={isSubmitting}
                className="w-4 h-4 mt-0.5 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
              />
              <div>
                <span className="text-sm text-slate-700 font-medium">نیمسال فعال</span>
                <p className="text-[11px] text-amber-600 mt-0.5">
                  <i className="fas fa-exclamation-triangle text-[10px] ml-1"></i>
                  با فعال کردن این نیمسال، نیمسال فعال قبلی خودکار غیرفعال می‌شود
                </p>
              </div>
            </label>
          </div>

          {/* توضیحات */}
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">توضیحات</label>
            <textarea
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="توضیحات اختیاری"
              disabled={isSubmitting}
              rows={2}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50 resize-none"
            />
          </div>

          {/* Server Error */}
          {serverError && (
            <div className="bg-red-50 border-2 border-red-200 rounded-xl p-3 flex items-start gap-2">
              <i className="fas fa-exclamation-circle text-red-500 text-sm mt-0.5"></i>
              <p className="flex-1 text-xs text-red-700 leading-relaxed">{serverError}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 flex gap-2 justify-end sticky bottom-0 bg-white">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-50"
          >
            انصراف
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm text-white bg-emerald-500 rounded-lg hover:bg-emerald-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 min-w-[120px] justify-center"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>در حال ذخیره...</span>
              </>
            ) : (
              <>
                <i className="fas fa-save text-xs"></i>
                <span>{isEdit ? 'ذخیره تغییرات' : 'ایجاد نیمسال'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SemesterFormModal;