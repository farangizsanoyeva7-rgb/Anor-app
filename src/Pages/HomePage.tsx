import { FormEvent, useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  LearningCenter,
  REGIONS,
  RegionId,
  filterCenters,
  getRegionName,
} from '../data/anorData';
import { CenterCard } from '../components/CenterCard';
import { ResilientImage } from '../components/ResilientImage';
import { UzbekistanMapSection } from '../components/UzbekistanMapSection';
import { AnorLogo } from '../components/AnorLogo';
import { PageRoute } from '../components/Header';

interface HomePageProps {
  centers: LearningCenter[];
  onNavigate: (page: PageRoute) => void;
  onExploreWithFilters: (filters: {
    query?: string;
    category?: CategoryId | 'all';
    region?: RegionId | 'all';
  }) => void;
  onSelectCenter: (center: LearningCenter) => void;
}

export function HomePage({
  centers,
  onNavigate,
  onExploreWithFilters,
  onSelectCenter,
}: HomePageProps) {
  const [heroQuery, setHeroQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [selectedRegion, setSelectedRegion] = useState<RegionId | 'all'>('all');
  const [filterQuery, setFilterQuery] = useState('');
  const [onlyApproved, setOnlyApproved] = useState<boolean>(true);

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    onExploreWithFilters({
      query: heroQuery.trim(),
      category: 'all',
      region: 'all',
    });
  };

  const filteredCenters = useMemo(() => {
    return filterCenters(centers, {
      query: filterQuery,
      category: selectedCategory,
      region: selectedRegion,
      onlyApproved,
    });
  }, [centers, selectedCategory, selectedRegion, filterQuery, onlyApproved]);

  const hasSampleMatches = useMemo(() => {
    if (!onlyApproved) return false;
    return (
      filterCenters(centers, {
        query: filterQuery,
        category: selectedCategory,
        region: selectedRegion,
        onlyApproved: false,
      }).length > 0
    );
  }, [centers, selectedCategory, selectedRegion, filterQuery, onlyApproved]);

  const previewCenters = filteredCenters.slice(0, 6);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-[#E7DCDD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="flex items-center gap-3.5 mb-4">
                <AnorLogo size="md" />
                <div>
                  <p className="text-sm font-semibold text-[#A91D3A]">
                    O'zbekiston bo'ylab ta'lim va to'garaklar
                  </p>
                  <p className="text-xs text-[#5F4A4D]">
                    Bilim · Imkoniyat · Kelajak
                  </p>
                </div>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1E1315] tracking-tight leading-[1.12]">
                Qiziqishingizga mos o'quv markazi va to'garakni toping
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#5F4A4D] leading-relaxed max-w-xl">
                ANOR — O'zbekistonning barcha hududlaridagi IT, sun'iy intellekt, sport, san'at, musiqa, tillar va aniq fanlar bo'yicha o'quv markazlarini bir joyda jamlovchi qulay platforma.
              </p>

              {/* Hero Search Form */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-8 flex flex-col sm:flex-row gap-3 max-w-xl"
              >
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#5F4A4D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Markaz nomi, to'garak yoki shahar..."
                    aria-label="Markaz nomi, to'garak yoki shahar bo'yicha qidirish"
                    className="w-full pl-10 pr-4 py-3 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg text-[#1E1315] placeholder:text-[#5F4A4D]/70 focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 text-sm font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B0E20]"
                >
                  Markaz qidirish
                </button>
              </form>

              {/* Quick Category Text Links */}
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#5F4A4D]">
                <span className="font-medium text-[#1E1315]">Yo'nalishlar:</span>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onExploreWithFilters({ category: cat.id })}
                    className="hover:text-[#A91D3A] underline decoration-[#E7DCDD] underline-offset-4 hover:decoration-[#A91D3A] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-2xl overflow-hidden border border-[#E7DCDD] bg-[#5B0E20] flex flex-col">
                <div className="relative flex-1 min-h-[280px] sm:min-h-[360px]">
                  <ResilientImage
                    src="/src/assets/images/hero_anor_learning_1794934876442.jpg"
                    alt="O'zbekistondagi zamonaviy o'quv markazida dars jarayoni"
                    fallbackLabel="ANOR — O'zbekiston ta'lim platformasi"
                    className="w-full h-full lg:h-full object-cover"
                  />
                </div>
                <div className="px-6 py-4 bg-[#5B0E20] text-white flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-medium">
                    Qoraqalpog'istondan Andijongacha barcha hududlar
                  </span>
                  <span className="text-white/80">
                    Oflayn va onlayn dasturlar
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Category Filter Explorer */}
      <section className="py-16 sm:py-20 bg-[#FAF8F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-sm font-semibold text-[#A91D3A] mb-2">
                Tezkor saralash
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1315] tracking-tight">
                O'quv markazlari va to'garaklar
              </h2>
            </div>

            <button
              type="button"
              onClick={() =>
                onExploreWithFilters({
                  category: selectedCategory,
                  region: selectedRegion,
                  query: filterQuery,
                })
              }
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#5B0E20] hover:text-[#A91D3A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Barcha markazlarni ochish</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Filter Toolbar */}
          <div className="bg-white border border-[#E7DCDD] rounded-xl p-4 sm:p-5 mb-8 space-y-4">
            <div className="grid sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7 relative">
                <Search
                  className="w-4 h-4 text-[#5F4A4D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder="Kurs, markaz yoki shahar nomi bo'yicha saralash..."
                  aria-label="Kurs, markaz yoki shahar nomi bo'yicha saralash"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                />
              </div>

              <div className="sm:col-span-5">
                <select
                  value={selectedRegion}
                  onChange={(e) =>
                    setSelectedRegion(e.target.value as RegionId | 'all')
                  }
                  aria-label="Hudud bo'yicha saralash"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg text-[#1E1315] focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                >
                  <option value="all">Barcha hududlar</option>
                  {REGIONS.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Category Buttons & Source Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full"
                role="group"
                aria-label="Yo'nalishlar bo'yicha saralash"
              >
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'bg-[#5B0E20] text-white'
                      : 'bg-[#FAF8F8] text-[#5F4A4D] border border-[#E7DCDD] hover:border-[#A91D3A] hover:text-[#1E1315]'
                  }`}
                >
                  Barchasi
                </button>
                {CATEGORIES.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#A91D3A] text-white'
                          : 'bg-[#FAF8F8] text-[#5F4A4D] border border-[#E7DCDD] hover:border-[#A91D3A] hover:text-[#1E1315]'
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>

              <div
                className="inline-flex p-1 bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg shrink-0"
                role="group"
                aria-label="Ma'lumot manbasi filtri"
              >
                <button
                  type="button"
                  onClick={() => setOnlyApproved(true)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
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
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    !onlyApproved
                      ? 'bg-[#5B0E20] text-white'
                      : 'text-[#5F4A4D] hover:text-[#1E1315]'
                  }`}
                >
                  Namuna markazlar bilan
                </button>
              </div>
            </div>
          </div>

          {/* Filtered Preview Grid */}
          {previewCenters.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {previewCenters.map((center) => (
                <CenterCard
                  key={center.id}
                  center={center}
                  onSelect={onSelectCenter}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-[#E7DCDD] rounded-xl p-10 text-center">
              <p className="font-display text-lg font-bold text-[#1E1315]">
                {selectedRegion !== 'all'
                  ? 'Hozircha bu hududda markazlar mavjud emas'
                  : "Tanlangan mezonlar bo'yicha markaz topilmadi"}
              </p>
              <p className="text-sm text-[#5F4A4D] mt-2 max-w-md mx-auto">
                {selectedRegion !== 'all'
                  ? `${getRegionName(selectedRegion)} bo'yicha hozircha administrator tasdiqlagan markaz topilmadi.`
                  : "Qidiruv so'zini o'zgartiring yoki barcha hudud va yo'nalishlarni ko'rish uchun filtrlarni tozalang."}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {(selectedCategory !== 'all' ||
                  selectedRegion !== 'all' ||
                  filterQuery.trim() !== '') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setSelectedRegion('all');
                      setFilterQuery('');
                    }}
                    className="px-4 py-2 text-sm font-medium text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors cursor-pointer"
                  >
                    Filtrlarni tozalash
                  </button>
                )}
                {onlyApproved && hasSampleMatches && (
                  <button
                    type="button"
                    onClick={() => setOnlyApproved(false)}
                    className="px-4 py-2 text-sm font-medium text-[#5B0E20] bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#A91D3A] rounded-lg transition-colors cursor-pointer"
                  >
                    Namuna markazlarni ko'rish
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Editorial Directions Showcase (Asymmetric Bento Grid) */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#E7DCDD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-semibold text-[#A91D3A] mb-2">
              Asosiy ta'lim yo'nalishlari
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1315] tracking-tight">
              Har bir qiziqish va yosh uchun alohida muhit
            </h2>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Marquee Card: IT va Sun'iy intellekt */}
            <div className="lg:col-span-7 bg-[#FAF8F8] border border-[#E7DCDD] rounded-2xl overflow-hidden flex flex-col sm:flex-row">
              <div className="sm:w-1/2 aspect-[4/3] sm:aspect-auto bg-[#F4EFEF]">
                <ResilientImage
                  src="/src/assets/images/cat_it_ai_robotics_1794934877832.jpg"
                  alt="IT va sun'iy intellekt darslari"
                  fallbackLabel="IT va Sun'iy intellekt"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:w-1/2 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-[#A91D3A] mb-2">
                    01. Texnologiya
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#1E1315] mb-3">
                    IT va sun'iy intellekt
                  </h3>
                  <p className="text-sm text-[#5F4A4D] leading-relaxed">
                    Dasturlash tillari, veb va mobil ilovalar yaratish, ma'lumotlar tahlili, mashinaviy o'qitish hamda robototexnika bo'yicha amaliy to'garaklar.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onExploreWithFilters({ category: 'it' })}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#5B0E20] hover:bg-[#3D0714] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    IT markazlari
                  </button>
                  <button
                    type="button"
                    onClick={() => onExploreWithFilters({ category: 'ai' })}
                    className="px-4 py-2 text-xs font-semibold text-[#5B0E20] bg-white border border-[#E7DCDD] hover:border-[#A91D3A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Sun'iy intellekt
                  </button>
                </div>
              </div>
            </div>

            {/* Secondary Card: San'at va musiqa */}
            <div className="lg:col-span-5 bg-[#5B0E20] text-white rounded-2xl overflow-hidden flex flex-col">
              <div className="aspect-[16/9] bg-[#3D0714]">
                <ResilientImage
                  src="/src/assets/images/cat_art_music_1794934877426.jpg"
                  alt="San'at va musiqa studiyasi"
                  fallbackLabel="San'at va Musiqa"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-[#F3B5C1] mb-2">
                    02. Ijod va madaniyat
                  </div>
                  <h3 className="font-display text-2xl font-bold mb-2">
                    San'at va musiqa
                  </h3>
                  <p className="text-sm text-white/85 leading-relaxed">
                    Tasviriy san'at, kulolchilik, grafik dizayn hamda milliy va jahon musiqa cholg'ulari ijrochiligi.
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onExploreWithFilters({ category: 'art' })}
                    className="px-4 py-2 text-xs font-semibold text-[#5B0E20] bg-white hover:bg-[#FAF8F8] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    San'at
                  </button>
                  <button
                    type="button"
                    onClick={() => onExploreWithFilters({ category: 'music' })}
                    className="px-4 py-2 text-xs font-semibold text-white border border-white/25 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Musiqa
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Row Card: Tillar va Fan */}
            <div className="lg:col-span-7 bg-[#FAF8F8] border border-[#E7DCDD] rounded-2xl overflow-hidden flex flex-col sm:flex-row">
              <div className="sm:w-1/2 aspect-[4/3] sm:aspect-auto bg-[#F4EFEF]">
                <ResilientImage
                  src="/src/assets/images/cat_science_lab_1794934878631.jpg"
                  alt="Tillar va tabiiy fanlar laboratoriyasi"
                  fallbackLabel="Tillar va Fan"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:w-1/2 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-[#A91D3A] mb-2">
                    03. Akademik bilimlar
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#1E1315] mb-3">
                    Tillar va aniq fanlar
                  </h3>
                  <p className="text-sm text-[#5F4A4D] leading-relaxed">
                    Xorijiy tillarni amaliy muloqot orqali o'rganish, matematika, fizika, kimyo va biologiya laboratoriyalari.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onExploreWithFilters({ category: 'languages' })}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Tillar
                  </button>
                  <button
                    type="button"
                    onClick={() => onExploreWithFilters({ category: 'science' })}
                    className="px-4 py-2 text-xs font-semibold text-[#5B0E20] bg-white border border-[#E7DCDD] hover:border-[#A91D3A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Fan to'garaklari
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Row Card: Sport */}
            <div className="lg:col-span-5 bg-white border border-[#E7DCDD] rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-[#A91D3A] mb-2">
                  04. Jismoniy tarbiya
                </div>
                <h3 className="font-display text-2xl font-bold text-[#1E1315] mb-3">
                  Sport va shaxmat sektsiyalari
                </h3>
                <p className="text-sm text-[#5F4A4D] leading-relaxed mb-4">
                  Shaxmat, suzish, badiiy gimnastika, futbol, kurash va jamoaviy sport turlari bo'yicha bolalar va o'smirlar guruhlari.
                </p>
                <div className="text-xs text-[#5F4A4D] space-y-1.5 border-t border-[#E7DCDD] pt-4">
                  <div>Shaxmat va mantiqiy o'yinlar</div>
                  <div>Suzish va gimnastika</div>
                  <div>Futbol, voleybol va yakkakurash</div>
                </div>
              </div>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onExploreWithFilters({ category: 'sport' })}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#5B0E20] hover:bg-[#3D0714] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Sport markazlarini ko'rish</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Uzbekistan Map Section */}
      <UzbekistanMapSection
        centers={centers}
        onSelectRegionInDirectory={(regionId) =>
          onExploreWithFilters({ region: regionId })
        }
        onSelectCenter={onSelectCenter}
      />

      {/* Call to Action for Educational Centers */}
      <section className="py-16 sm:py-20 bg-[#FAF8F8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-[#E7DCDD] rounded-2xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#A91D3A] mb-2">
                O'quv markazlari uchun
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1315] tracking-tight">
                O'quv markazingiz yoki to'garagingizni ANOR katalogiga qo'shing
              </h2>
              <p className="mt-3 text-base text-[#5F4A4D] leading-relaxed">
                O'zbekistonning barcha viloyatlaridagi ota-onalar va o'quvchilar markazingiz dasturlari, manzili hamda qabul tartibi haqida aniq ma'lumot olishlari mumkin.
              </p>
            </div>
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('add-center')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Markaz qo'shish</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
