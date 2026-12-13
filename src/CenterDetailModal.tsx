import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Clock, MapPin, Phone, Send, X } from 'lucide-react';
import {
  LearningCenter,
  getCategoryName,
  getRegionName,
} from '../data/anorData';
import {
  INQUIRY_CONSTRAINTS,
  submitCenterInquiry,
  validateInquiryInput,
} from '../services/centersService';
import { ResilientImage } from './ResilientImage';

interface CenterDetailModalProps {
  center: LearningCenter | null;
  onClose: () => void;
}

export function CenterDetailModal({ center, onClose }: CenterDetailModalProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [applicantName, setApplicantName] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [selectedProgram, setSelectedProgram] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmittingInquiry, setIsSubmittingInquiry] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (center) {
      setActivePhotoIndex(0);
      setApplicantName('');
      setApplicantPhone('');
      setSelectedProgram(center.programs[0] ?? getCategoryName(center.category));
      setFormError('');
      setIsSubmittingInquiry(false);
      setSubmitted(false);
    }
  }, [center]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (center) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [center, onClose]);

  if (!center) return null;

  const galleryPhotos =
    center.photos && center.photos.length > 0 ? center.photos : [center.image];
  const currentPhoto = galleryPhotos[activePhotoIndex] ?? center.image;

  const categoryLabels =
    center.categories && center.categories.length > 0
      ? center.categories.map((c) => getCategoryName(c)).join(' · ')
      : getCategoryName(center.category);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = applicantName.trim();
    const cleanPhone = applicantPhone.trim();
    const chosenProgram = (
      selectedProgram ||
      center.programs[0] ||
      getCategoryName(center.category)
    ).trim();

    if (
      cleanName.length < INQUIRY_CONSTRAINTS.applicantName.minLength ||
      cleanName.length > INQUIRY_CONSTRAINTS.applicantName.maxLength
    ) {
      setFormError(
        `Iltimos, ism va familiyangizni kiriting (kamida ${INQUIRY_CONSTRAINTS.applicantName.minLength} ta belgi).`
      );
      return;
    }

    if (
      cleanPhone.length < INQUIRY_CONSTRAINTS.applicantPhone.minLength ||
      cleanPhone.length > INQUIRY_CONSTRAINTS.applicantPhone.maxLength ||
      !INQUIRY_CONSTRAINTS.applicantPhone.pattern.test(cleanPhone)
    ) {
      setFormError(
        'Iltimos, bog‘lanish uchun amaldagi telefon raqamini kiriting (masalan: +998 90 123 45 67).'
      );
      return;
    }

    if (!center.isSample && center.ownerUid) {
      const payload = {
        centerId: center.id,
        centerName: center.name,
        centerOwnerUid: center.ownerUid,
        applicantName: cleanName,
        applicantPhone: cleanPhone,
        program: chosenProgram,
      };
      const validationErr = validateInquiryInput(payload);
      if (validationErr) {
        setFormError(validationErr);
        return;
      }

      setFormError('');
      setIsSubmittingInquiry(true);
      try {
        await submitCenterInquiry(payload);
        setSelectedProgram(chosenProgram);
        setSubmitted(true);
      } catch (err) {
        setFormError(
          err instanceof Error
            ? err.message
            : 'So‘rovni yuborishda xatolik yuz berdi. Qayta urinib ko‘ring.'
        );
      } finally {
        setIsSubmittingInquiry(false);
      }
      return;
    }

    setFormError('');
    setSelectedProgram(chosenProgram);
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1315]/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-center-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E7DCDD] rounded-2xl max-w-3xl w-full overflow-hidden shadow-xl my-auto max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top image banner */}
        <div className="relative h-56 sm:h-64 bg-[#5B0E20] shrink-0">
          <ResilientImage
            src={currentPhoto}
            alt={center.name}
            fallbackLabel={center.name}
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1E1315]/80 via-[#1E1315]/30 to-transparent"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Oynani yopish"
            className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-white/95 text-[#1E1315] hover:bg-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 text-white flex items-end gap-3.5">
            {center.logo && (
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white border border-white/30 overflow-hidden shrink-0">
                <img
                  src={center.logo}
                  alt={`${center.name} logotipi`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain p-1.5"
                />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-white/90 mb-1">
                <span>{categoryLabels}</span>
                <span aria-hidden="true">·</span>
                <span>{getRegionName(center.regionId)}</span>
                <span aria-hidden="true">·</span>
                <span>{center.format}</span>
                <span aria-hidden="true">·</span>
                <span>{center.isSample ? 'Namuna (namoyish)' : 'Tasdiqlangan'}</span>
              </div>
              <h2
                id="modal-center-title"
                className="font-display text-2xl sm:text-3xl font-bold leading-tight"
              >
                {center.name}
              </h2>
            </div>
          </div>
        </div>

        {/* Multi-photo thumbnail strip */}
        {galleryPhotos.length > 1 && (
          <div className="px-6 py-2.5 bg-[#FAF8F8] border-b border-[#E7DCDD] flex items-center gap-2 overflow-x-auto shrink-0">
            {galleryPhotos.map((photo, idx) => (
              <button
                key={`thumb-${idx}`}
                type="button"
                onClick={() => setActivePhotoIndex(idx)}
                className={`w-16 h-12 rounded-md overflow-hidden border-2 transition-colors shrink-0 cursor-pointer ${
                  idx === activePhotoIndex
                    ? 'border-[#A91D3A]'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={photo}
                  alt={`${center.name} rasm ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Scrollable body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
          <p className="text-base text-[#1E1315] leading-relaxed">
            {center.description}
          </p>

          <div className="grid sm:grid-cols-2 gap-6 py-5 border-y border-[#E7DCDD]">
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5 text-[#1E1315]">
                <MapPin className="w-4 h-4 text-[#A91D3A] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <div className="font-medium">Manzil</div>
                  <div className="text-[#5F4A4D]">{center.city}, {center.address}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-[#1E1315]">
                <Clock className="w-4 h-4 text-[#A91D3A] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <div className="font-medium">Dars jadvali va yosh toifasi</div>
                  <div className="text-[#5F4A4D] tabular-nums">
                    {center.schedule} · {center.ageGroup}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-[#1E1315]">
                <Phone className="w-4 h-4 text-[#A91D3A] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <div className="font-medium">Aloqa</div>
                  <div className="text-[#5F4A4D] tabular-nums">
                    {center.phone}{center.telegram && center.telegram !== 'Telefon orqali' ? ` · Telegram: ${center.telegram}` : ''}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold text-[#5B0E20] mb-3">
                To'garaklar va yo'nalishlar
              </h3>
              {center.clubItems && center.clubItems.length > 0 ? (
                <div className="space-y-2.5">
                  {center.clubItems.map((club, cIdx) => (
                    <div
                      key={`${club.name}-${cIdx}`}
                      className="p-3 bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#1E1315] text-sm">
                          {club.name}
                        </span>
                        <span className="font-semibold text-[#A91D3A] tabular-nums shrink-0">
                          {club.price}
                        </span>
                      </div>
                      <div className="text-[#5F4A4D] tabular-nums">
                        {getCategoryName(club.category)} · {club.ageRange} ·{' '}
                        {club.days}, {club.time}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="space-y-2">
                  {center.programs.map((program) => (
                    <li
                      key={program}
                      className="text-sm text-[#1E1315] flex items-start gap-2"
                    >
                      <span
                        aria-hidden="true"
                        className="text-[#A91D3A] font-semibold"
                      >
                        —
                      </span>
                      <span>{program}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Quick Inquiry / Registration Form */}
          <div>
            <h3 className="font-display text-lg font-bold text-[#1E1315] mb-1">
              Sinov darsi yoki maslahat uchun so'rov
            </h3>
            <p className="text-sm text-[#5F4A4D] mb-4">
              Ma'lumotlaringizni qoldiring — markaz ma'muriyati dars jadvali va qabul shartlari bo'yicha bog'lanadi.
            </p>

            {submitted ? (
              <div className="p-5 bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#A91D3A] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[#1E1315] text-sm">
                    So'rovingiz qabul qilindi
                  </div>
                  <p className="text-sm text-[#5F4A4D] mt-1">
                    {applicantName}, {center.name} bo‘yicha «{selectedProgram}» yo‘nalishi uchun murojaatingiz yuborildi.
                  </p>
                  {center.isSample ? (
                    <p className="text-xs text-[#5F4A4D] mt-1.5">
                      Eslatma: bu namunaviy markaz. Haqiqiy tasdiqlangan markazlarga yuborilgan so‘rovlar bevosita markaz egasining shaxsiy kabinetiga saqlanadi.
                    </p>
                  ) : (
                    <p className="text-xs text-[#166534] font-medium mt-1.5">
                      Murojaatingiz markaz egasining shaxsiy kabinetiga yetkazildi.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3" noValidate>
                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="modal-name" className="block text-xs font-medium text-[#5F4A4D] mb-1">
                      Ism va familiya
                    </label>
                    <input
                      id="modal-name"
                      type="text"
                      maxLength={INQUIRY_CONSTRAINTS.applicantName.maxLength}
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="Masalan, Azizbek Karimov"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E7DCDD] rounded-lg focus:outline-none focus:border-[#A91D3A]"
                    />
                  </div>
                  <div>
                    <label htmlFor="modal-phone" className="block text-xs font-medium text-[#5F4A4D] mb-1">
                      Telefon raqami
                    </label>
                    <input
                      id="modal-phone"
                      type="tel"
                      maxLength={INQUIRY_CONSTRAINTS.applicantPhone.maxLength}
                      value={applicantPhone}
                      onChange={(e) => setApplicantPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E7DCDD] rounded-lg focus:outline-none focus:border-[#A91D3A] tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="modal-program" className="block text-xs font-medium text-[#5F4A4D] mb-1">
                      Yo'nalish
                    </label>
                    <select
                      id="modal-program"
                      value={selectedProgram}
                      onChange={(e) => setSelectedProgram(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E7DCDD] rounded-lg focus:outline-none focus:border-[#A91D3A]"
                    >
                      {(center.programs.length > 0
                        ? center.programs
                        : [getCategoryName(center.category)]
                      ).map((prog) => (
                        <option key={prog} value={prog}>
                          {prog}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {formError && (
                  <p className="text-xs font-semibold text-[#A91D3A]" role="alert">
                    {formError}
                  </p>
                )}

                <div className="pt-1 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmittingInquiry}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#A91D3A] hover:bg-[#8A142D] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{isSubmittingInquiry ? 'Yuborilmoqda...' : "So'rov yuborish"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
