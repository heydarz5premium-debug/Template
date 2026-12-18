import React, { useEffect, useState, useCallback } from 'react';
import {
  Campus, Building, BuildingType,
  Floor, Location, LocationType,
} from '../types';
import {
  campusesAPI, buildingsAPI, floorsAPI, locationsAPI,
} from '../api/services';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from './Toast';
import CampusFormModal from './modals/CampusFormModal';
import BuildingFormModal from './modals/BuildingFormModal';
import FloorFormModal from './modals/FloorFormModal';
import LocationFormModal from './modals/LocationFormModal';
import ConfirmDeleteModal from './modals/ConfirmDeleteModal';

// ============ آیکون و رنگ برای Building بر اساس type ============
const BUILDING_TYPE_STYLES: Record<BuildingType, { icon: string; iconBg: string }> = {
  'آموزشی': { icon: 'fa-chalkboard-teacher', iconBg: 'bg-blue-500' },
  'کارگاهی': { icon: 'fa-tools', iconBg: 'bg-orange-500' },
  'اداری': { icon: 'fa-briefcase', iconBg: 'bg-slate-500' },
  'عمومی': { icon: 'fa-users', iconBg: 'bg-emerald-500' },
  'ورزشی': { icon: 'fa-dumbbell', iconBg: 'bg-red-500' },
  'خدماتی': { icon: 'fa-cogs', iconBg: 'bg-amber-500' },
  'سایر': { icon: 'fa-building', iconBg: 'bg-purple-500' },
};

// ============ آیکون و رنگ برای Location بر اساس type ============
const LOCATION_TYPE_STYLES: Record<LocationType, { icon: string; iconBg: string }> = {
  'کلاس': { icon: 'fa-chalkboard', iconBg: 'bg-blue-500' },
  'کارگاه': { icon: 'fa-tools', iconBg: 'bg-orange-500' },
  'آزمایشگاه': { icon: 'fa-flask', iconBg: 'bg-emerald-500' },
  'سالن ورزشی': { icon: 'fa-dumbbell', iconBg: 'bg-red-500' },
  'زمین ورزشی': { icon: 'fa-futbol', iconBg: 'bg-red-500' },
  'دفتر': { icon: 'fa-briefcase', iconBg: 'bg-purple-500' },
  'سالن اجتماعات': { icon: 'fa-users', iconBg: 'bg-indigo-500' },
  'سالن امتحانات': { icon: 'fa-file-signature', iconBg: 'bg-cyan-500' },
  'کتابخانه': { icon: 'fa-book', iconBg: 'bg-teal-500' },
  'نمازخانه': { icon: 'fa-mosque', iconBg: 'bg-emerald-500' },
  'بوفه': { icon: 'fa-utensils', iconBg: 'bg-amber-500' },
  'انبار': { icon: 'fa-boxes', iconBg: 'bg-slate-500' },
  'اتاق سرور': { icon: 'fa-server', iconBg: 'bg-sky-500' },
  'اتاق نگهبانی': { icon: 'fa-shield-halved', iconBg: 'bg-stone-500' },
  'پارکینگ': { icon: 'fa-square-parking', iconBg: 'bg-zinc-500' },
  'سرویس بهداشتی': { icon: 'fa-restroom', iconBg: 'bg-blue-400' },
  'سایر': { icon: 'fa-door-open', iconBg: 'bg-slate-500' },
};

// ============ Tree Node ============
type TreeNodeType = 'campus' | 'building' | 'floor' | 'location';

interface TreeNode {
  id: string;
  type: TreeNodeType;
  name: string;
  code?: string | null;
  icon: string;
  iconBg: string;
  data: any;
  children: TreeNode[];
}

// ============ ساخت درخت ============
function buildLocationNode(loc: Location, allLocations: Location[]): TreeNode {
  const subs = allLocations.filter((l) => l.parentLocationId === loc.id);
  const style = LOCATION_TYPE_STYLES[loc.type] || LOCATION_TYPE_STYLES['سایر'];
  return {
    id: loc.id,
    type: 'location',
    name: loc.name,
    code: loc.code,
    icon: style.icon,
    iconBg: style.iconBg,
    data: loc,
    children: subs.map((s) => buildLocationNode(s, allLocations)),
  };
}

function buildTree(
  campuses: Campus[],
  buildings: Building[],
  floors: Floor[],
  locations: Location[]
): TreeNode[] {
  return campuses.map((campus) => {
    const campusBuildings = buildings.filter((b) => b.campusId === campus.id);
    const campusLocations = locations.filter(
      (l) =>
        l.campusId === campus.id &&
        !l.buildingId &&
        !l.floorId &&
        !l.parentLocationId
    );

    const buildingNodes: TreeNode[] = campusBuildings.map((building) => {
      const buildingFloors = floors.filter((f) => f.buildingId === building.id);
      const buildingLocations = locations.filter(
        (l) =>
          l.buildingId === building.id &&
          !l.floorId &&
          !l.parentLocationId
      );

      const floorNodes: TreeNode[] = buildingFloors.map((floor) => {
        const floorLocations = locations.filter(
          (l) => l.floorId === floor.id && !l.parentLocationId
        );
        return {
          id: floor.id,
          type: 'floor',
          name: floor.name,
          code: null,
          icon: 'fa-layer-group',
          iconBg: 'bg-amber-700',
          data: floor,
          children: floorLocations.map((l) => buildLocationNode(l, locations)),
        };
      });

      const locationNodes: TreeNode[] = buildingLocations.map((l) =>
        buildLocationNode(l, locations)
      );

      const bStyle = BUILDING_TYPE_STYLES[building.type] || BUILDING_TYPE_STYLES['سایر'];
      return {
        id: building.id,
        type: 'building',
        name: building.name,
        code: building.code,
        icon: bStyle.icon,
        iconBg: bStyle.iconBg,
        data: building,
        children: [...floorNodes, ...locationNodes],
      };
    });

    return {
      id: campus.id,
      type: 'campus',
      name: campus.name,
      code: campus.code,
      icon: 'fa-map-marked-alt',
      iconBg: 'bg-purple-500',
      data: campus,
      children: [...buildingNodes, ...campusLocations.map((l) => buildLocationNode(l, locations))],
    };
  });
}

// ============ Component ============
interface TreeViewProps {
  refreshTrigger?: number;
  onRefresh?: () => void;
}

const TreeView: React.FC<TreeViewProps> = ({ refreshTrigger, onRefresh }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const activeRole = user?.activeRole || user?.role;

  const canEdit = ['admin', 'principal', 'vice_principal'].includes(activeRole || '');
  const canDelete = ['admin', 'principal'].includes(activeRole || '');

  // ============ Data ============
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ============ Expanded nodes ============
  const [expanded, setExpanded] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('tree-expanded-nodes');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleExpand = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('tree-expanded-nodes', JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  // ============ Modals ============
  const [campusFormOpen, setCampusFormOpen] = useState(false);
  const [editingCampus, setEditingCampus] = useState<Campus | null>(null);

  const [buildingFormOpen, setBuildingFormOpen] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState<Building | null>(null);
  const [presetCampusIdForBuilding, setPresetCampusIdForBuilding] = useState('');

  const [floorFormOpen, setFloorFormOpen] = useState(false);
  const [editingFloor, setEditingFloor] = useState<Floor | null>(null);
  const [presetBuildingIdForFloor, setPresetBuildingIdForFloor] = useState('');

  const [locationFormOpen, setLocationFormOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | null>(null);
  const [locationPresets, setLocationPresets] = useState<{
    campusId?: string;
    buildingId?: string;
    floorId?: string;
    parentLocationId?: string;
  }>({});

  // ============ Delete ============
  const [deleteTarget, setDeleteTarget] = useState<{ type: TreeNodeType; data: any } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // ============ Load ============
  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [campusesRes, buildingsRes, floorsRes, locationsRes] = await Promise.all([
        campusesAPI.getAll(),
        buildingsAPI.getAll(),
        floorsAPI.getAll(),
        locationsAPI.getAll(),
      ]);
      if (campusesRes.success) setCampuses(campusesRes.data || []);
      if (buildingsRes.success) setBuildings(buildingsRes.data || []);
      if (floorsRes.success) setFloors(floorsRes.data || []);
      if (locationsRes.success) setLocations(locationsRes.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'خطا در دریافت اطلاعات');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll, refreshTrigger]);

  // ============ Tree ============
  const treeData = buildTree(campuses, buildings, floors, locations);

  // ============ Handlers ============
  const handleFormSuccess = async (message: string) => {
    showToast(message, 'success');
    await loadAll();
    onRefresh?.();
  };

  const handleAddChild = (node: TreeNode) => {
    switch (node.type) {
      case 'campus':
        setPresetCampusIdForBuilding(node.id);
        setEditingBuilding(null);
        setBuildingFormOpen(true);
        break;
      case 'building': {
        setPresetBuildingIdForFloor(node.id);
        setEditingFloor(null);
        setFloorFormOpen(true);
        break;
      }
      case 'floor': {
        const floor = node.data as Floor;
        const building = buildings.find((b) => b.id === floor.buildingId);
        setLocationPresets({
          campusId: building?.campusId,
          buildingId: floor.buildingId,
          floorId: floor.id,
          parentLocationId: undefined,
        });
        setEditingLocation(null);
        setLocationFormOpen(true);
        break;
      }
      case 'location': {
        const loc = node.data as Location;
        setLocationPresets({
          campusId: loc.campusId,
          buildingId: loc.buildingId || undefined,
          floorId: loc.floorId || undefined,
          parentLocationId: loc.id,
        });
        setEditingLocation(null);
        setLocationFormOpen(true);
        break;
      }
    }
  };

  const handleEdit = (node: TreeNode) => {
    switch (node.type) {
      case 'campus':
        setEditingCampus(node.data as Campus);
        setCampusFormOpen(true);
        break;
      case 'building':
        setEditingBuilding(node.data as Building);
        setPresetCampusIdForBuilding('');
        setBuildingFormOpen(true);
        break;
      case 'floor':
        setEditingFloor(node.data as Floor);
        setPresetBuildingIdForFloor('');
        setFloorFormOpen(true);
        break;
      case 'location':
        setEditingLocation(node.data as Location);
        setLocationPresets({});
        setLocationFormOpen(true);
        break;
    }
  };

  const handleDelete = (node: TreeNode) => {
    setDeleteTarget({ type: node.type, data: node.data });
    setDeleteError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      let res;
      switch (deleteTarget.type) {
        case 'campus':
          res = await campusesAPI.delete(deleteTarget.data.id);
          break;
        case 'building':
          res = await buildingsAPI.delete(deleteTarget.data.id);
          break;
        case 'floor':
          res = await floorsAPI.delete(deleteTarget.data.id);
          break;
        case 'location':
          res = await locationsAPI.delete(deleteTarget.data.id);
          break;
      }
      if (res?.success) {
        showToast('با موفقیت حذف شد', 'success');
        setDeleteTarget(null);
        await loadAll();
        onRefresh?.();
      } else {
        setDeleteError(res?.message || 'خطا در حذف');
      }
    } catch (err: any) {
      setDeleteError(err.response?.data?.message || 'خطا در حذف');
    } finally {
      setIsDeleting(false);
    }
  };

  const getDeleteTitle = (type: TreeNodeType): string => {
    switch (type) {
      case 'campus': return 'پردیس';
      case 'building': return 'ساختمان';
      case 'floor': return 'طبقه';
      case 'location': return 'فضا';
    }
  };

  // ============ Render Node (recursive) ============
  const renderNode = (node: TreeNode, depth: number = 0): React.ReactNode => {
    const isExpanded = expanded.includes(node.id);
    const hasChildren = node.children.length > 0;

    return (
      <div key={`${node.type}-${node.id}`}>
        <div
          className={`flex items-center gap-2 py-2 rounded-lg transition-colors group ${
            hasChildren ? 'hover:bg-slate-50 cursor-pointer' : ''
          }`}
          style={{ paddingRight: `${depth * 20 + 12}px`, paddingLeft: '8px' }}
          onClick={() => hasChildren && toggleExpand(node.id)}
        >
          {/* Chevron */}
          <div className="w-4 flex-shrink-0 flex items-center justify-center">
            {hasChildren && (
              <i
                className={`fas fa-chevron-${isExpanded ? 'down' : 'left'} text-slate-400 text-[10px] transition-transform`}
              ></i>
            )}
          </div>

          {/* Icon */}
          <div className={`w-7 h-7 ${node.iconBg} rounded-lg flex items-center justify-center flex-shrink-0`}>
            <i className={`fas ${node.icon} text-white text-[10px]`}></i>
          </div>

          {/* Name + Code */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">{node.name}</p>
            {node.code && (
              <p className="text-[10px] text-slate-400 font-mono">{node.code}</p>
            )}
          </div>

          {/* Children count */}
          {hasChildren && (
            <span className="text-[10px] text-slate-400 flex-shrink-0">
              ({node.children.length})
            </span>
          )}

          {/* Actions */}
          <div
            className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {canEdit && (
              <button
                onClick={() => handleAddChild(node)}
                className="w-6 h-6 rounded-md bg-emerald-50 text-emerald-600 hover:bg-emerald-100 flex items-center justify-center transition-colors"
                title="افزودن فرزند"
              >
                <i className="fas fa-plus text-[10px]"></i>
              </button>
            )}
            {canEdit && (
              <button
                onClick={() => handleEdit(node)}
                className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 flex items-center justify-center transition-colors"
                title="ویرایش"
              >
                <i className="fas fa-edit text-[10px]"></i>
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => handleDelete(node)}
                className="w-6 h-6 rounded-md bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center transition-colors"
                title="حذف"
              >
                <i className="fas fa-trash text-[10px]"></i>
              </button>
            )}
          </div>
        </div>

        {/* Children */}
        {isExpanded && hasChildren && (
          <div>
            {node.children.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  // ============ Loading ============
  if (loading && campuses.length === 0) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse"></div>
        ))}
      </div>
    );
  }

  // ============ Render ============
  return (
    <div className="space-y-4">
      {/* Error */}
      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-3 flex items-center gap-2">
          <i className="fas fa-exclamation-circle text-red-500"></i>
          <span className="flex-1 text-sm text-red-700">{error}</span>
          <button
            onClick={loadAll}
            className="text-xs text-red-600 font-medium hover:text-red-800 underline"
          >
            تلاش مجدد
          </button>
        </div>
      )}

      {/* Empty */}
      {campuses.length === 0 && !loading && (
        <div className="bg-white rounded-xl p-12 shadow-sm border border-slate-100 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-sitemap text-slate-400 text-2xl"></i>
          </div>
          <h3 className="text-base font-bold text-slate-700 mb-2">هنوز پردیسی ثبت نشده است</h3>
          <p className="text-sm text-slate-500 mb-4">
            برای مشاهده درخت، ابتدا یک پردیس از بخش «پردیس‌ها» ایجاد کنید
          </p>
        </div>
      )}

      {/* Tree */}
      {campuses.length > 0 && (
        <div className="bg-white rounded-xl p-3 shadow-sm border border-slate-100">
          {treeData.map((node) => renderNode(node, 0))}
        </div>
      )}

      {/* Campus Form Modal */}
      <CampusFormModal
        isOpen={campusFormOpen}
        onClose={() => {
          setCampusFormOpen(false);
          setEditingCampus(null);
        }}
        onSuccess={handleFormSuccess}
        campus={editingCampus}
      />

      {/* Building Form Modal */}
      <BuildingFormModal
        isOpen={buildingFormOpen}
        onClose={() => {
          setBuildingFormOpen(false);
          setEditingBuilding(null);
          setPresetCampusIdForBuilding('');
        }}
        onSuccess={handleFormSuccess}
        building={editingBuilding}
        defaultCampusId={presetCampusIdForBuilding || undefined}
      />

      {/* Floor Form Modal */}
      <FloorFormModal
        isOpen={floorFormOpen}
        onClose={() => {
          setFloorFormOpen(false);
          setEditingFloor(null);
          setPresetBuildingIdForFloor('');
        }}
        onSuccess={handleFormSuccess}
        floor={editingFloor}
        defaultBuildingId={presetBuildingIdForFloor || undefined}
      />

      {/* Location Form Modal */}
      <LocationFormModal
        isOpen={locationFormOpen}
        onClose={() => {
          setLocationFormOpen(false);
          setEditingLocation(null);
          setLocationPresets({});
        }}
        onSuccess={handleFormSuccess}
        location={editingLocation}
        defaultCampusId={locationPresets.campusId}
        defaultBuildingId={locationPresets.buildingId}
        defaultFloorId={locationPresets.floorId}
        defaultParentLocationId={locationPresets.parentLocationId}
      />

      {/* Delete Confirmation */}
      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        title={`حذف ${getDeleteTitle(deleteTarget?.type || 'campus')}`}
        message={
          deleteTarget
            ? `آیا از حذف ${getDeleteTitle(deleteTarget.type)} «${deleteTarget.data?.name}» مطمئن هستید؟\nاین عمل غیرقابل بازگشت است.`
            : ''
        }
        confirmText={`حذف ${getDeleteTitle(deleteTarget?.type || 'campus')}`}
        isLoading={isDeleting}
        errorMessage={deleteError}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteTarget(null);
          setDeleteError(null);
        }}
      />
    </div>
  );
};

export default TreeView;