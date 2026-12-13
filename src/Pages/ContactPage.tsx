import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { CATEGORIES, REGIONS } from '../data/anorData';

interface ContactPageProps {
  initialMode?: 'inquiry' | 'register';
  onOpenAddCenter?: () => void;
}

export function ContactPage({
  initialMode = 'inquiry',
  onOpenAddCenter,
}: ContactPageProps) {
  const [mode, setMode] = useState<'inquiry' | 'register'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [contactValue, setContactValue] = useState('');
  const [regionId, setRegionId] = useState('toshkent-sh');
  const [centerName, setCenterName] = useState('');
  const [categoryId, setCategoryId] = useState('it');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setSubmitted(false);
    setError('');
  }, [initialMode]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Iltimos, ism va familiyangizni to‘liq kiriting.');
      return;
    }
    if (!contactValue.trim() || contactValue.trim().length < 6) {
      setError('Iltimos, telefon raqamingiz yoki elektron pochtangizni kiriting.');
      return;
    }
    if (mode === 'register' && (!centerName.trim() || centerName.trim().length < 2)) {
      setError('Iltimos, o‘quv markazi yoki to‘garak nomini kiriting.');
      return;
    }
    if (!message.trim() || message.trim().length < 10) {
      setError('Iltimos, murojaat mazmunini batafsilroq yozing (kamida 10 ta belgi).');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  const resetForm = () => {
    setFullName('');
    setContactValue('');
    setCenterName('');
    setMessage('');
    setError('');
    setSubmitted(false);
  };

  return (
    <div className="bg-[#FAF8F8] min-h-[75vh]">
      <section className="bg-white border-b border-[#E7DCDD] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#A91D3A] mb-2">
            Aloqa va hamkorlik
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1E1315] tracking-tight">
            Biz bilan bog'laning
          </h1>
          <p className="mt-3 text-base text-[#5F4A4D] max-w-2xl leading-relaxed">
            Platforma faoliyati bo'yicha savollaringiz bo'lsa, quyidagi shakl orqali murojaat yuboring. O'quv markazini ro'yxatdan o'tkazish uchun «Markaz qo'shish» bo'limidan foydalanishingiz mumkin.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left: Contact Information */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-[#5B0E20] text-white rounded-2xl p-7 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-bold">
                    ANOR ma'lumot markazi
                  </h2>
                  <p className="mt-2 text-sm text-white/85 leading-relaxed">
                    O'zbekistonning barcha viloyatlaridagi ta'lim muassasalari, to'garaklar va ota-onalar bilan hamkorlik qilamiz.
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-white/15 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#F3B5C1] mt-1 shrink-0" aria-hidden="true" />
                    <div>
                      <div className="font-semibold">Manzil</div>
                      <div className="text-white/80">
                        Toshkent shahri, Yunusobod tumani, Amir Temur shoh ko'chasi, 107B
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#F3B5C1] mt-1 shrink-0" aria-hidden="true" />
                    <div>
                      <div className="font-semibold">Telefon</div>
                      <div className="text-white/80 tabular-nums">+998 71 200 45 60</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#F3B5C1] mt-1 shrink-0" aria-hidden="true" />
                    <div>
                      <div className="font-semibold">Elektron pochta</div>
                      <div className="text-white/80">info@anor.uz</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#F3B5C1] mt-1 shrink-0" aria-hidden="true" />
                    <div>
                      <div className="font-semibold">Ish vaqti</div>
                      <div className="text-white/80 tabular-nums">
                        Dushanba – Shanba, 09:00 – 18:00
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#E7DCDD] rounded-2xl p-6 sm:p-7 space-y-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#1E1315] mb-2">
                    Markazlarni katalogga qo'shish tartibi
                  </h3>
                  <p className="text-sm text-[#5F4A4D] leading-relaxed">
                    Har bir o'quv markazi va to'garak haqidagi ma'lumotlar platformada e'lon qilinishidan avval manzil, yo'nalishlar va bog'lanish ma'lumotlari bo'yicha administrator tomonidan tekshiriladi.
                  </p>
                </div>
                {onOpenAddCenter && (
                  <button
                    type="button"
                    onClick={onOpenAddCenter}
                    className="px-4 py-2 text-sm font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors cursor-pointer"
                  >
                    Markaz qo'shish sahifasiga o'tish
                  </button>
                )}
              </div>
            </div>

            {/* Right: Interactive Form */}
            <div className="lg:col-span-7 bg-white border border-[#E7DCDD] rounded-2xl p-6 sm:p-8">
              {/* Mode Switch */}
              <div
                className="inline-flex p-1 bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg mb-6"
                role="tablist"
                aria-label="Murojaat turi"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'inquiry'}
                  onClick={() => {
                    setMode('inquiry');
                    setSubmitted(false);
                    setError('');
                  }}
                  className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'inquiry'
                      ? 'bg-[#5B0E20] text-white'
                      : 'text-[#5F4A4D] hover:text-[#1E1315]'
                  }`}
                >
                  Umumiy murojaat
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  onClick={() => {
                    setMode('register');
                    setSubmitted(false);
                    setError('');
                  }}
                  className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    mode === 'register'
                      ? 'bg-[#A91D3A] text-white'
                      : 'text-[#5F4A4D] hover:text-[#1E1315]'
                  }`}
                >
                  Markaz qo'shish
                </button>
              </div>

              {submitted ? (
                <div className="py-10 px-6 bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl text-center space-y-4">
                  <CheckCircle2
                    className="w-10 h-10 text-[#A91D3A] mx-auto"
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-2xl font-bold text-[#1E1315]">
                    Murojaatingiz muvaffaqiyatli yuborildi
                  </h3>
                  <p className="text-sm text-[#5F4A4D] max-w-md mx-auto leading-relaxed">
                    {mode === 'register'
                      ? `Rahmat, ${fullName}! «${centerName}» markazini ANOR katalogiga qo‘shish bo‘yicha arizangiz qabul qilindi. Mutaxassislarimiz tez orada bog‘lanishadi.`
                      : `Rahmat, ${fullName}! Savolingiz qabul qilindi va ish vaqti davomida ko‘rib chiqiladi.`}
                  </p>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-5 py-2.5 text-sm font-semibold text-[#5B0E20] bg-white border border-[#E7DCDD] hover:border-[#A91D3A] rounded-lg transition-colors cursor-pointer"
                  >
                    Yangi murojaat yuborish
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                      >
                        Ism va familiya
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Dilshod Rahimov"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-channel"
                        className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                      >
                        Telefon raqami yoki elektron pochta
                      </label>
                      <input
                        id="contact-channel"
                        type="text"
                        value={contactValue}
                        onChange={(e) => setContactValue(e.target.value)}
                        placeholder="+998 90 123 45 67"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      />
                    </div>
                  </div>

                  {mode === 'register' && (
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="center-name"
                          className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                        >
                          O'quv markazi yoki to'garak nomi
                        </label>
                        <input
                          id="center-name"
                          type="text"
                          value={centerName}
                          onChange={(e) => setCenterName(e.target.value)}
                          placeholder="Masalan, Nurafshon Akademiyasi"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="center-category"
                          className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                        >
                          Asosiy yo'nalish
                        </label>
                        <select
                          id="center-category"
                          value={categoryId}
                          onChange={(e) => setCategoryId(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                        >
                          {CATEGORIES.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="contact-region"
                      className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                    >
                      Hudud
                    </label>
                    <select
                      id="contact-region"
                      value={regionId}
                      onChange={(e) => setRegionId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                    >
                      {REGIONS.map((region) => (
                        <option key={region.id} value={region.id}>
                          {region.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                    >
                      {mode === 'register'
                        ? "Markaz manzili, dasturlari va yosh toifasi haqida ma'lumot"
                        : 'Xabar matni'}
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={
                        mode === 'register'
                          ? "Manzil, o'qitiladigan kurslar, dars shakli (oflayn/onlayn) va bog'lanish ma'lumotlarini yozing..."
                          : 'Savolingiz yoki taklifingizni batafsil yozing...'
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                    />
                  </div>

                  {error && (
                    <p className="text-xs font-semibold text-[#A91D3A]" role="alert">
                      {error}
                    </p>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {mode === 'register'
                          ? "Arizani yuborish"
                          : "Xabarni yuborish"}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
