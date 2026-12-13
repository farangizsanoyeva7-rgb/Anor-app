import { ArrowUpRight } from 'lucide-react';
import {
  LearningCenter,
  getCategoryName,
  getRegionName,
} from '../data/anorData';
import { ResilientImage } from './ResilientImage';

interface CenterCardProps {
  center: LearningCenter;
  onSelect: (center: LearningCenter) => void;
}

export function CenterCard({ center, onSelect }: CenterCardProps) {
  const categoryLabel =
    center.categories && center.categories.length > 0
      ? center.categories.map((c) => getCategoryName(c)).join(', ')
      : getCategoryName(center.category);
  const regionLabel = getRegionName(center.regionId);

  return (
    <article className="group bg-white border border-[#E7DCDD] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:border-[#A91D3A]/50 hover:shadow-sm">
      <div className="aspect-[16/10] w-full overflow-hidden bg-[#F4EFEF] relative">
        <ResilientImage
          src={center.image}
          alt={center.name}
          fallbackLabel={center.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="p-6 flex-1 flex flex-col">
        {/* Unboxed quiet 1-line kicker metadata (Zero-Pill Discipline) */}
        <div className="flex items-center gap-2 text-xs font-medium text-[#A91D3A] mb-2">
          <span className="truncate">{categoryLabel}</span>
          <span aria-hidden="true" className="text-[#C7B3B6]">·</span>
          <span className="text-[#5F4A4D] truncate">{center.city}</span>
          <span aria-hidden="true" className="text-[#C7B3B6]">·</span>
          <span className="text-[#5F4A4D] shrink-0">
            {center.isSample ? 'Namuna' : 'Tasdiqlangan'}
          </span>
        </div>

        <div className="flex items-start gap-3 mb-2">
          {center.logo && (
            <div className="w-10 h-10 rounded-lg border border-[#E7DCDD] bg-white overflow-hidden shrink-0">
              <img
                src={center.logo}
                alt={`${center.name} logotipi`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain p-1"
              />
            </div>
          )}
          <h3 className="font-display text-lg font-bold text-[#1E1315] leading-snug">
            <button
              type="button"
              onClick={() => onSelect(center)}
              className="text-left hover:text-[#A91D3A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A91D3A] rounded-sm"
            >
              {center.name}
            </button>
          </h3>
        </div>

        <p className="text-sm text-[#5F4A4D] leading-relaxed mb-4 line-clamp-2">
          {center.description}
        </p>

        {/* Unboxed factual metadata line */}
        <div className="text-xs text-[#5F4A4D] mb-4 pb-4 border-b border-[#E7DCDD] flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
          <span>{center.ageGroup}</span>
          <span aria-hidden="true" className="text-[#C7B3B6]">·</span>
          <span>{center.format}</span>
          <span aria-hidden="true" className="text-[#C7B3B6]">·</span>
          <span className="truncate">{regionLabel}</span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-4">
          <span className="text-xs text-[#5F4A4D] truncate">
            {center.programs[0]}
          </span>
          <button
            type="button"
            onClick={() => onSelect(center)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B0E20] hover:text-[#A91D3A] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A91D3A] rounded-sm"
          >
            <span>Batafsil</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
