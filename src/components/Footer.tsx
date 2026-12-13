import { Mail, MapPin, Phone } from 'lucide-react';
import { CATEGORIES, CategoryId } from '../data/anorData';
import { AnorLogo } from './AnorLogo';
import { PageRoute } from './Header';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  onSelectCategory: (categoryId: CategoryId) => void;
}

export function Footer({ onNavigate, onSelectCategory }: FooterProps) {
  return (
    <footer className="bg-[#3D0714] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          {/* Brand Summary */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <AnorLogo size="md" surface="dark" />
              <div>
                <span className="font-display text-xl font-bold tracking-tight block">
                  ANOR
                </span>
                <span className="text-[11px] tracking-wide text-white/75 uppercase">
                  Bilim · Imkoniyat · Kelajak
                </span>
              </div>
            </div>
            <p className="text-sm text-white/80 leading-relaxed max-w-sm">
              O'zbekiston bo'ylab o'quv markazlari, to'garaklar va qo'shimcha ta'lim dasturlarini yagona platformada jamlovchi milliy ma'lumotnoma.
            </p>
          </div>

          {/* Site Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-white">Bo'limlar</h3>
            <ul className="space-y-2 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Bosh sahifa
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('centers')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Markazlar
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('map')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  O'zbekiston xaritasi
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('cabinet')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Shaxsiy kabinet
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('add-center')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Markaz qo'shish
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Aloqa
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Admin panel
                </button>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Yo'nalishlar</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-white/80">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-white">Bog'lanish</h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#F3B5C1] mt-0.5 shrink-0" aria-hidden="true" />
                <span>Toshkent shahri, Amir Temur shoh ko'chasi, 107B</span>
              </li>
              <li className="flex items-center gap-2 tabular-nums">
                <Phone className="w-4 h-4 text-[#F3B5C1] shrink-0" aria-hidden="true" />
                <span>+998 71 200 45 60</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#F3B5C1] shrink-0" aria-hidden="true" />
                <span>info@anor.uz</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/70">
          <p>© {new Date().getFullYear()} ANOR. Barcha huquqlar himoyalangan.</p>
          <p>O'zbekiston ta'lim va to'garaklar platformasi</p>
        </div>
      </div>
    </footer>
  );
}
