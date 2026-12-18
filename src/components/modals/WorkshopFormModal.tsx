import React, { useState, useEffect, useRef } from 'react';
import { Workshop, WorkshopCategory, WorkshopStatus, Field, Location, Teacher } from '../../types';
import { workshopsAPI } from '../../api/services';

interface WorkshopFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  workshop?: Workshop | null;
  fields: Field[];
  locations: Location[];
  teachers: Teacher[];
}

interface FormState {
  name: string;
  category: WorkshopCategory | '';
  fieldId: string;
  locationId: string;
  supervisorId: string;
  capacity: string;
  equipment: string[];
  status: WorkshopStatus;
}

const EMPTY_FORM: FormState = {
  name: '',
  category: '',
  fieldId: '',
  locationId: '',
  supervisorId: '',
  capacity: '',
  equipment: [],
  status: 'فعال',
};

const CATEGORIES: WorkshopCategory[] = [
  'مکانیک خودرو و صنایع فلزی',
  'الکتروتکنیک و الکترونیک',
  'تأسیسات و ماشین‌ابزار',
  'صنایع چوب و عمران',
  'سایر',
];

const STATUSES: WorkshopStatus[] = ['فعال', 'تعمیر', 'غیرفعال'];

const WorkshopFormModal: React.FC<WorkshopFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  workshop = null,
  fields,
  locations,
  teachers,
}) => {
  const isEdit = !!workshop;

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // تجهیزات — input موقت
  const [equipmentInput, setEquipmentInput] = useState('');
  const equipmentInputRef = useRef<HTMLInputElement>(null);

  // بارگذاری مقادیر در حالت ویرایش
  useEffect(() => {
    if (isOpen) {
      if (workshop) {
        setForm({
          name: workshop.name || '',
          category: workshop.category || '',
          fieldId: workshop.fieldId || '',
          locationId: workshop.locationId || '',
          supervisorId: workshop.supervisorId || '',
          capacity: workshop.capacity !== null && workshop.capacity !== undefined ? String(workshop.capacity) : '',
          equipment: Array.isArray(workshop.equipment) ? workshop.equipment : [],
          status: workshop.status || 'فعال',
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setEquipmentInput('');
      setErrors({});
      setServerError(null);
    }
  }, [isOpen, workshop]);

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

  // افزودن تجهیز (با Enter یا کلیک روی دکمه)
  const handleAddEquipment = () => {
    const trimmed = equipmentInput.trim();
    if (!trimmed) return;
    if (form.equipment.includes(trimmed)) {
      setEquipmentInput('');
      return;
    }
    setField('equipment', [...form.equipment, trimmed]);
    setEquipmentInput('');
    equipmentInputRef.current?.focus();
  };

  const handleRemoveEquipment = (item: string) => {
    setField('equipment', form.equipment.filter((e) => e !== item));
  };

  const handleEquipmentKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddEquipment();
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!form.name.trim()) {
      newErrors.name = 'نام کارگاه الزامی است';
    } else if (form.name.trim().length < 2) {
      newErrors.name = 'نام کارگاه باید حداقل ۲ کاراکتر باشد';
    }

    if (form.capacity.trim()) {
      const capNum = parseInt(form.capacity, 10);
      if (isNaN(capNum) || capNum < 0) {
        newErrors.capacity = 'ظرفیت باید یک عدد مثبت باشد';
      } else if (capNum > 1000) {
        newErrors.capacity = 'ظرفیت نامعتبر است';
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
        category: form.category || null,
        fieldId: form.fieldId || null,
        locationId: form.locationId || null,
        supervisorId: form.supervisorId || null,
        capacity: form.capacity.trim() ? parseInt(form.capacity, 10) : null,
        equipment: form.equipment,
        status: form.status,
      };

      if (isEdit && workshop) {
        const response = await workshopsAPI.update(workshop.id, payload);
        if (response.success) {
          onSuccess('کارگاه با موفقیت به‌روزرسانی شد');
        } else {
          setServerError(response.message || 'خطا در به‌روزرسانی');
        }
      } else {
        const response = await workshopsAPI.create(payload);
        if (response.success) {
          onSuccess('کارگاه با موفقیت ایجاد شد');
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
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="font-bold text-slate-800">
            {isEdit ? 'ویرایش کارگاه' : 'ایجاد کارگاه جدید'}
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
              نام کارگاه <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="مثال: کارگاه سیستم مولد قدرت"
              disabled={isSubmitting}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 disabled:opacity-50 ${
                errors.name
                  ? 'border-red-400 focus:ring-red-500/20'
                  : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
              }`}
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          {/* دسته + رشته */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">دسته</label>
              <select
                value={form.category}
                onChange={(e) => setField('category', e.target.value as WorkshopCategory | '')}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
              >
                <option value="">— انتخاب نشده —</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">رشته</label>
              <select
                value={form.fieldId}
                onChange={(e) => setField('fieldId', e.target.value)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
              >
                <option value="">— انتخاب نشده —</option>
                {fields.map((f) => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* مکان + سرپرست */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">مکان فیزیکی</label>
              <select
                value={form.locationId}
                onChange={(e) => setField('locationId', e.target.value)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
              >
                <option value="">— انتخاب نشده —</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">سرپرست</label>
              <select
                value={form.supervisorId}
                onChange={(e) => setField('supervisorId', e.target.value)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
              >
                <option value="">— انتخاب نشده —</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>
                ))}
              </select>
            </div>
          </div>

          {/* ظرفیت + وضعیت */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">ظرفیت</label>
              <input
                type="number"
                value={form.capacity}
                onChange={(e) => setField('capacity', e.target.value)}
                placeholder="اختیاری — مثلاً 20"
                min="0"
                max="1000"
                disabled={isSubmitting}
                dir="ltr"
                className={`w-full px-3 py-2 border rounded-lg text-sm text-center font-mono focus:outline-none focus:ring-2 disabled:opacity-50 ${
                  errors.capacity
                    ? 'border-red-400 focus:ring-red-500/20'
                    : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                }`}
              />
              {errors.capacity && <p className="text-xs text-red-500 mt-1">{errors.capacity}</p>}
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1 block">وضعیت</label>
              <select
                value={form.status}
                onChange={(e) => setField('status', e.target.value as WorkshopStatus)}
                disabled={isSubmitting}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* تجهیزات — tag input */}
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">تجهیزات</label>
            <div className="flex gap-2">
              <input
                ref={equipmentInputRef}
                type="text"
                value={equipmentInput}
                onChange={(e) => setEquipmentInput(e.target.value)}
                onKeyDown={handleEquipmentKeyDown}
                placeholder="نام تجهیز را تایپ کنید و Enter بزنید"
                disabled={isSubmitting}
                className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
              />
              <button
                type="button"
                onClick={handleAddEquipment}
                disabled={isSubmitting || !equipmentInput.trim()}
                className="px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <i className="fas fa-plus text-xs"></i>
              </button>
            </div>

            {/* Tag list */}
            {form.equipment.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.equipment.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-1 rounded-lg text-xs"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveEquipment(item)}
                      disabled={isSubmitting}
                      className="text-emerald-600 hover:text-emerald-800 disabled:opacity-50"
                    >
                      <i className="fas fa-times text-[10px]"></i>
                    </button>
                  </span>
                ))}
              </div>
            )}
            <p className="text-[10px] text-slate-400 mt-1">
              {form.equipment.length > 0 ? `${form.equipment.length} تجهیز ثبت‌شده` : 'هنوز تجهیزی ثبت نشده'}
            </p>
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
                <span>{isEdit ? 'ذخیره تغییرات' : 'ایجاد کارگاه'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkshopFormModal;