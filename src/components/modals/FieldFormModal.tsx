import React, { useState, useEffect } from 'react';
import { Field, FieldBranch } from '../../types';
import { fieldsAPI } from '../../api/services';

interface FieldFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  field?: Field | null;
}

interface FormState {
  name: string;
  code: string;
  branch: FieldBranch;
  group: string;
  description: string;
  isActive: boolean;
}

const EMPTY_FORM: FormState = {
  name: '',
  code: '',
  branch: 'صنعت',
  group: '',
  description: '',
  isActive: true,
};

const BRANCHES: FieldBranch[] = ['صنعت', 'خدمات', 'کشاورزی', 'هنر'];

const FieldFormModal: React.FC<FieldFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  field = null,
}) => {
  const isEdit = !!field;

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // لیست گروه‌های موجود برای datalist (بر اساس شاخه انتخابی)
  const [availableGroups, setAvailableGroups] = useState<string[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(false);

  // بارگذاری مقادیر در حالت ویرایش
  useEffect(() => {
    if (isOpen) {
      if (field) {
        setForm({
          name: field.name || '',
          code: field.code || '',
          branch: field.branch || 'صنعت',
          group: field.group || '',
          description: field.description || '',
          isActive: field.isActive ?? true,
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setErrors({});
      setServerError(null);
    }
  }, [isOpen, field]);

  // بارگذاری گروه‌ها هنگام تغییر شاخه
  useEffect(() => {
    if (!isOpen) return;

    const loadGroups = async () => {
      setLoadingGroups(true);
      try {
        const res = await fieldsAPI.getGroups(form.branch);
        if (res.success && Array.isArray(res.data)) {
          // res.data می‌تواند آرایه‌ای از رشته‌ها یا آرایه‌ای از { group, branch } باشد
          const groupNames = res.data
            .map((item: any) => (typeof item === 'string' ? item : item.group))
            .filter((g: any) => typeof g === 'string' && g.trim());
          setAvailableGroups(groupNames);
        } else {
          setAvailableGroups([]);
        }
      } catch {
        setAvailableGroups([]);
      } finally {
        setLoadingGroups(false);
      }
    };

    loadGroups();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.branch, isOpen]);

  if (!isOpen) return null;

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key as string]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key as string];
        return next;
      });
    }
    setServerError(null);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!form.name.trim()) {
      newErrors.name = 'نام رشته الزامی است';
    } else if (form.name.trim().length < 2) {
      newErrors.name = 'نام رشته باید حداقل ۲ کاراکتر باشد';
    }

    if (!form.branch) {
      newErrors.branch = 'شاخه الزامی است';
    }

    if (!form.group.trim()) {
      newErrors.group = 'گروه الزامی است';
    }

    if (form.code.trim() && form.code.trim().length < 2) {
      newErrors.code = 'کد رشته اگر وارد می‌شود، باید حداقل ۲ کاراکتر باشد';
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
        code: form.code.trim() || null,
        branch: form.branch,
        group: form.group.trim(),
        description: form.description.trim() || undefined,
        isActive: form.isActive,
      };

      if (isEdit && field) {
        const response = await fieldsAPI.update(field.id, payload);
        if (response.success) {
          onSuccess('رشته با موفقیت به‌روزرسانی شد');
        } else {
          setServerError(response.message || 'خطا در به‌روزرسانی');
        }
      } else {
        const response = await fieldsAPI.create(payload);
        if (response.success) {
          onSuccess('رشته با موفقیت ایجاد شد');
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
            {isEdit ? 'ویرایش رشته' : 'ایجاد رشته جدید'}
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
              نام رشته <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="مثال: الکتروتکنیک"
              disabled={isSubmitting}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 disabled:opacity-50 ${
                errors.name
                  ? 'border-red-400 focus:ring-red-500/20'
                  : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
              }`}
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          {/* کد + شاخه */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">کد رشته</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setField('code', e.target.value)}
                placeholder="مثال: 210492"
                disabled={isSubmitting}
                dir="ltr"
                className={`w-full px-3 py-2 border rounded-lg text-sm text-center font-mono focus:outline-none focus:ring-2 disabled:opacity-50 ${
                  errors.code
                    ? 'border-red-400 focus:ring-red-500/20'
                    : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                }`}
              />
              {errors.code && <p className="text-xs text-red-500 mt-1">{errors.code}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">
                شاخه <span className="text-red-500">*</span>
              </label>
              <select
                value={form.branch}
                onChange={(e) => setField('branch', e.target.value as FieldBranch)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>

          {/* گروه با datalist */}
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">
              گروه <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              list="field-groups-datalist"
              value={form.group}
              onChange={(e) => setField('group', e.target.value)}
              placeholder="انتخاب از لیست یا تایپ نام جدید"
              disabled={isSubmitting}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 disabled:opacity-50 ${
                errors.group
                  ? 'border-red-400 focus:ring-red-500/20'
                  : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
              }`}
            />
            <datalist id="field-groups-datalist">
              {availableGroups.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
            <p className="text-[10px] text-slate-400 mt-1">
              {loadingGroups
                ? 'در حال بارگذاری گروه‌های موجود...'
                : availableGroups.length > 0
                ? `${availableGroups.length} گروه موجود در شاخه «${form.branch}» — می‌توانید انتخاب کنید یا نام جدید بنویسید`
                : 'هنوز گروهی در این شاخه ثبت نشده — اولین گروه را ایجاد کنید'}
            </p>
            {errors.group && <p className="text-xs text-red-500 mt-1">{errors.group}</p>}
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

          {/* فعال */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setField('isActive', e.target.checked)}
                disabled={isSubmitting}
                className="w-4 h-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
              />
              <span className="text-sm text-slate-700 font-medium">رشته فعال</span>
            </label>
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
                <span>{isEdit ? 'ذخیره تغییرات' : 'ایجاد رشته'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FieldFormModal;