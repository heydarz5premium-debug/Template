import React, { useState, useEffect } from 'react';
import { Floor, Building } from '../../types';
import { floorsAPI, buildingsAPI } from '../../api/services';

interface FloorFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  floor?: Floor | null;
  defaultBuildingId?: string;
}

interface FormState {
  buildingId: string;
  name: string;
  floorNumber: string;
  sortOrder: string;
  description: string;
  isActive: boolean;
}

const EMPTY_FORM: FormState = {
  buildingId: '',
  name: '',
  floorNumber: '',
  sortOrder: '',
  description: '',
  isActive: true,
};

const FloorFormModal: React.FC<FloorFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  floor = null,
  defaultBuildingId,
}) => {
  const isEdit = !!floor;

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loadingBuildings, setLoadingBuildings] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const loadBuildings = async () => {
      setLoadingBuildings(true);
      try {
        const res = await buildingsAPI.getAll({ isActive: true });
        if (res.success && Array.isArray(res.data)) {
          setBuildings(res.data);
          if (!isEdit && !form.buildingId && res.data.length > 0) {
            setForm((prev) => ({
              ...prev,
              buildingId: defaultBuildingId || res.data[0].id,
            }));
          }
        }
      } catch {
        setBuildings([]);
      } finally {
        setLoadingBuildings(false);
      }
    };

    loadBuildings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      if (floor) {
        setForm({
          buildingId: floor.buildingId || '',
          name: floor.name || '',
          floorNumber: String(floor.floorNumber ?? ''),
          sortOrder: String(floor.sortOrder ?? ''),
          description: floor.description || '',
          isActive: floor.isActive ?? true,
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setErrors({});
      setServerError(null);
    }
  }, [isOpen, floor]);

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

    if (!form.buildingId) {
      newErrors.buildingId = 'انتخاب ساختمان الزامی است';
    }

    if (!form.name.trim()) {
      newErrors.name = 'نام طبقه الزامی است';
    } else if (form.name.trim().length < 1) {
      newErrors.name = 'نام طبقه نمی‌تواند خالی باشد';
    }

    if (form.floorNumber.trim() === '') {
      newErrors.floorNumber = 'شماره طبقه الزامی است';
    } else if (isNaN(parseInt(form.floorNumber, 10))) {
      newErrors.floorNumber = 'شماره طبقه باید عدد باشد';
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
      const floorNum = parseInt(form.floorNumber, 10);
      const payload: any = {
        buildingId: form.buildingId,
        name: form.name.trim(),
        floorNumber: floorNum,
        description: form.description.trim() || undefined,
        isActive: form.isActive,
      };

      // sortOrder: اگر خالی بود، ارسال نکن (بک‌اند خودش = floorNumber * 10 می‌گذارد)
      if (form.sortOrder.trim()) {
        payload.sortOrder = parseInt(form.sortOrder, 10);
      }

      if (isEdit && floor) {
        const response = await floorsAPI.update(floor.id, payload);
        if (response.success) {
          onSuccess('طبقه با موفقیت به‌روزرسانی شد');
        } else {
          setServerError(response.message || 'خطا در به‌روزرسانی');
        }
      } else {
        const response = await floorsAPI.create(payload);
        if (response.success) {
          onSuccess('طبقه با موفقیت ایجاد شد');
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

  const noBuildingsAvailable = !loadingBuildings && buildings.length === 0;
  const floorNumPreview = form.floorNumber.trim() ? parseInt(form.floorNumber, 10) : null;
  const autoSortOrder = floorNumPreview !== null && !isNaN(floorNumPreview) ? floorNumPreview * 10 : null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="font-bold text-slate-800">
            {isEdit ? 'ویرایش طبقه' : 'ایجاد طبقه جدید'}
          </h3>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 disabled:opacity-50"
          >
            <i className="fas fa-times text-slate-500 text-sm"></i>
          </button>
        </div>

        {noBuildingsAvailable ? (
          <div className="p-6">
            <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-6 text-center">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-exclamation-triangle text-amber-500 text-2xl"></i>
              </div>
              <h4 className="font-bold text-amber-800 mb-2">ابتدا یک ساختمان بسازید</h4>
              <p className="text-sm text-amber-700 leading-relaxed">
                برای ایجاد طبقه، باید حداقل یک ساختمان فعال وجود داشته باشد.
              </p>
            </div>
            <div className="flex gap-2 justify-end mt-4">
              <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200">
                بستن
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="p-5 space-y-4">
              {/* ساختمان */}
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">
                  ساختمان <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.buildingId}
                  onChange={(e) => setField('buildingId', e.target.value)}
                  disabled={isSubmitting || loadingBuildings || isEdit}
                  className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                    errors.buildingId
                      ? 'border-red-400 focus:ring-red-500/20'
                      : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                  }`}
                >
                  {loadingBuildings ? (
                    <option>در حال بارگذاری...</option>
                  ) : (
                    buildings.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))
                  )}
                </select>
                {isEdit && (
                  <p className="text-[10px] text-slate-400 mt-1">تغییر ساختمان در این نسخه مجاز نیست</p>
                )}
                {errors.buildingId && <p className="text-xs text-red-500 mt-1">{errors.buildingId}</p>}
              </div>

              {/* نام */}
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">
                  نام طبقه <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="مثال: همکف، اول، دوم، زیرزمین ۱"
                  disabled={isSubmitting}
                  className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 disabled:opacity-50 ${
                    errors.name
                      ? 'border-red-400 focus:ring-red-500/20'
                      : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                  }`}
                />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
              </div>

              {/* شماره طبقه + ترتیب */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">
                    شماره طبقه <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={form.floorNumber}
                    onChange={(e) => setField('floorNumber', e.target.value)}
                    placeholder="0 (همکف)، 1، -1، ..."
                    disabled={isSubmitting}
                    dir="ltr"
                    className={`w-full px-3 py-2 border rounded-lg text-sm text-center font-mono focus:outline-none focus:ring-2 disabled:opacity-50 ${
                      errors.floorNumber
                        ? 'border-red-400 focus:ring-red-500/20'
                        : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                    }`}
                  />
                  <p className="text-[10px] text-slate-400 mt-1">منفی = زیرزمین، 0 = همکف</p>
                  {errors.floorNumber && <p className="text-xs text-red-500 mt-1">{errors.floorNumber}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">ترتیب نمایش</label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setField('sortOrder', e.target.value)}
                    placeholder={autoSortOrder !== null ? `خودکار: ${autoSortOrder}` : 'خودکار'}
                    min="0"
                    disabled={isSubmitting}
                    dir="ltr"
                    className={`w-full px-3 py-2 border rounded-lg text-sm text-center font-mono focus:outline-none focus:ring-2 disabled:opacity-50 ${
                      errors.sortOrder
                        ? 'border-red-400 focus:ring-red-500/20'
                        : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                    }`}
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    {autoSortOrder !== null ? `پیش‌فرض بر اساس شماره: ${autoSortOrder}` : 'اگر خالی = شماره طبقه × ۱۰'}
                  </p>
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
                  <span className="text-sm text-slate-700 font-medium">طبقه فعال</span>
                </label>
              </div>

              {serverError && (
                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-3 flex items-start gap-2">
                  <i className="fas fa-exclamation-circle text-red-500 text-sm mt-0.5"></i>
                  <p className="flex-1 text-xs text-red-700 leading-relaxed">{serverError}</p>
                </div>
              )}
            </div>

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
                    <span>{isEdit ? 'ذخیره تغییرات' : 'ایجاد طبقه'}</span>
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

export default FloorFormModal;