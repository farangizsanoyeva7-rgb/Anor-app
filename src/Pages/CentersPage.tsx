import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import {
  AgeBracket,
  CATEGORIES,
  CategoryId,
  LearningCenter,
  LearningFormat,
  REGIONS,
  RegionId,
  filterCenters,
  getRegionName,
  normalizeUzbekText,
  tryResolveRegionId,
} from '../data/anorData';
import { CenterCard } from '../components/CenterCard';

export interface DirectoryFilters {
  query: string;
  category: CategoryId | 'all';
  region: RegionId | 'all';
  district?: string | 'all';
  format: LearningFormat | 'all';
  ageBracket: AgeBracket | 'all';
}

interface CentersPageProps {
  centers: LearningCenter[];
  filters: DirectoryFilters;
  onChangeFilters: (next: DirectoryFilters) => void;
  onSelectCenter: (center: LearningCenter) => void;
}

export function CentersPage({
  centers,
  filters,
  onChangeFilters,
  onSelectCenter,
}: CentersPageProps) {
  const [onlyApproved, setOnlyApproved] = useState<boolean>(true);
  const activeDistrict = filters.district ?? 'all';

  const availableDistricts = useMemo(() => {
    if (filters.region === 'all') return [];
    const seen = new Map<string, string>();
    for (const c of centers) {
      if (onlyApproved && c.isSample) continue;
      if (tryResolveRegionId(c.regionId) !== filters.region) continue;
      const rawDistrict = (c.district || c.city || '').trim();
      if (!rawDistrict) continue;
      const key = normalizeUzbekText(rawDistrict);
      if (!seen.has(key)) {
        seen.set(key, rawDistrict);
      }
    }
    return Array.from(seen.values()).sort((a, b) => a.localeCompare(b, 'uz'));
  }, [centers, filters.region, onlyApproved]);

  const filteredCenters = useMemo(() => {
    return filterCenters(centers, {
      query: filters.query,
      category: filters.category,
      region: filters.region,
      district: activeDistrict,
      format: filters.format,
      ageBracket: filters.ageBracket,
      onlyApproved,
    });
  }, [centers, filters, activeDistrict, onlyApproved]);

  const hasSampleInSelectedRegion = useMemo(() => {
    if (!onlyApproved) return false;
    return (
      filterCenters(centers, {
        query: filters.query,
        category: filters.category,
        region: filters.region,
        district: activeDistrict,
        format: filters.format,
        ageBracket: filters.ageBracket,
        onlyApproved: false,
      }).length > 0
    );
  }, [centers, filters, activeDistrict, onlyApproved]);

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.category !== 'all' ||
    filters.region !== 'all' ||
    activeDistrict !== 'all' ||
    filters.format !== 'all' ||
    filters.ageBracket !== 'all';

  const resetFilters = () => {
    onChangeFilters({
      query: '',
      category: 'all',
      region: 'all',
      district: 'all',
      format: 'all',
      ageBracket: 'all',
    });
  };

  return (
    <div className="bg-[#FAF8F8] min-h-[75vh]">
      {/* Page Header */}
      <section className="bg-white border-b border-[#E7DCDD] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#A91D3A] mb-2">
            Milliy ta'lim katalogi
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1E1315] tracking-tight">
            O'quv markazlari va to'garaklar
          </h1>
          <p className="mt-3 text-base text-[#5F4A4D] max-w-2xl leading-relaxed">
            Yo'nalish, hudud, tuman, dars shakli va yosh toifasi bo'yicha tasdiqlangan o'quv markazini tanlang.
          </p>

          {/* Search and Dropdown Filters */}
          <div className="mt-8 bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl p-4 sm:p-5 space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-3">
              <div className="lg:col-span-4 relative">
                <Search
                  className="w-4 h-4 text-[#5F4A4D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={filters.query}
                  onChange={(e) =>
                    onChangeFilters({ ...filters, query: e.target.value })
                  }
                  placeholder="Markaz, tuman yoki dastur nomi..."
                  aria-label="Markaz, tuman yoki dastur nomi bo'yicha qidirish"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E7DCDD] rounded-lg focus:outline-none focus:border-[#A91D3A]"
                />
              </div>

              <div className="lg:col-span-3">
                <select
                  value={filters.region}
                  onChange={(e) =>
                    onChangeFilters({
                      ...filters,
                      region: e.target.value as RegionId | 'all',
                      district: 'all',
                    })
                  }
                  aria-label="Hududni tanlash"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E7DCDD] rounded-lg text-[#1E1315] focus:outline-none focus:border-[#A91D3A]"
                >
                  <option value="all">Barcha hududlar</option>
                  {REGIONS.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <select
                  value={activeDistrict}
                  disabled={
                    filters.region === 'all' || availableDistricts.length === 0
                  }
                  onChange={(e) =>
                    onChangeFilters({
                      ...filters,
                      district: e.target.value,
                    })
                  }
                  aria-label="Tuman yoki shaharni tanlash"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E7DCDD] rounded-lg text-[#1E1315] focus:outline-none focus:border-[#A91D3A] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <option value="all">Barcha tumanlar</option>
                  {availableDistricts.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3 grid grid-cols-2 gap-3">
                <select
                  value={filters.format}
                  onChange={(e) =>
                    onChangeFilters({
                      ...filters,
                      format: e.target.value as LearningFormat | 'all',
                    })
                  }
                  aria-label="Dars shaklini tanlash"
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#E7DCDD] rounded-lg text-[#1E1315] focus:outline-none focus:border-[#A91D3A]"
                >
                  <option value="all">Barcha shakllar</option>
                  <option value="Oflayn">Oflayn</option>
                  <option value="Onlayn">Onlayn</option>
                  <option value="Oflayn va onlayn">Oflayn va onlayn</option>
                </select>

                <select
                  value={filters.ageBracket}
                  onChange={(e) =>
                    onChangeFilters({
                      ...filters,
                      ageBracket: e.target.value as AgeBracket | 'all',
                    })
                  }
                  aria-label="Yosh toifasini tanlash"
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#E7DCDD] rounded-lg text-[#1E1315] focus:outline-none focus:border-[#A91D3A]"
                >
                  <option value="all">Barcha yoshlar</option>
                  <option value="children">Bolalar (6–12 yosh)</option>
                  <option value="teens">O'smirlar (13–17 yosh)</option>
                  <option value="adults">Kattalar (18+ yosh)</option>
                </select>
              </div>
            </div>

            {/* Source Switcher & Result Counter */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#E7DCDD]/80">
              <div
                className="inline-flex p-1 bg-white border border-[#E7DCDD] rounded-lg max-w-full overflow-x-auto"
                role="group"
                aria-label="Katalog manbasi filtri"
              >
                <button
                  type="button"
                  onClick={() => {
                    setOnlyApproved(true);
                    if (activeDistrict !== 'all') {
                      onChangeFilters({ ...filters, district: 'all' });
                    }
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    onlyApproved
                      ? 'bg-[#A91D3A] text-white'
                      : 'text-[#5F4A4D] hover:text-[#1E1315]'
                  }`}
                >
                  Faqat tasdiqlanganlar
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyApproved(false)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    !onlyApproved
                      ? 'bg-[#5B0E20] text-white'
                      : 'text-[#5F4A4D] hover:text-[#1E1315]'
                  }`}
                >
                  Namuna markazlar bilan
                </button>
              </div>

              <p className="text-xs text-[#5F4A4D] tabular-nums">
                {filters.region !== 'all'
                  ? `${getRegionName(filters.region)}: ${filteredCenters.length} ta markaz`
                  : `Jami ko'rsatilmoqda: ${filteredCenters.length} ta markaz`}
              </p>
            </div>

            {/* Category Buttons */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div
                className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full"
                role="group"
                aria-label="Kategoriyalar"
              >
                <button
                  type="button"
                  onClick={() =>
                    onChangeFilters({ ...filters, category: 'all' })
                  }
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filters.category === 'all'
                      ? 'bg-[#5B0E20] text-white'
                      : 'bg-white text-[#5F4A4D] border border-[#E7DCDD] hover:border-[#A91D3A] hover:text-[#1E1315]'
                  }`}
                >
                  Barchasi
                </button>
                {CATEGORIES.map((cat) => {
                  const isActive = filters.category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        onChangeFilters({ ...filters, category: cat.id })
                      }
                      className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#A91D3A] text-white'
                          : 'bg-white text-[#5F4A4D] border border-[#E7DCDD] hover:border-[#A91D3A] hover:text-[#1E1315]'
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A91D3A] hover:text-[#5B0E20] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Filtrlarni tozalash</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Results Grid */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredCenters.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCenters.map((center) => (
                <CenterCard
                  key={center.id}
                  center={center}
                  onSelect={onSelectCenter}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-[#E7DCDD] rounded-2xl p-12 text-center max-w-xl mx-auto">
              <h2 className="font-display text-xl font-bold text-[#1E1315]">
                {filters.region !== 'all'
                  ? 'Hozircha bu hududda markazlar mavjud emas'
                  : "Hech qanday o'quv markazi topilmadi"}
              </h2>
              <p className="mt-2 text-sm text-[#5F4A4D] leading-relaxed">
                {filters.region !== 'all'
                  ? `${getRegionName(filters.region)} bo'yicha tanlangan mezonlarga mos administrator tasdiqlagan markaz topilmadi.`
                  : "Tanlangan filtrlar bo'yicha tasdiqlangan markazlar mavjud emas."}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors cursor-pointer"
                  >
                    Barcha hududlarni ko'rsatish
                  </button>
                )}
                {onlyApproved && hasSampleInSelectedRegion && (
                  <button
                    type="button"
                    onClick={() => setOnlyApproved(false)}
                    className="px-5 py-2.5 text-sm font-semibold text-[#5B0E20] bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#A91D3A] rounded-lg transition-colors cursor-pointer"
                  >
                    Namuna markazlarni ko'rish
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
