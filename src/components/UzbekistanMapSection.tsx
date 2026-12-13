import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  Layers,
  MapPin,
  Phone,
} from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  LEARNING_CENTERS,
  LearningCenter,
  REGIONS,
  RegionId,
  filterCenters,
  getCategoryName,
  tryResolveRegionId,
} from '../data/anorData';
import { ResilientImage } from './ResilientImage';

interface UzbekistanMapSectionProps {
  centers?: LearningCenter[];
  onSelectRegionInDirectory: (regionId: RegionId) => void;
  onSelectCenter: (center: LearningCenter) => void;
  hideHeading?: boolean;
}

function getPinPosition(
  region: (typeof REGIONS)[number],
  indexInRegion: number
): { x: number; y: number } {
  const slots = region.pinSlots;
  const base = slots[indexInRegion % slots.length];
  const cycle = Math.floor(indexInRegion / slots.length);
  if (cycle === 0) return base;
  const angle = cycle * 1.4;
  return {
    x: base.x + Math.round(Math.cos(angle) * 10),
    y: base.y + Math.round(Math.sin(angle) * 8),
  };
}

export function UzbekistanMapSection({
  centers = LEARNING_CENTERS,
  onSelectRegionInDirectory,
  onSelectCenter,
  hideHeading = false,
}: UzbekistanMapSectionProps) {
  const [selectedRegionId, setSelectedRegionId] =
    useState<RegionId>('toshkent-sh');
  const [hoveredRegionId, setHoveredRegionId] = useState<RegionId | null>(null);
  const [selectedPinCenterId, setSelectedPinCenterId] = useState<string | null>(
    null
  );
  const [activePinPhotoIndex, setActivePinPhotoIndex] = useState<number>(0);
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);
  const [onlyRealVerified, setOnlyRealVerified] = useState<boolean>(true);
  const [mapCategory, setMapCategory] = useState<CategoryId | 'all'>('all');

  const visibleCenters = useMemo(() => {
    return filterCenters(centers, {
      category: mapCategory,
      onlyApproved: onlyRealVerified,
    });
  }, [centers, onlyRealVerified, mapCategory]);

  const activeRegion =
    REGIONS.find((r) => r.id === selectedRegionId) ?? REGIONS[0];

  const hoveredRegion = hoveredRegionId
    ? REGIONS.find((r) => r.id === hoveredRegionId) ?? null
    : null;

  const regionCenters = useMemo(
    () =>
      visibleCenters.filter(
        (c) => tryResolveRegionId(c.regionId) === activeRegion.id
      ),
    [visibleCenters, activeRegion.id]
  );

  const selectedPinCenter = useMemo(
    () =>
      selectedPinCenterId
        ? visibleCenters.find((c) => c.id === selectedPinCenterId) ?? null
        : null,
    [visibleCenters, selectedPinCenterId]
  );

  const hoveredPinCenter = useMemo(
    () =>
      hoveredPinId
        ? visibleCenters.find((c) => c.id === hoveredPinId) ?? null
        : null,
    [visibleCenters, hoveredPinId]
  );

  const pinPhotos = useMemo(() => {
    if (!selectedPinCenter) return [];
    return selectedPinCenter.photos && selectedPinCenter.photos.length > 0
      ? selectedPinCenter.photos
      : [selectedPinCenter.image];
  }, [selectedPinCenter]);

  // Build pins grouped by region so coordinates stay cleanly inside each territory
  const mapPins = useMemo(() => {
    const pins: {
      center: LearningCenter;
      x: number;
      y: number;
    }[] = [];

    REGIONS.forEach((region) => {
      const centersInRegion = visibleCenters.filter(
        (c) => tryResolveRegionId(c.regionId) === region.id
      );
      centersInRegion.forEach((center, idx) => {
        const pos = getPinPosition(region, idx);
        pins.push({ center, x: pos.x, y: pos.y });
      });
    });

    return pins;
  }, [visibleCenters]);

  const availableCategories = Array.from(
    new Set(
      regionCenters.flatMap((c) =>
        c.categories && c.categories.length > 0
          ? c.categories.map((cat) => getCategoryName(cat))
          : [getCategoryName(c.category)]
      )
    )
  );

  const handleSelectRegion = (regionId: RegionId) => {
    setSelectedRegionId(regionId);
    setSelectedPinCenterId(null);
    setActivePinPhotoIndex(0);
  };

  const handlePinClick = (center: LearningCenter) => {
    setSelectedRegionId(tryResolveRegionId(center.regionId) ?? center.regionId);
    setSelectedPinCenterId(center.id);
    setActivePinPhotoIndex(0);
  };

  const activePinPhoto =
    pinPhotos[activePinPhotoIndex] ?? selectedPinCenter?.image ?? '';

  return (
    <section
      id="xarita"
      className="py-14 sm:py-20 bg-white border-y border-[#E7DCDD]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {!hideHeading && (
          <div className="max-w-2xl mb-8 sm:mb-10">
            <p className="text-sm font-semibold text-[#A91D3A] mb-2">
              Hududlar bo'yicha qidiruv
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1315] tracking-tight leading-tight">
              O'zbekiston xaritasi orqali o'quv markazlarini kashf eting
            </h2>
            <p className="mt-3 text-base text-[#5F4A4D] leading-relaxed">
              Xaritadan 14 ta hududdan birini tanlang, joylashuv belgilarini bosing va administrator tasdiqlagan o'quv markazlari haqida batafsil ma'lumot oling.
            </p>
          </div>
        )}

        {/* Map Toolbar: Region Selector, Verification Source Filter, Category Filter */}
        <div className="bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl p-3.5 sm:p-4 mb-6 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div
              className="inline-flex p-1 bg-white border border-[#E7DCDD] rounded-lg self-start max-w-full overflow-x-auto"
              role="group"
              aria-label="Ma'lumot manbasi filtri"
            >
              <button
                type="button"
                onClick={() => {
                  setOnlyRealVerified(false);
                  setSelectedPinCenterId(null);
                  setActivePinPhotoIndex(0);
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !onlyRealVerified
                    ? 'bg-[#5B0E20] text-white'
                    : 'text-[#5F4A4D] hover:text-[#1E1315]'
                }`}
              >
                Barchasi (Namuna belgilangan)
              </button>
              <button
                type="button"
                onClick={() => {
                  setOnlyRealVerified(true);
                  setSelectedPinCenterId(null);
                  setActivePinPhotoIndex(0);
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  onlyRealVerified
                    ? 'bg-[#A91D3A] text-white'
                    : 'text-[#5F4A4D] hover:text-[#1E1315]'
                }`}
              >
                Faqat haqiqiy tasdiqlanganlar
              </button>
            </div>

            <div className="w-full md:w-64">
              <label htmlFor="map-region-select" className="sr-only">
                Hududni tanlash
              </label>
              <select
                id="map-region-select"
                value={selectedRegionId}
                onChange={(e) => handleSelectRegion(e.target.value as RegionId)}
                aria-label="Xarita hududini tanlash"
                className="w-full px-3.5 py-2 text-sm bg-white border border-[#E7DCDD] rounded-lg text-[#1E1315] font-medium focus:outline-none focus:border-[#A91D3A]"
              >
                {REGIONS.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 border-t border-[#E7DCDD]"
            role="group"
            aria-label="Xarita yo'nalish filtri"
          >
            <button
              type="button"
              onClick={() => {
                setMapCategory('all');
                setSelectedPinCenterId(null);
                setActivePinPhotoIndex(0);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mapCategory === 'all'
                  ? 'bg-[#5B0E20] text-white'
                  : 'bg-white text-[#5F4A4D] border border-[#E7DCDD] hover:border-[#A91D3A]'
              }`}
            >
              Barcha yo'nalishlar
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setMapCategory(cat.id);
                  setSelectedPinCenterId(null);
                  setActivePinPhotoIndex(0);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mapCategory === cat.id
                    ? 'bg-[#A91D3A] text-white'
                    : 'bg-white text-[#5F4A4D] border border-[#E7DCDD] hover:border-[#A91D3A]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
          {/* Left: Interactive Uzbekistan SVG Map with Pins */}
          <div className="lg:col-span-7 bg-[#FAF8F8] border border-[#E7DCDD] rounded-2xl p-4 sm:p-6 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs sm:text-sm font-medium text-[#1E1315]">
                {hoveredPinCenter
                  ? `${hoveredPinCenter.name} (${hoveredPinCenter.isSample ? 'Namuna' : 'Tasdiqlangan'})`
                  : hoveredRegion
                    ? `${hoveredRegion.name} — ${hoveredRegion.centerCity}`
                    : `Tanlangan hudud: ${activeRegion.name}`}
              </span>
              <span className="text-xs text-[#5F4A4D]">
                Hudud yoki belgini bosing
              </span>
            </div>

            <div className="relative w-full aspect-[800/500]">
              <svg
                viewBox="0 0 800 520"
                className="w-full h-full select-none touch-manipulation"
                role="img"
                aria-label="O'zbekiston Respublikasi barcha 14 ta hududi va o'quv markazlari xaritasi"
              >
                {/* Non-enclave regions */}
                {REGIONS.filter((r) => !r.isCityEnclave).map((region) => {
                  const isSelected = region.id === selectedRegionId;
                  const isHovered = region.id === hoveredRegionId;

                  return (
                    <g
                      key={region.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`${region.name} (${region.centerCity})`}
                      aria-pressed={isSelected}
                      onClick={() => handleSelectRegion(region.id)}
                      onMouseEnter={() => setHoveredRegionId(region.id)}
                      onMouseLeave={() => setHoveredRegionId(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectRegion(region.id);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      <path
                        d={region.svgPath}
                        fill={
                          isSelected
                            ? '#5B0E20'
                            : isHovered
                              ? '#F3D5DB'
                              : '#FFFFFF'
                        }
                        stroke={isSelected ? '#3D0714' : '#C9B3B6'}
                        strokeWidth={isSelected ? '2' : '1.3'}
                        strokeLinejoin="round"
                        className="transition-colors duration-150"
                      />
                      <text
                        x={region.labelX}
                        y={region.labelY + 14}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        className="pointer-events-none text-[9.5px] font-medium"
                        fill={isSelected ? '#FFFFFF' : '#4A373A'}
                      >
                        {region.shortName}
                      </text>
                    </g>
                  );
                })}

                {/* Toshkent shahri enclave */}
                {REGIONS.filter((r) => r.isCityEnclave).map((cityRegion) => {
                  const isSelected = cityRegion.id === selectedRegionId;
                  const isHovered = cityRegion.id === hoveredRegionId;

                  return (
                    <g
                      key={cityRegion.id}
                      role="button"
                      tabIndex={0}
                      aria-label={cityRegion.name}
                      aria-pressed={isSelected}
                      onClick={() => handleSelectRegion(cityRegion.id)}
                      onMouseEnter={() => setHoveredRegionId(cityRegion.id)}
                      onMouseLeave={() => setHoveredRegionId(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectRegion(cityRegion.id);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      <rect
                        x={550}
                        y={218}
                        width={40}
                        height={34}
                        rx={8}
                        fill={
                          isSelected
                            ? '#5B0E20'
                            : isHovered
                              ? '#F3D5DB'
                              : '#FFF5F6'
                        }
                        stroke="#A91D3A"
                        strokeWidth="1.6"
                      />
                      <text
                        x={cityRegion.labelX}
                        y={202}
                        textAnchor="middle"
                        className="pointer-events-none text-[10px] font-bold"
                        fill="#5B0E20"
                      >
                        Toshkent sh.
                      </text>
                    </g>
                  );
                })}

                {/* Center Location Pins */}
                {mapPins.map(({ center, x, y }) => {
                  const isPinSelected = selectedPinCenterId === center.id;
                  const isPinHovered = hoveredPinId === center.id;
                  const isInSelectedRegion =
                    center.regionId === selectedRegionId;
                  const isReal = !center.isSample;
                  const scale =
                    isPinSelected || isPinHovered
                      ? 1.25
                      : isInSelectedRegion
                        ? 1.08
                        : 0.92;

                  return (
                    <g
                      key={center.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`${center.name} — ${center.city} (${isReal ? 'Tasdiqlangan' : 'Namuna'})`}
                      aria-pressed={isPinSelected}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePinClick(center);
                      }}
                      onMouseEnter={() => setHoveredPinId(center.id)}
                      onMouseLeave={() => setHoveredPinId(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          handlePinClick(center);
                        }
                      }}
                      transform={`translate(${x}, ${y}) scale(${scale})`}
                      className="cursor-pointer focus:outline-none transition-transform duration-150"
                    >
                      {/* Generous invisible hit circle for mobile touch reliability */}
                      <circle cx={0} cy={-12} r={16} fill="transparent" />

                      {/* Teardrop location marker anchored at (0,0) */}
                      <path
                        d="M 0,0 C -5,-6 -9,-10.5 -9,-15 A 9,9 0 1,1 9,-15 C 9,-10.5 5,-6 0,0 Z"
                        fill={
                          isPinSelected
                            ? '#1E1315'
                            : isReal
                              ? '#A91D3A'
                              : '#FFFFFF'
                        }
                        stroke={
                          isPinSelected
                            ? '#FFFFFF'
                            : isReal
                              ? '#FFFFFF'
                              : '#A91D3A'
                        }
                        strokeWidth="1.8"
                      />
                      <circle
                        cx={0}
                        cy={-15}
                        r={3.2}
                        fill={
                          isPinSelected
                            ? '#FFFFFF'
                            : isReal
                              ? '#FFFFFF'
                              : '#A91D3A'
                        }
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Map Legend + Quick Region Buttons */}
            <div className="mt-4 pt-4 border-t border-[#E7DCDD] space-y-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#5F4A4D]">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block w-3 h-3 rounded-full bg-[#A91D3A]"
                  />
                  <span className="font-medium text-[#1E1315]">
                    Tasdiqlangan haqiqiy markaz
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block w-3 h-3 rounded-full bg-white border-2 border-[#A91D3A]"
                  />
                  <span>Namunaviy markaz (Namuna)</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {REGIONS.map((region) => {
                  const isSelected = region.id === selectedRegionId;
                  return (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => handleSelectRegion(region.id)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-[#5B0E20] text-white'
                          : 'bg-white text-[#5F4A4D] border border-[#E7DCDD] hover:border-[#A91D3A] hover:text-[#1E1315]'
                      }`}
                    >
                      {region.shortName}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Selected Pin Details (with Photos) OR Selected Region Centers List */}
          <div className="lg:col-span-5 bg-[#5B0E20] text-white rounded-2xl p-5 sm:p-7 flex flex-col justify-between">
            {selectedPinCenter ? (
              /* SELECTED PIN DETAIL VIEW */
              <div className="flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPinCenterId(null);
                      setActivePinPhotoIndex(0);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-white/85 hover:text-white cursor-pointer py-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{activeRegion.name} ro'yxatiga qaytish</span>
                  </button>

                  {/* Center Photos */}
                  <div className="space-y-2">
                    <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-[#3D0714] border border-white/15">
                      <ResilientImage
                        src={activePinPhoto}
                        alt={selectedPinCenter.name}
                        fallbackLabel={selectedPinCenter.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {pinPhotos.length > 1 && (
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {pinPhotos.map((photoUrl, idx) => (
                          <button
                            key={`pin-thumb-${idx}`}
                            type="button"
                            onClick={() => setActivePinPhotoIndex(idx)}
                            aria-label={`${selectedPinCenter.name} rasm ${idx + 1}`}
                            className={`w-14 h-10 rounded-md overflow-hidden border-2 shrink-0 transition-colors cursor-pointer ${
                              idx === activePinPhotoIndex
                                ? 'border-white'
                                : 'border-transparent opacity-70 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={photoUrl}
                              alt={`${selectedPinCenter.name} ${idx + 1}`}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Verification Source Indicator */}
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {selectedPinCenter.isSample ? (
                      <span className="inline-flex items-center gap-1.5 text-[#F3B5C1]">
                        <Info className="w-4 h-4" aria-hidden="true" />
                        <span>Namunaviy ma'lumot (Namuna)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-emerald-300">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>Administrator tasdiqlagan markaz</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-start gap-3">
                    {selectedPinCenter.logo && (
                      <div className="w-12 h-12 rounded-xl bg-white overflow-hidden shrink-0">
                        <img
                          src={selectedPinCenter.logo}
                          alt={`${selectedPinCenter.name} logotipi`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain p-1"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-display text-2xl font-bold leading-tight">
                        {selectedPinCenter.name}
                      </h3>
                      <p className="mt-2 text-sm text-white/85 leading-relaxed">
                        {selectedPinCenter.description}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-white/15 text-sm">
                    <div className="flex items-start gap-2.5">
                      <Layers
                        className="w-4 h-4 text-[#F3B5C1] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs text-white/70">
                          Yo'nalishi va to'garaklar
                        </div>
                        <div className="text-white font-medium">
                          {(selectedPinCenter.categories &&
                          selectedPinCenter.categories.length > 0
                            ? selectedPinCenter.categories
                            : [selectedPinCenter.category]
                          )
                            .map((c) => getCategoryName(c))
                            .join(' · ')}
                        </div>
                        {selectedPinCenter.clubItems &&
                        selectedPinCenter.clubItems.length > 0 ? (
                          <div className="mt-2 space-y-1.5">
                            {selectedPinCenter.clubItems.map((c, idx) => (
                              <div
                                key={`${c.name}-${idx}`}
                                className="text-xs text-white/90 bg-white/10 rounded-md px-2.5 py-1.5 tabular-nums"
                              >
                                <span className="font-semibold">{c.name}</span> ·{' '}
                                {c.ageRange} · {c.price} · {c.days}, {c.time}
                              </div>
                            ))}
                          </div>
                        ) : (
                          selectedPinCenter.programs.length > 0 && (
                            <div className="text-xs text-white/85 mt-0.5">
                              {selectedPinCenter.programs.join(' · ')}
                            </div>
                          )
                        )}
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <MapPin
                        className="w-4 h-4 text-[#F3B5C1] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <div className="text-xs text-white/70">Manzil</div>
                        <div className="text-white">
                          {activeRegion.name}, {selectedPinCenter.city},{' '}
                          {selectedPinCenter.address}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Clock
                        className="w-4 h-4 text-[#F3B5C1] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <div className="text-xs text-white/70">
                          Dars jadvali
                        </div>
                        <div className="text-white tabular-nums">
                          {selectedPinCenter.schedule}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Phone
                        className="w-4 h-4 text-[#F3B5C1] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <div className="text-xs text-white/70">
                          Telefon raqami
                        </div>
                        <div className="text-white tabular-nums">
                          <a
                            href={`tel:${selectedPinCenter.phone.replace(/[^+\d]/g, '')}`}
                            className="underline decoration-white/30 underline-offset-4 hover:decoration-white"
                          >
                            {selectedPinCenter.phone}
                          </a>
                          {selectedPinCenter.telegram &&
                          selectedPinCenter.telegram !== 'Telefon orqali'
                            ? ` · ${selectedPinCenter.telegram}`
                            : ''}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectCenter(selectedPinCenter)}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#5B0E20] bg-white hover:bg-[#FAF8F8] rounded-lg transition-colors cursor-pointer"
                  >
                    <span>Batafsil va sinov darsiga yozilish</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              /* SELECTED REGION LIST VIEW */
              <>
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-white/80 mb-2">
                    <MapPin
                      className="w-4 h-4 text-[#F3B5C1]"
                      aria-hidden="true"
                    />
                    <span>Markazi: {activeRegion.centerCity}</span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                    {activeRegion.name}
                  </h3>

                  <p className="mt-3 text-sm sm:text-base text-white/85 leading-relaxed">
                    {activeRegion.description}
                  </p>

                  {availableCategories.length > 0 && (
                    <div className="mt-5 pt-5 border-t border-white/15">
                      <div className="text-xs font-medium text-white/70 mb-1.5">
                        Hududdagi mavjud yo'nalishlar
                      </div>
                      <div className="text-sm text-white/95">
                        {availableCategories.join(' · ')}
                      </div>
                    </div>
                  )}

                  <div className="mt-6 space-y-3">
                    <div className="text-xs font-medium text-white/70">
                      {onlyRealVerified
                        ? 'Administrator tasdiqlagan markazlar'
                        : 'Hududdagi tasdiqlangan va namuna markazlar'}
                    </div>
                    {regionCenters.length > 0 ? (
                      <div className="divide-y divide-white/15 border-t border-b border-white/15 max-h-[290px] overflow-y-auto pr-1">
                        {regionCenters.map((center) => (
                          <button
                            key={center.id}
                            type="button"
                            onClick={() => handlePinClick(center)}
                            className="w-full py-3 text-left flex items-center justify-between gap-4 hover:bg-white/5 px-2 -mx-2 rounded-md transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm text-white truncate">
                                  {center.name}
                                </span>
                                {center.isSample ? (
                                  <span className="text-[11px] text-[#F3B5C1] shrink-0">
                                    Namuna
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 shrink-0">
                                    <CheckCircle2
                                      className="w-3 h-3"
                                      aria-hidden="true"
                                    />
                                    <span>Tasdiqlangan</span>
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-white/75 mt-0.5 truncate tabular-nums">
                                {getCategoryName(center.category)} · {center.city} · {center.phone}
                              </div>
                            </div>
                            <ArrowRight
                              className="w-4 h-4 text-white/70 shrink-0"
                              aria-hidden="true"
                            />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-white/85 py-4 border-y border-white/15 leading-relaxed">
                        Hozircha bu hududda markazlar mavjud emas
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => onSelectRegionInDirectory(activeRegion.id)}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#5B0E20] bg-white hover:bg-[#FAF8F8] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Hudud markazlarini katalogda ko'rish</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
