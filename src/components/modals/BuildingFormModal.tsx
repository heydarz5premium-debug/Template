import React, { useState, useEffect } from 'react';
import { Building, BuildingType, Campus } from '../../types';
import { buildingsAPI, campusesAPI } from '../../api/services';

interface BuildingFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  building?: Building | null;
  defaultCampusId?: string;  // ⭐ جدید
}

interface FormState {
  campusId: string;
  name: string;
  code: string;
  type: BuildingType | '';
  description: string;
  isActive: boolean;
  sortOrder: string;
}

const EMPTY_FORM: FormState = {
  campusId: '',
  name: '',
  code: '',
  type: '',
  description: '',
  isActive: true,
  sortOrder: '0',
};

const BUILDING_TYPES: BuildingType[] = [
  'آموزشی',
  'کارگاهی',
  'اداری',
  'عمومی',
  'ورزشی',
  'خدماتی',
  'سایر',
];

const BuildingFormModal: React.FC<BuildingFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  building = null,
  defaultCampusId,
}) => {

  const isEdit = !!building;

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [loadingCampuses, setLoadingCampuses] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // بارگذاری Campusها
  useEffect(() => {
    if (!isOpen) return;

    const loadCampuses = async () => {
      setLoadingCampuses(true);
      try {
        const res = await campusesAPI.getAll({ isActive: true });
        if (res.success && Array.isArray(res.data)) {
          setCampuses(res.data);
          // اگر در حالت ایجاد و اولین Campus
          if (!isEdit) {
            setForm((prev) => {
              if (prev.campusId) return prev;
              const targetId =
                defaultCampusId && res.data.some((c: Campus) => c.id === defaultCampusId)
                  ? defaultCampusId
                  : res.data.length > 0
                  ? res.data[0].id
                  : '';
              return { ...prev, campusId: targetId };
            });
          }
        }
      } catch {
        setCampuses([]);
      } finally {
        setLoadingCampuses(false);
      }
    };

    loadCampuses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // بارگذاری مقادیر ویرایش
  useEffect(() => {
    if (isOpen) {
      if (building) {
        setForm({
          campusId: building.campusId || '',
          name: building.name || '',
          code: building.code || '',
          type: building.type || '',
          description: building.description || '',
          isActive: building.isActive ?? true,
          sortOrder: String(building.sortOrder ?? 0),
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setErrors({});
      setServerError(null);
    }
  }, [isOpen, building]);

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

    if (!form.campusId) {
      newErrors.campusId = 'انتخاب پردیس الزامی است';
    }

    if (!form.name.trim()) {
      newErrors.name = 'نام ساختمان الزامی است';
    } else if (form.name.trim().length < 2) {
      newErrors.name = 'نام ساختمان باید حداقل ۲ کاراکتر باشد';
    }

    if (!form.type) {
      newErrors.type = 'نوع ساختمان الزامی است';
    }

    if (form.sortOrder.trim()) {
      const num = parseInt(form.sortOrder, 10);
      if (isNaN(num) || num < 0) {
        newErrors.sortOrder = 'ترتیب نمایش باید عدد مثبت باشد';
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
        campusId: form.campusId,
        name: form.name.trim(),
        code: form.code.trim() || null,
        type: form.type as BuildingType,
        description: form.description.trim() || undefined,
        isActive: form.isActive,
        sortOrder: parseInt(form.sortOrder, 10) || 0,
      };

      if (isEdit && building) {
        const response = await buildingsAPI.update(building.id, payload);
        if (response.success) {
          onSuccess('ساختمان با موفقیت به‌روزرسانی شد');
        } else {
          setServerError(response.message || 'خطا در به‌روزرسانی');
        }
      } else {
        const response = await buildingsAPI.create(payload);
        if (response.success) {
          onSuccess('ساختمان با موفقیت ایجاد شد');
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

  const noCampusesAvailable = !loadingCampuses && campuses.length === 0;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="font-bold text-slate-800">
            {isEdit ? 'ویرایش ساختمان' : 'ایجاد ساختمان جدید'}
          </h3>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 disabled:opacity-50"
          >
            <i className="fas fa-times text-slate-500 text-sm"></i>
          </button>
        </div>

        {/* No Campuses Warning */}
        {noCampusesAvailable ? (
          <div className="p-6">
            <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-6 text-center">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-exclamation-triangle text-amber-500 text-2xl"></i>
              </div>
              <h4 className="font-bold text-amber-800 mb-2">ابتدا یک پردیس بسازید</h4>
              <p className="text-sm text-amber-700 leading-relaxed">
                برای ایجاد ساختمان، باید حداقل یک پردیس فعال وجود داشته باشد.
              </p>
            </div>
            <div className="flex gap-2 justify-end mt-4">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                بستن
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Body */}
            <div className="p-5 space-y-4">
              {/* Campus + Type */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">
                    پردیس <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.campusId}
                    onChange={(e) => setField('campusId', e.target.value)}
                    disabled={isSubmitting || loadingCampuses || isEdit}
                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                      errors.campusId
                        ? 'border-red-400 focus:ring-red-500/20'
                        : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                    }`}
                  >
                    {loadingCampuses ? (
                      <option>در حال بارگذاری...</option>
                    ) : (
                      campuses.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))
                    )}
                  </select>
                  {isEdit && (
                    <p className="text-[10px] text-slate-400 mt-1">
                      تغییر پردیس در این نسخه مجاز نیست
                    </p>
                  )}
                  {errors.campusId && <p className="text-xs text-red-500 mt-1">{errors.campusId}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">
                    نوع <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => setField('type', e.target.value as BuildingType | '')}
                    disabled={isSubmitting}
                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 disabled:opacity-50 ${
                      errors.type
                        ? 'border-red-400 focus:ring-red-500/20'
                        : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                    }`}
                  >
                    <option value="">— انتخاب کنید —</option>
                    {BUILDING_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  {errors.type && <p className="text-xs text-red-500 mt-1">{errors.type}</p>}
                </div>
              </div>

              {/* نام */}
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">
                  نام ساختمان <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="مثال: ساختمان آموزشی شماره ۱"
                  disabled={isSubmitting}
                  className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 disabled:opacity-50 ${
                    errors.name
                      ? 'border-red-400 focus:ring-red-500/20'
                      : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                  }`}
                />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
              </div>

              {/* کد + ترتیب */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">کد ساختمان</label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) => setField('code', e.target.value)}
                    placeholder="مثال: B-01"
                    disabled={isSubmitting}
                    dir="ltr"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-center font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">ترتیب نمایش</label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setField('sortOrder', e.target.value)}
                    placeholder="0"
                    min="0"
                    disabled={isSubmitting}
                    dir="ltr"
                    className={`w-full px-3 py-2 border rounded-lg text-sm text-center font-mono focus:outline-none focus:ring-2 disabled:opacity-50 ${
                      errors.sortOrder
                        ? 'border-red-400 focus:ring-red-500/20'
                        : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                    }`}
                  />
                  {errors.sortOrder && <p className="text-xs text-red-500 mt-1">{errors.sortOrder}</p>}
                </div>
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
                  <span className="text-sm text-slate-700 font-medium">ساختمان فعال</span>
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
                    <span>{isEdit ? 'ذخیره تغییرات' : 'ایجاد ساختمان'}</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BuildingFormModal;