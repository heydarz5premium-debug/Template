import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Location, LocationType, LocationStatus,
  Campus, Building, Floor, User,
} from '../../types';
import {
  locationsAPI, campusesAPI, buildingsAPI, floorsAPI, usersAPI,
} from '../../api/services';

interface LocationFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  location?: Location | null;
  defaultCampusId?: string;
  defaultBuildingId?: string;
  defaultFloorId?: string;
  defaultParentLocationId?: string;
}

interface FormState {
  campusId: string;
  buildingId: string;
  floorId: string;
  parentLocationId: string;
  name: string;
  code: string;
  type: LocationType | '';
  area: string;
  capacity: string;
  equipment: string[];
  responsiblePersonId: string;
  status: LocationStatus;
  sortOrder: string;
  description: string;
}

const EMPTY_FORM: FormState = {
  campusId: '',
  buildingId: '',
  floorId: '',
  parentLocationId: '',
  name: '',
  code: '',
  type: '',
  area: '',
  capacity: '',
  equipment: [],
  responsiblePersonId: '',
  status: 'فعال',
  sortOrder: '0',
  description: '',
};

const LOCATION_TYPES: LocationType[] = [
  'کلاس', 'کارگاه', 'آزمایشگاه',
  'سالن ورزشی', 'زمین ورزشی', 'دفتر',
  'سالن اجتماعات', 'سالن امتحانات', 'کتابخانه',
  'نمازخانه', 'بوفه', 'انبار',
  'اتاق سرور', 'اتاق نگهبانی', 'پارکینگ',
  'سرویس بهداشتی', 'سایر',
];

const LOCATION_STATUSES: LocationStatus[] = ['فعال', 'غیرفعال', 'در حال تعمیر'];

const ALLOWED_RESPONSIBLE_ROLES = ['admin', 'principal', 'vice_principal', 'teacher'];

const LocationFormModal: React.FC<LocationFormModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  location = null,
  defaultCampusId,
  defaultBuildingId,
  defaultFloorId,
  defaultParentLocationId,
}) => {
  const isEdit = !!location;

  // ============ Hooks (همه قبل از return) ============
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [equipmentInput, setEquipmentInput] = useState('');
  const equipmentInputRef = useRef<HTMLInputElement>(null);

  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [allLocations, setAllLocations] = useState<Location[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingRefs, setLoadingRefs] = useState(false);

  // بارگذاری همه داده‌های مرجع
  useEffect(() => {
    if (!isOpen) return;

    const loadRefs = async () => {
      setLoadingRefs(true);
      try {
        const [campusesRes, buildingsRes, floorsRes, locationsRes, usersRes] =
          await Promise.all([
            campusesAPI.getAll({ isActive: true }),
            buildingsAPI.getAll(),
            floorsAPI.getAll(),
            locationsAPI.getAll(),
            usersAPI.getAll({ isActive: true }),
          ]);

        if (campusesRes.success) setCampuses(campusesRes.data || []);
        if (buildingsRes.success) setBuildings(buildingsRes.data || []);
        if (floorsRes.success) setFloors(floorsRes.data || []);
        if (locationsRes.success) setAllLocations(locationsRes.data || []);
        if (usersRes.success) setUsers(usersRes.data || []);

        if (!isEdit) {
          setForm((prev) => {
            if (prev.campusId) return prev;
            const targetCampusId =
              defaultCampusId && campusesRes.data?.some((c: any) => c.id === defaultCampusId)
                ? defaultCampusId
                : campusesRes.data?.[0]?.id || '';
            return {
              ...prev,
              campusId: targetCampusId,
              buildingId: defaultBuildingId || '',
              floorId: defaultFloorId || '',
              parentLocationId: defaultParentLocationId || '',
            };
          });
        }
      } catch (err) {
        console.error('خطا در بارگذاری داده‌ها:', err);
      } finally {
        setLoadingRefs(false);
      }
    };

    loadRefs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // بارگذاری مقادیر ویرایش
  useEffect(() => {
    if (isOpen) {
      if (location) {
        setForm({
          campusId: location.campusId || '',
          buildingId: location.buildingId || '',
          floorId: location.floorId || '',
          parentLocationId: location.parentLocationId || '',
          name: location.name || '',
          code: location.code || '',
          type: location.type || '',
          area: location.area !== null && location.area !== undefined ? String(location.area) : '',
          capacity: location.capacity !== null && location.capacity !== undefined ? String(location.capacity) : '',
          equipment: Array.isArray(location.equipment) ? location.equipment : [],
          responsiblePersonId: location.responsiblePersonId || '',
          status: location.status || 'فعال',
          sortOrder: String(location.sortOrder ?? 0),
          description: location.description || '',
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setEquipmentInput('');
      setErrors({});
      setServerError(null);
    }
  }, [isOpen, location]);

  // ============ لیست‌های وابسته (useMemo — قبل از return) ============
  const availableBuildings = useMemo(() => {
    return buildings.filter(
      (b) => b.campusId === form.campusId && b.effectiveIsActive !== false
    );
  }, [buildings, form.campusId]);

  const availableFloors = useMemo(() => {
    if (!form.buildingId) return [];
    return floors.filter(
      (f) => f.buildingId === form.buildingId && f.isActive
    );
  }, [floors, form.buildingId]);

  const availableParents = useMemo(() => {
    if (!form.campusId) return [];
    return allLocations.filter(
      (l) => l.campusId === form.campusId && l.id !== location?.id
    );
  }, [allLocations, form.campusId, location]);

  const availableResponsibles = useMemo(() => {
    return users.filter((u) => {
      const userRoles = [u.role, ...(u.additionalRoles || [])];
      return userRoles.some((r) => ALLOWED_RESPONSIBLE_ROLES.includes(r));
    });
  }, [users]);

  // ============ Early return (بعد از همه hooks) ============
  if (!isOpen) return null;

  // ============ Handlers ============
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

  const handleCampusChange = (campusId: string) => {
    setForm((prev) => ({
      ...prev,
      campusId,
      buildingId: '',
      floorId: '',
      parentLocationId: '',
    }));
    setServerError(null);
  };

  const handleBuildingChange = (buildingId: string) => {
    setForm((prev) => ({
      ...prev,
      buildingId,
      floorId: '',
    }));
    setServerError(null);
  };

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

    if (!form.campusId) {
      newErrors.campusId = 'انتخاب پردیس الزامی است';
    }
    if (!form.name.trim()) {
      newErrors.name = 'نام فضا الزامی است';
    }
    if (!form.type) {
      newErrors.type = 'نوع فضا الزامی است';
    }

    if (form.area.trim()) {
      const area = parseFloat(form.area);
      if (isNaN(area) || area < 0) {
        newErrors.area = 'مساحت باید عدد مثبت باشد';
      }
    }

    if (form.capacity.trim()) {
      const cap = parseInt(form.capacity, 10);
      if (isNaN(cap) || cap < 0) {
        newErrors.capacity = 'ظرفیت باید عدد مثبت باشد';
      }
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
        buildingId: form.buildingId || null,
        floorId: form.floorId || null,
        parentLocationId: form.parentLocationId || null,
        name: form.name.trim(),
        code: form.code.trim() || null,
        type: form.type as LocationType,
        area: form.area.trim() ? parseFloat(form.area) : null,
        capacity: form.capacity.trim() ? parseInt(form.capacity, 10) : null,
        equipment: form.equipment,
        responsiblePersonId: form.responsiblePersonId || null,
        status: form.status,
        sortOrder: parseInt(form.sortOrder, 10) || 0,
        description: form.description.trim() || undefined,
      };

      if (isEdit && location) {
        const response = await locationsAPI.update(location.id, payload);
        if (response.success) {
          onSuccess('فضا با موفقیت به‌روزرسانی شد');
        } else {
          setServerError(response.message || 'خطا در به‌روزرسانی');
        }
      } else {
        const response = await locationsAPI.create(payload);
        if (response.success) {
          onSuccess('فضا با موفقیت ایجاد شد');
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

  const noCampusesAvailable = !loadingRefs && campuses.length === 0;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="font-bold text-slate-800">
            {isEdit ? 'ویرایش فضا' : 'ایجاد فضای جدید'}
          </h3>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 disabled:opacity-50"
          >
            <i className="fas fa-times text-slate-500 text-sm"></i>
          </button>
        </div>

        {noCampusesAvailable ? (
          <div className="p-6">
            <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-6 text-center">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-exclamation-triangle text-amber-500 text-2xl"></i>
              </div>
              <h4 className="font-bold text-amber-800 mb-2">ابتدا یک پردیس بسازید</h4>
              <p className="text-sm text-amber-700 leading-relaxed">
                برای ایجاد فضا، باید حداقل یک پردیس فعال وجود داشته باشد.
              </p>
            </div>
            <div className="flex justify-end mt-4">
              <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200">
                بستن
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="p-5 space-y-4">
              {/* ردیف ۱ */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">
                    پردیس <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.campusId}
                    onChange={(e) => handleCampusChange(e.target.value)}
                    disabled={isSubmitting || loadingRefs || isEdit}
                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                      errors.campusId
                        ? 'border-red-400 focus:ring-red-500/20'
                        : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                    }`}
                  >
                    {loadingRefs ? (
                      <option>در حال بارگذاری...</option>
                    ) : (
                      campuses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)
                    )}
                  </select>
                  {isEdit && (
                    <p className="text-[10px] text-slate-400 mt-1">تغییر پردیس مجاز نیست</p>
                  )}
                  {errors.campusId && <p className="text-xs text-red-500 mt-1">{errors.campusId}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">
                    نام فضا <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setField('name', e.target.value)}
                    placeholder="مثال: کلاس ۲۰۱"
                    disabled={isSubmitting}
                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 disabled:opacity-50 ${
                      errors.name
                        ? 'border-red-400 focus:ring-red-500/20'
                        : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                    }`}
                  />
                  {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                </div>
              </div>

              {/* ردیف ۲ */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">ساختمان (اختیاری)</label>
                  <select
                    value={form.buildingId}
                    onChange={(e) => handleBuildingChange(e.target.value)}
                    disabled={isSubmitting || loadingRefs || availableBuildings.length === 0}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="">— بدون ساختمان (فضای مستقل) —</option>
                    {availableBuildings.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">طبقه (اختیاری)</label>
                  <select
                    value={form.floorId}
                    onChange={(e) => setField('floorId', e.target.value)}
                    disabled={isSubmitting || !form.buildingId || availableFloors.length === 0}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="">— بدون طبقه —</option>
                    {availableFloors.map((f) => (
                      <option key={f.id} value={f.id}>{f.name} (شماره {f.floorNumber})</option>
                    ))}
                  </select>
                  {!form.buildingId && (
                    <p className="text-[10px] text-slate-400 mt-1">ابتدا ساختمان را انتخاب کنید</p>
                  )}
                </div>
              </div>

              {/* ردیف ۳ */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">
                    نوع <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => setField('type', e.target.value as LocationType | '')}
                    disabled={isSubmitting}
                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 disabled:opacity-50 ${
                      errors.type
                        ? 'border-red-400 focus:ring-red-500/20'
                        : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                    }`}
                  >
                    <option value="">— انتخاب کنید —</option>
                    {LOCATION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {errors.type && <p className="text-xs text-red-500 mt-1">{errors.type}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">کد فضا (اختیاری)</label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) => setField('code', e.target.value)}
                    placeholder="مثال: R-201"
                    disabled={isSubmitting}
                    dir="ltr"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-center font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
                  />
                </div>
              </div>

              {/* ردیف ۴ */}
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">فضای والد (اختیاری)</label>
                <select
                  value={form.parentLocationId}
                  onChange={(e) => setField('parentLocationId', e.target.value)}
                  disabled={isSubmitting || loadingRefs}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
                >
                  <option value="">— بدون والد (فضای سطح اول) —</option>
                  {availableParents.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} {p.code ? `(${p.code})` : ''}</option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-400 mt-1">
                  برای تعریف زیرفضا (مثلاً اتاق سرور داخل کلاس)
                </p>
              </div>

              {/* ردیف ۵ */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">مساحت (m²)</label>
                  <input
                    type="number"
                    value={form.area}
                    onChange={(e) => setField('area', e.target.value)}
                    placeholder="مثال: 60"
                    min="0"
                    step="0.01"
                    disabled={isSubmitting}
                    dir="ltr"
                    className={`w-full px-3 py-2 border rounded-lg text-sm text-center font-mono focus:outline-none focus:ring-2 disabled:opacity-50 ${
                      errors.area
                        ? 'border-red-400 focus:ring-red-500/20'
                        : 'border-slate-200 focus:ring-emerald-500/20 focus:border-emerald-500'
                    }`}
                  />
                  {errors.area && <p className="text-xs text-red-500 mt-1">{errors.area}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">ظرفیت</label>
                  <input
                    type="number"
                    value={form.capacity}
                    onChange={(e) => setField('capacity', e.target.value)}
                    placeholder="مثال: 30"
                    min="0"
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

              {/* ردیف ۶ */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">مسئول فضا (اختیاری)</label>
                  <select
                    value={form.responsiblePersonId}
                    onChange={(e) => setField('responsiblePersonId', e.target.value)}
                    disabled={isSubmitting || loadingRefs}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
                  >
                    <option value="">— بدون مسئول —</option>
                    {availableResponsibles.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role === 'teacher' ? 'معلم' : u.role})
                      </option>
                    ))}
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1">
                    فقط نقش‌های admin / principal / vice_principal / teacher
                  </p>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 mb-1 block">وضعیت</label>
                  <select
                    value={form.status}
                    onChange={(e) => setField('status', e.target.value as LocationStatus)}
                    disabled={isSubmitting}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:opacity-50"
                  >
                    {LOCATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              {/* تجهیزات */}
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1 block">تجهیزات (اختیاری)</label>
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
                    className="px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    <i className="fas fa-plus text-xs"></i>
                  </button>
                </div>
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
                    <span>{isEdit ? 'ذخیره تغییرات' : 'ایجاد فضا'}</span>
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

export default LocationFormModal;