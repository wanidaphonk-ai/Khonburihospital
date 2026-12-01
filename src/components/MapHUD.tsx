import React, { useMemo, useState } from 'react';
import {
  BedDouble,
  Building2,
  Car,
  ChevronLeft,
  ChevronRight,
  Compass,
  DoorOpen,
  Download,
  Droplet,
  ExternalLink,
  Eye,
  Flame,
  HeartPulse,
  Home,
  MapPin,
  Moon,
  RotateCcw,
  Route,
  Search,
  Store,
  Sun,
  Sunset,
  Trophy,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  CAMPUS_LOCATIONS,
  CampusLocation,
  HOSPITAL_GEO,
  LocationId,
  ZoneGroup,
} from '../data/campusLocations';
import { FIRE_EXTINGUISHER_COUNTS, FIRE_EXTINGUISHERS } from '../data/fireExtinguishers';
import { buildStandaloneHtml } from '../three/singleFileHtmlGenerator';

interface MapHUDProps {
  selectedId: LocationId;
  timeOfDay: number;
  showAllLabels: boolean;
  showExtinguishers: boolean;
  onSelectLocation: (id: LocationId) => void;
  onChangeTimeOfDay: (val: number) => void;
  onToggleAllLabels: (val: boolean) => void;
  onToggleExtinguishers: (val: boolean) => void;
}

function renderLocationIcon(type: CampusLocation['iconType']) {
  switch (type) {
    case 'compass':
      return <Compass className="h-4 w-4 shrink-0" />;
    case 'building':
      return <Building2 className="h-4 w-4 shrink-0" />;
    case 'bed':
      return <BedDouble className="h-4 w-4 shrink-0" />;
    case 'store':
      return <Store className="h-4 w-4 shrink-0" />;
    case 'car':
      return <Car className="h-4 w-4 shrink-0" />;
    case 'door':
      return <DoorOpen className="h-4 w-4 shrink-0" />;
    case 'road':
      return <Route className="h-4 w-4 shrink-0" />;
    case 'cross':
      return <HeartPulse className="h-4 w-4 shrink-0" />;
    case 'home':
      return <Home className="h-4 w-4 shrink-0" />;
    case 'trophy':
      return <Trophy className="h-4 w-4 shrink-0" />;
    case 'wrench':
      return <Wrench className="h-4 w-4 shrink-0" />;
    case 'zap':
      return <Zap className="h-4 w-4 shrink-0" />;
    case 'droplet':
      return <Droplet className="h-4 w-4 shrink-0" />;
  }
}

function formatClockLabel(t: number): { clock: string; period: string } {
  const totalMinutes = Math.round(600 + t * 690);
  const hours = Math.floor(totalMinutes / 60) % 24;
  const mins = totalMinutes % 60;
  const clock = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  const period = t < 0.35 ? 'กลางวัน' : t < 0.65 ? 'ช่วงเย็น' : 'กลางคืน';
  return { clock, period };
}

const ZONE_FILTERS: { id: ZoneGroup; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'front', label: 'หน้า' },
  { id: 'clinical', label: 'กลาง' },
  { id: 'ward', label: 'หอผู้ป่วย' },
  { id: 'support', label: 'หลัง' },
];

export const MapHUD: React.FC<MapHUDProps> = ({
  selectedId,
  timeOfDay,
  showAllLabels,
  showExtinguishers,
  onSelectLocation,
  onChangeTimeOfDay,
  onToggleAllLabels,
  onToggleExtinguishers,
}) => {
  const [menuOpen, setMenuOpen] = useState(true);
  const [zoneFilter, setZoneFilter] = useState<ZoneGroup>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const isNight = timeOfDay >= 0.6;
  const activeLocation = CAMPUS_LOCATIONS.find((l) => l.id === selectedId) ?? CAMPUS_LOCATIONS[0];
  const activeExtinguishers = useMemo(
    () => FIRE_EXTINGUISHERS.filter((fe) => fe.buildingId === selectedId),
    [selectedId],
  );
  const { clock, period } = formatClockLabel(timeOfDay);

  const surfaceCls = isNight
    ? 'bg-slate-900/95 border-slate-700/80 text-slate-100'
    : 'bg-white/95 border-slate-200/90 text-slate-900';

  const mutedTextCls = isNight ? 'text-slate-400' : 'text-slate-500';

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CAMPUS_LOCATIONS.filter((loc) => {
      if (loc.id === 'overview') return !q && zoneFilter === 'all';
      const matchesZone = zoneFilter === 'all' || loc.zoneGroup === zoneFilter;
      if (!matchesZone) return false;
      if (!q) return true;
      const inName = loc.nameTh.toLowerCase().includes(q);
      const inZone = loc.zoneTh.toLowerCase().includes(q);
      const inDeps = (loc.departments ?? []).some((d) => d.toLowerCase().includes(q));
      return inName || inZone || inDeps;
    });
  }, [zoneFilter, searchQuery]);

  const handleDownloadSingleHtml = () => {
    const html = buildStandaloneHtml();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'khonburi-hospital-3d-map.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      {/* Top-Left Brand Header with Real GPS Coordinates & Google Maps Link */}
      <header className="pointer-events-auto fixed top-4 left-4 max-w-[calc(100vw-18rem)]">
        <div className={`rounded-2xl border px-4 py-2.5 shadow-md transition-colors ${surfaceCls}`}>
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white"
              aria-hidden="true"
            >
              <MapPin className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-base font-bold leading-tight whitespace-nowrap">
                  {HOSPITAL_GEO.nameTh}
                </h1>
                <a
                  href={HOSPITAL_GEO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 text-xs font-semibold underline-offset-2 hover:underline whitespace-nowrap ${
                    isNight ? 'text-sky-300' : 'text-emerald-700'
                  }`}
                >
                  <span>เปิดใน Google Maps</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </div>
              <p className={`mt-0.5 truncate text-[11px] leading-tight tabular-nums ${mutedTextCls}`}>
                {HOSPITAL_GEO.lat.toFixed(6)}° N, {HOSPITAL_GEO.lng.toFixed(6)}° E · ต.แชะ อ.ครบุรี · ทล.2071
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Left Navigation Menu: All Buildings from PDF Blueprint */}
      <aside
        className="pointer-events-auto fixed top-22 left-4 flex items-start gap-2"
        aria-label="เมนูเลือกดูสถานที่"
      >
        {menuOpen && (
          <div
            className={`flex w-72 max-w-[calc(100vw-4rem)] max-h-[calc(100vh-7.5rem)] flex-col rounded-2xl border p-3 shadow-lg transition-colors ${surfaceCls}`}
          >
            <div className="mb-2 flex items-center justify-between gap-2 px-1">
              <span className={`text-xs font-semibold ${mutedTextCls}`}>
                อาคารและแผนกตามผัง ({CAMPUS_LOCATIONS.length - 1} จุด)
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onToggleAllLabels(!showAllLabels)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    showAllLabels
                      ? 'border-emerald-500 bg-emerald-600 text-white'
                      : isNight
                        ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                  title="สลับการแสดงป้ายชื่อลอยทั้งหมดหรือเฉพาะจุดหลัก"
                >
                  <Eye className="h-3 w-3 shrink-0" />
                  <span>{showAllLabels ? 'ทุกป้าย' : 'ป้ายหลัก'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-lg p-1 transition-colors hover:bg-slate-500/15 ${mutedTextCls}`}
                  aria-label="ซ่อนเมนูด้านซ้าย"
                  title="ซ่อนเมนู"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Search + Fire Extinguisher Toggle */}
            <div className="mb-2 flex items-center gap-1.5">
              <div className="relative flex-1">
                <Search
                  className={`pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 ${mutedTextCls}`}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาอาคาร / แผนก"
                  className={`w-full rounded-xl border py-1.5 pr-2 pl-8 text-xs outline-none transition-colors ${
                    isNight
                      ? 'border-slate-700 bg-slate-800 text-slate-100 placeholder:text-slate-500 focus:border-sky-500'
                      : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500'
                  }`}
                />
              </div>
              <button
                type="button"
                onClick={() => onToggleExtinguishers(!showExtinguishers)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  showExtinguishers
                    ? 'border-red-500 bg-red-600 text-white'
                    : isNight
                      ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
                title="แสดง/ซ่อนตำแหน่งติดตั้งถังดับเพลิงตามผังหนีไฟ"
              >
                <Flame className="h-3.5 w-3.5 shrink-0" />
                <span>ถังดับเพลิง</span>
              </button>
            </div>

            {showExtinguishers && (
              <div
                className={`mb-2 flex items-center justify-between rounded-xl border px-2.5 py-1.5 text-[11px] ${
                  isNight
                    ? 'border-slate-800 bg-slate-800/70 text-slate-200'
                    : 'border-red-100 bg-red-50/70 text-slate-700'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-red-600" />
                  <span>แดง {FIRE_EXTINGUISHER_COUNTS.red}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-green-600" />
                  <span>เขียว {FIRE_EXTINGUISHER_COUNTS.green}</span>
                </span>
                <span className={`font-semibold tabular-nums ${mutedTextCls}`}>
                  รวม {FIRE_EXTINGUISHER_COUNTS.total} ถัง
                </span>
              </div>
            )}

            {/* Zone Filter Tabs */}
            <div
              className={`mb-2 grid grid-cols-5 gap-1 rounded-xl p-1 ${
                isNight ? 'bg-slate-800' : 'bg-slate-100'
              }`}
            >
              {ZONE_FILTERS.map((zf) => (
                <button
                  key={zf.id}
                  type="button"
                  onClick={() => setZoneFilter(zf.id)}
                  className={`rounded-lg py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    zoneFilter === zf.id
                      ? isNight
                        ? 'bg-slate-700 text-white shadow-sm'
                        : 'bg-white text-slate-900 shadow-sm'
                      : mutedTextCls
                  }`}
                >
                  {zf.label}
                </button>
              ))}
            </div>

            {/* Scrollable Location List */}
            <nav className="flex-1 space-y-1 overflow-y-auto pr-0.5">
              {filteredLocations.length === 0 ? (
                <p className={`py-4 text-center text-xs ${mutedTextCls}`}>
                  ไม่พบอาคารที่ค้นหา
                </p>
              ) : (
                filteredLocations.map((loc) => {
                  const active = loc.id === selectedId;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => onSelectLocation(loc.id)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 ${
                        active
                          ? 'bg-emerald-600 text-white'
                          : isNight
                            ? 'text-slate-200 hover:bg-slate-800'
                            : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-900'
                      }`}
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                        style={{
                          backgroundColor: active ? 'rgba(255,255,255,0.2)' : `${loc.accentHex}1f`,
                          color: active ? '#ffffff' : loc.accentHex,
                        }}
                      >
                        {renderLocationIcon(loc.iconType)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold leading-snug">
                          {loc.nameTh}
                        </span>
                        <span
                          className={`block truncate text-[11px] leading-snug ${
                            active ? 'text-emerald-100' : mutedTextCls
                          }`}
                        >
                          {loc.zoneTh}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </nav>

            {/* Selected Location Detail Summary */}
            {selectedId !== 'overview' && (
              <div
                className={`mt-2.5 border-t pt-2.5 ${
                  isNight ? 'border-slate-800' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-bold">{activeLocation.nameTh}</span>
                  <button
                    type="button"
                    onClick={() => onSelectLocation('overview')}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      isNight
                        ? 'bg-slate-800 text-sky-300 hover:bg-slate-700'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>ภาพรวม</span>
                  </button>
                </div>
                <p className={`mt-1 text-[11px] leading-relaxed ${mutedTextCls}`}>
                  {activeLocation.summaryTh}
                </p>
                {activeLocation.departments && activeLocation.departments.length > 0 && (
                  <p className={`mt-1.5 text-[11px] font-medium ${isNight ? 'text-emerald-300' : 'text-emerald-700'}`}>
                    {activeLocation.departments.join(' · ')}
                  </p>
                )}
                {activeExtinguishers.length > 0 && (
                  <p className={`mt-1.5 flex items-center gap-2 text-[11px] font-medium ${isNight ? 'text-amber-300' : 'text-red-700'}`}>
                    <Flame className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      ถังดับเพลิง {activeExtinguishers.length} ถัง (แดง {activeExtinguishers.filter((f) => f.type === 'red').length} · เขียว {activeExtinguishers.filter((f) => f.type === 'green').length})
                    </span>
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {!menuOpen && (
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold shadow-md transition-colors ${surfaceCls}`}
            aria-label="แสดงเมนูสถานที่"
          >
            <span>สถานที่</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </aside>

      {/* Right Control Bar: Day / Night Time Adjuster */}
      <aside
        className="pointer-events-auto fixed top-4 right-4"
        aria-label="แถบปรับเวลากลางวันและกลางคืน"
      >
        <div className={`w-60 rounded-2xl border p-3.5 shadow-lg transition-colors ${surfaceCls}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold">ช่วงเวลาแสงสว่าง</span>
            <span className={`text-xs font-bold tabular-nums ${isNight ? 'text-amber-300' : 'text-sky-600'}`}>
              {clock} · {period}
            </span>
          </div>

          <div className="mt-3">
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={timeOfDay}
              onChange={(e) => onChangeTimeOfDay(parseFloat(e.target.value))}
              className="time-slider w-full"
              aria-label="เลื่อนปรับเวลา กลางวัน ถึง กลางคืน"
            />
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => onChangeTimeOfDay(0.08)}
              className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                timeOfDay < 0.35
                  ? 'border-sky-500 bg-sky-500 text-white'
                  : isNight
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Sun className="h-3.5 w-3.5 shrink-0" />
              <span>กลางวัน</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeTimeOfDay(0.5)}
              className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                timeOfDay >= 0.35 && timeOfDay < 0.65
                  ? 'border-orange-500 bg-orange-500 text-white'
                  : isNight
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Sunset className="h-3.5 w-3.5 shrink-0" />
              <span>เย็น</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeTimeOfDay(0.95)}
              className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                timeOfDay >= 0.65
                  ? 'border-indigo-500 bg-indigo-600 text-white'
                  : isNight
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Moon className="h-3.5 w-3.5 shrink-0" />
              <span>กลางคืน</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Bottom-Right Interactive 2D Footprint Mini-Map matching the PDF Blueprint */}
      <aside
        className="pointer-events-auto fixed right-4 bottom-4 hidden sm:block"
        aria-label="แผนผังมุมมองบนตามผังโรงพยาบาลครบุรี"
      >
        <div className={`w-64 rounded-2xl border p-3 shadow-lg transition-colors ${surfaceCls}`}>
          <div className="mb-2 flex items-center justify-between text-[11px] font-semibold">
            <span>แผนผังอ้างอิง (PDF)</span>
            <span className={mutedTextCls}>N ↑ ทิศเหนือ</span>
          </div>

          <svg
            viewBox="0 0 240 185"
            className={`w-full rounded-xl border ${
              isNight ? 'border-slate-700 bg-slate-800/80' : 'border-emerald-200 bg-emerald-50/90'
            }`}
          >
            {/* North Zone: บ้านพัก/แฟลต 1-3, โรงรถ/โรงช่าง/ซัพพลาย&ซักฟอก, สนามกีฬา, บ่อบำบัด */}
            <g className="cursor-pointer" onClick={() => onSelectLocation('housing_flats')}>
              <rect
                x="6"
                y="6"
                width="106"
                height="20"
                rx="3"
                fill={selectedId === 'housing_flats' ? '#ea580c' : '#fb923c'}
              />
              <text x="59" y="18.5" textAnchor="middle" fill="#fff" fontSize="7.2" fontWeight="700">
                บ้านพัก (โซน 1-3) · แฟลต 1-3
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('garage')}>
              <rect
                x="6"
                y="28"
                width="31"
                height="13"
                rx="2"
                fill={selectedId === 'garage' ? '#334155' : '#64748b'}
              />
              <text x="21.5" y="36.5" textAnchor="middle" fill="#fff" fontSize="5.4" fontWeight="700">
                โรงรถ
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('workshop')}>
              <rect
                x="39"
                y="28"
                width="31"
                height="13"
                rx="2"
                fill={selectedId === 'workshop' ? '#334155' : '#64748b'}
              />
              <text x="54.5" y="36.5" textAnchor="middle" fill="#fff" fontSize="5.4" fontWeight="700">
                โรงช่าง
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('supply_laundry')}>
              <rect
                x="72"
                y="28"
                width="40"
                height="13"
                rx="2"
                fill={selectedId === 'supply_laundry' ? '#334155' : '#64748b'}
              />
              <text x="92" y="36.5" textAnchor="middle" fill="#fff" fontSize="5" fontWeight="700">
                ซัพพลาย&amp;ซักฟอก
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('sports_field')}>
              <rect
                x="116"
                y="14"
                width="46"
                height="26"
                rx="3"
                fill={selectedId === 'sports_field' ? '#15803d' : '#22c55e'}
              />
              <circle cx="139" cy="12" r="7" fill="#38bdf8" />
              <text x="139" y="30" textAnchor="middle" fill="#fff" fontSize="7.5" fontWeight="700">
                สนามกีฬา
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('wastewater')}>
              <rect
                x="166"
                y="6"
                width="68"
                height="34"
                rx="3"
                fill={selectedId === 'wastewater' ? '#0284c7' : '#38bdf8'}
              />
              <text x="200" y="26" textAnchor="middle" fill="#fff" fontSize="7.5" fontWeight="700">
                บ่อบำบัดน้ำเสีย
              </text>
            </g>

            {/* Upper Hospital Row + สำรองไฟ 2 (3-way housing junction) & สำรองไฟ 1 (beside ลานจอด 4) */}
            <g className="cursor-pointer" onClick={() => onSelectLocation('backup_power_2_junction')}>
              <rect
                x="4"
                y="45"
                width="26"
                height="21"
                rx="2"
                fill={selectedId === 'backup_power_2_junction' ? '#b45309' : '#f59e0b'}
              />
              <text x="17" y="54" textAnchor="middle" fill="#fff" fontSize="5.8" fontWeight="700">
                สำรอง 2
              </text>
              <text x="17" y="62" textAnchor="middle" fill="#fef3c7" fontSize="4.8" fontWeight="700">
                3 แยกบ้านพัก
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('supply_kitchen_warehouse')}>
              <rect
                x="33"
                y="46"
                width="34"
                height="22"
                rx="2"
                fill={selectedId === 'supply_kitchen_warehouse' ? '#d97706' : '#f59e0b'}
              />
              <text x="50" y="60" textAnchor="middle" fill="#fff" fontSize="6.5" fontWeight="700">
                คลัง·โรงครัว
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('sangthian_ari')}>
              <rect
                x="70"
                y="46"
                width="40"
                height="26"
                rx="2"
                fill={selectedId === 'sangthian_ari' ? '#0369a1' : '#0ea5e9'}
              />
              <text x="90" y="61" textAnchor="middle" fill="#fff" fontSize="7" fontWeight="700">
                แสงเทียน
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('backup_power_1')}>
              <rect
                x="116"
                y="46"
                width="27"
                height="16"
                rx="2"
                fill={selectedId === 'backup_power_1' ? '#b45309' : '#f59e0b'}
              />
              <text x="129.5" y="56.5" textAnchor="middle" fill="#fff" fontSize="5.8" fontWeight="700">
                สำรอง 1
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('parking4')}>
              <rect
                x="146"
                y="46"
                width="52"
                height="16"
                rx="2"
                fill={selectedId === 'parking4' ? '#1d4ed8' : '#3b82f6'}
              />
              <text x="172" y="57" textAnchor="middle" fill="#fff" fontSize="7.2" fontWeight="700">
                ลานจอด 4
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('phasuk')}>
              <rect
                x="116"
                y="65"
                width="82"
                height="16"
                rx="2"
                fill={selectedId === 'phasuk' ? '#be185d' : '#ec4899'}
              />
              <text x="157" y="76" textAnchor="middle" fill="#fff" fontSize="7.5" fontWeight="700">
                ตึกพาสุข (หญิง)*2
              </text>
            </g>

            {/* Separated West Edge Utilities: สำรองไฟ 2 -> ประปา -> ร้านค้ารพ. */}
            <g className="cursor-pointer" onClick={() => onSelectLocation('backup_power_2')}>
              <rect
                x="4"
                y="74"
                width="22"
                height="19"
                rx="2"
                fill={selectedId === 'backup_power_2' ? '#b45309' : '#f59e0b'}
              />
              <text x="15" y="86" textAnchor="middle" fill="#fff" fontSize="5.5" fontWeight="700">
                สำรอง 2
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('water_supply')}>
              <rect
                x="4"
                y="96"
                width="22"
                height="20"
                rx="2"
                fill={selectedId === 'water_supply' ? '#0369a1' : '#0284c7'}
              />
              <text x="15" y="109" textAnchor="middle" fill="#fff" fontSize="6" fontWeight="700">
                ประปา
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('shop')}>
              <rect
                x="4"
                y="119"
                width="22"
                height="27"
                rx="2"
                fill={selectedId === 'shop' ? '#ea580c' : '#fb923c'}
              />
              <text x="15" y="135" textAnchor="middle" fill="#fff" fontSize="6" fontWeight="700">
                ร้านค้า
              </text>
            </g>

            {/* Middle Clinical Row: ห้องยา, X-ray, NCD/ร้านกาแฟ/LAB, หอสวดมนต์, ผ่าตัด·คลอด, ทันตกรรม */}
            <g className="cursor-pointer" onClick={() => onSelectLocation('luang_pho_khun')}>
              <rect
                x="44"
                y="76"
                width="34"
                height="18"
                rx="2"
                fill={selectedId === 'luang_pho_khun' ? '#0f766e' : '#14b8a6'}
              />
              <text x="61" y="88" textAnchor="middle" fill="#fff" fontSize="6.5" fontWeight="700">
                หลวงพ่อคูณ
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('pharmacy')}>
              <rect
                x="30"
                y="98"
                width="20"
                height="24"
                rx="2"
                fill={selectedId === 'pharmacy' ? '#047857' : '#10b981'}
              />
              <text x="40" y="112" textAnchor="middle" fill="#fff" fontSize="5.8" fontWeight="700">
                ห้องยา
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('xray')}>
              <rect
                x="52"
                y="98"
                width="22"
                height="24"
                rx="2"
                fill={selectedId === 'xray' ? '#0369a1' : '#0ea5e9'}
              />
              <text x="63" y="112" textAnchor="middle" fill="#fff" fontSize="6" fontWeight="700">
                X-ray
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('ncd')}>
              <rect
                x="76"
                y="97"
                width="29"
                height="7.5"
                rx="1.5"
                fill={selectedId === 'ncd' ? '#1d4ed8' : '#3b82f6'}
              />
              <text x="90.5" y="102.8" textAnchor="middle" fill="#fff" fontSize="5" fontWeight="700">
                NCD
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('cafe')}>
              <rect
                x="76"
                y="105.5"
                width="29"
                height="7.5"
                rx="1.5"
                fill={selectedId === 'cafe' ? '#c2410c' : '#f97316'}
              />
              <text x="90.5" y="111.3" textAnchor="middle" fill="#fff" fontSize="5" fontWeight="700">
                ร้านกาแฟ
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('lab')}>
              <rect
                x="76"
                y="114"
                width="29"
                height="8"
                rx="1.5"
                fill={selectedId === 'lab' ? '#0f766e' : '#14b8a6'}
              />
              <text x="90.5" y="120" textAnchor="middle" fill="#fff" fontSize="5.2" fontWeight="700">
                LAB
              </text>
            </g>

            {/* Prayer Hall (Octagon) */}
            <g className="cursor-pointer" onClick={() => onSelectLocation('prayer_hall')}>
              <polygon
                points="126,88 140,88 148,98 140,108 126,108 118,98"
                fill={selectedId === 'prayer_hall' ? '#c2410c' : '#f97316'}
              />
              <text x="133" y="100" textAnchor="middle" fill="#fff" fontSize="6" fontWeight="700">
                หอสวดมนต์
              </text>
            </g>

            {/* OR & Delivery */}
            <g className="cursor-pointer" onClick={() => onSelectLocation('or_delivery')}>
              <rect
                x="154"
                y="84"
                width="44"
                height="19"
                rx="2"
                fill={selectedId === 'or_delivery' ? '#be123c' : '#f43f5e'}
              />
              <text x="176" y="96" textAnchor="middle" fill="#fff" fontSize="6.5" fontWeight="700">
                ผ่าตัด·คลอด
              </text>
            </g>

            {/* Dental */}
            <g className="cursor-pointer" onClick={() => onSelectLocation('dental')}>
              <rect
                x="154"
                y="106"
                width="44"
                height="16"
                rx="2"
                fill={selectedId === 'dental' ? '#0f766e' : '#14b8a6'}
              />
              <text x="176" y="116.5" textAnchor="middle" fill="#fff" fontSize="6.5" fontWeight="700">
                ทันตกรรม
              </text>
            </g>

            {/* Front Row: ER, OPD, ARI Clinic, ฝากครรภ์ฯ, แผนไทย, กายภาพ, ลานจอด 3 */}
            <g className="cursor-pointer" onClick={() => onSelectLocation('er')}>
              <rect
                x="29"
                y="126"
                width="37"
                height="22"
                rx="2"
                fill={selectedId === 'er' ? '#b91c1c' : '#ef4444'}
              />
              <text x="47.5" y="140" textAnchor="middle" fill="#fff" fontSize="7.2" fontWeight="700">
                ER·บัตร
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('opd')}>
              <rect
                x="69"
                y="126"
                width="24"
                height="22"
                rx="2"
                fill={selectedId === 'opd' ? '#047857' : '#10b981'}
              />
              <text x="81" y="140" textAnchor="middle" fill="#fff" fontSize="6.8" fontWeight="700">
                OPD
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('ari_clinic')}>
              <rect
                x="95"
                y="126"
                width="19"
                height="22"
                rx="2"
                fill={selectedId === 'ari_clinic' ? '#065f46' : '#059669'}
              />
              <text x="104.5" y="140" textAnchor="middle" fill="#fff" fontSize="5.8" fontWeight="700">
                ARI
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('anc')}>
              <rect
                x="116"
                y="126"
                width="24"
                height="22"
                rx="2"
                fill={selectedId === 'anc' ? '#c2410c' : '#f97316'}
              />
              <text x="128" y="140" textAnchor="middle" fill="#fff" fontSize="5.4" fontWeight="700">
                ฝากครรภ์
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('thai_med')}>
              <rect
                x="142"
                y="126"
                width="27"
                height="22"
                rx="2"
                fill={selectedId === 'thai_med' ? '#b45309' : '#f59e0b'}
              />
              <text x="155.5" y="140" textAnchor="middle" fill="#fff" fontSize="5.8" fontWeight="700">
                แผนไทย
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('physical_therapy')}>
              <rect
                x="171"
                y="126"
                width="27"
                height="22"
                rx="2"
                fill={selectedId === 'physical_therapy' ? '#0369a1' : '#0284c7'}
              />
              <text x="184.5" y="140" textAnchor="middle" fill="#fff" fontSize="5.8" fontWeight="700">
                กายภาพ
              </text>
            </g>

            {/* East Edge Utility Strip: ขยะทั่วไป -> ขยะติดเชื้อ -> แดนสวรรค์ -> Medical Gases */}
            <g className="cursor-pointer" onClick={() => onSelectLocation('general_waste')}>
              <rect
                x="204"
                y="45"
                width="30"
                height="16"
                rx="2"
                fill={selectedId === 'general_waste' ? '#047857' : '#10b981'}
              />
              <text x="219" y="55.5" textAnchor="middle" fill="#fff" fontSize="5.2" fontWeight="700">
                ขยะทั่วไป
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('infectious_waste')}>
              <rect
                x="204"
                y="64"
                width="30"
                height="16"
                rx="2"
                fill={selectedId === 'infectious_waste' ? '#b91c1c' : '#ef4444'}
              />
              <text x="219" y="74.5" textAnchor="middle" fill="#fff" fontSize="5" fontWeight="700">
                ขยะติดเชื้อ
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('dan_sawan')}>
              <rect
                x="204"
                y="83"
                width="30"
                height="17"
                rx="2"
                fill={selectedId === 'dan_sawan' ? '#334155' : '#64748b'}
              />
              <text x="219" y="94" textAnchor="middle" fill="#fff" fontSize="5.4" fontWeight="700">
                แดนสวรรค์
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('medical_gases')}>
              <rect
                x="204"
                y="103"
                width="30"
                height="17"
                rx="2"
                fill={selectedId === 'medical_gases' ? '#0369a1' : '#0284c7'}
              />
              <text x="219" y="114" textAnchor="middle" fill="#fff" fontSize="5" fontWeight="700">
                Med.Gases
              </text>
            </g>

            <g className="cursor-pointer" onClick={() => onSelectLocation('parking3')}>
              <rect
                x="204"
                y="124"
                width="30"
                height="24"
                rx="2"
                fill={selectedId === 'parking3' ? '#1d4ed8' : '#3b82f6'}
              />
              <text x="219" y="139" textAnchor="middle" fill="#fff" fontSize="6.5" fontWeight="700">
                จอด 3
              </text>
            </g>

            {/* Front Parking 1-2 & Exit 1-2 */}
            <g className="cursor-pointer" onClick={() => onSelectLocation('parking12')}>
              <rect
                x="28"
                y="153"
                width="170"
                height="12"
                rx="2"
                fill={selectedId === 'parking12' ? '#1d4ed8' : '#60a5fa'}
              />
              <text x="113" y="162" textAnchor="middle" fill="#fff" fontSize="6.5" fontWeight="700">
                ทางออก 1 · ลานจอด 1 · ป้อมยาม · ลานจอด 2 · ทางออก 2
              </text>
            </g>

            {/* Highway 2071 */}
            <g className="cursor-pointer" onClick={() => onSelectLocation('road')}>
              <rect
                x="4"
                y="168"
                width="232"
                height="13"
                rx="2"
                fill={selectedId === 'road' ? '#4f46e5' : '#475569'}
              />
              <text x="120" y="177" textAnchor="middle" fill="#f8fafc" fontSize="7" fontWeight="600">
                ทางหลวง 2071 (หน้าโรงพยาบาลครบุรี)
              </text>
            </g>

            {/* Fire Extinguisher Positions Overlay */}
            {showExtinguishers &&
              FIRE_EXTINGUISHERS.map((fe) => {
                const svgX = Math.max(5, Math.min(235, 120 + (fe.pos[0] / 36) * 110));
                const z = fe.pos[2];
                const anchors: [number, number][] = [
                  [-38, 10],
                  [-22, 34],
                  [-14.5, 56],
                  [-8.5, 73],
                  [1.0, 96],
                  [9.5, 112],
                  [16.5, 137],
                  [20.5, 148],
                ];
                let svgY = 148;
                if (z <= anchors[0][0]) svgY = anchors[0][1];
                else {
                  for (let i = 0; i < anchors.length - 1; i++) {
                    const [z0, y0] = anchors[i];
                    const [z1, y1] = anchors[i + 1];
                    if (z >= z0 && z <= z1) {
                      svgY = y0 + ((z - z0) / (z1 - z0)) * (y1 - y0);
                      break;
                    }
                  }
                }
                return (
                  <circle
                    key={fe.id}
                    cx={svgX}
                    cy={svgY}
                    r={2.7}
                    fill={fe.type === 'green' ? '#16a34a' : '#dc2626'}
                    stroke="#ffffff"
                    strokeWidth="0.8"
                    className="cursor-pointer"
                    onClick={() => onSelectLocation(fe.buildingId)}
                  >
                    <title>{fe.noteTh}</title>
                  </circle>
                );
              })}
          </svg>
        </div>
      </aside>

      {/* Bottom Helper Bar + Single-File HTML Export */}
      <footer className="pointer-events-auto fixed bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 max-w-[95vw]">
        <div
          className={`hidden xl:flex items-center gap-3 rounded-xl border px-3.5 py-2 text-xs shadow-md whitespace-nowrap transition-colors ${surfaceCls}`}
        >
          <span className={mutedTextCls}>
            ลากหมุน 360° · เลื่อนซูม · คลิกขวาเลื่อนมุมมอง · คลิกป้ายอาคารหรือผังมุมขวาเพื่อดูใกล้ๆ
          </span>
        </div>

        <button
          type="button"
          onClick={handleDownloadSingleHtml}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold shadow-md transition-colors whitespace-nowrap ${
            isNight
              ? 'border-slate-700 bg-slate-900/95 text-slate-100 hover:bg-slate-800'
              : 'border-slate-200 bg-white/95 text-slate-800 hover:bg-emerald-50 hover:text-emerald-900'
          }`}
          title="ดาวน์โหลดเป็นไฟล์ HTML เดี่ยวสำหรับเปิดใช้งานออฟไลน์หรือนำไปฝังเว็บ"
        >
          <Download className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
          <span>ดาวน์โหลด HTML ไฟล์เดียว</span>
        </button>
      </footer>
    </div>
  );
};
