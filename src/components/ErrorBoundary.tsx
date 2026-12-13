export const ANOR_LOGO_SRC =
  '/assets/aistudio/photo_2026-12-13_16.00.53_14888ff9.jpeg';

interface AnorLogoProps {
  size?: 'nav' | 'sm' | 'md' | 'lg';
  surface?: 'light' | 'dark';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AnorLogoProps['size']>, string> = {
  nav: 'w-[52px] h-[52px] md:w-10 md:h-10',
  sm: 'w-12 h-12 sm:w-10 sm:h-10',
  md: 'w-16 h-16 sm:w-14 sm:h-14',
  lg: 'w-24 h-24 sm:w-20 sm:h-20',
};

export function AnorLogo({
  size = 'sm',
  surface = 'light',
  className = '',
}: AnorLogoProps) {
  const borderClass =
    surface === 'dark'
      ? 'ring-1 ring-white/20 bg-white'
      : 'border border-[#E7DCDD] bg-white';

  return (
    <span
      className={`inline-flex items-center justify-center aspect-square shrink-0 rounded-[22%] overflow-hidden ${borderClass} ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src={ANOR_LOGO_SRC}
        alt="ANOR logotipi"
        className="w-full h-full object-cover scale-[1.03]"
      />
    </span>
  );
}
