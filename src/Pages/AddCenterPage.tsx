import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  ImagePlus,
  Inbox,
  LogIn,
  LogOut,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { Timestamp } from 'firebase/firestore';
import {
  CATEGORIES,
  CategoryId,
  LearningFormat,
  REGIONS,
  RegionId,
  getCategoryName,
  getRegionName,
} from '../data/anorData';
import { auth, googleProvider } from '../firebase';
import {
  ApprovalStatus,
  CENTER_CONSTRAINTS,
  CenterInquiry,
  CenterSubmission,
  INQUIRY_STATUS_LABELS,
  InquiryStatus,
  LEARNING_FORMATS,
  OWNER_CONSTRAINTS,
  OwnerProfile,
  deleteCenterSubmission,
  saveOwnerProfile,
  submitCenter,
  subscribeOwnerCenters,
  subscribeOwnerInquiries,
  subscribeOwnerProfile,
  updateCenterApprovalStatus,
  updateInquiryStatus,
  updateOwnerCenter,
  validateCenterInput,
  validateOwnerProfileInput,
} from '../services/centersService';
import { compressUploadedPhoto } from '../utils/imageCompress';
import { ResilientImage } from '../components/ResilientImage';
import { AnorLogo } from '../components/AnorLogo';

interface AddCenterPageProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminSubmissions?: CenterSubmission[];
  initialTab?: 'cabinet' | 'submit' | 'admin';
}

function StatusLabel({ status }: { status: ApprovalStatus }) {
  if (status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Tasdiqlangan · Nashr qilingan</span>
      </span>
    );
  }
  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A91D3A]">
        <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Rad etilgan</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A3412]">
      <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>Kutilmoqda · Tekshiruvda</span>
    </span>
  );
}

function InquiryStatusBadge({ status }: { status: InquiryStatus }) {
  if (status === 'answered') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#BBF7D0] bg-[#F0FDF4] text-xs font-semibold text-[#166534]">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{INQUIRY_STATUS_LABELS.answered}</span>
      </span>
    );
  }
  if (status === 'in_review') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#FED7AA] bg-[#FFF7ED] text-xs font-semibold text-[#9A3412]">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{INQUIRY_STATUS_LABELS.in_review}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#F2CDD5] bg-[#FDF2F4] text-xs font-semibold text-[#A91D3A]">
      <Inbox className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{INQUIRY_STATUS_LABELS.new}</span>
    </span>
  );
}

function formatInquiryDate(ts?: Timestamp | null): string {
  if (!ts) return 'Hozirgina';
  const date = ts.toDate();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function AddCenterPage({
  user,
  authReady,
  isAdmin,
  adminSubmissions = [],
  initialTab = 'submit',
}: AddCenterPageProps) {
  const [activeTab, setActiveTab] = useState<'cabinet' | 'submit' | 'admin'>(
    initialTab === 'admin' && !isAdmin ? 'cabinet' : initialTab
  );

  // Sync tab when user clicks Kabinet vs Markaz qo'shish in header
  useEffect(() => {
    setActiveTab(initialTab === 'admin' && !isAdmin ? 'cabinet' : initialTab);
  }, [initialTab, isAdmin]);

  // Ensure non-admins never remain on the admin tab
  useEffect(() => {
    if (!isAdmin && activeTab === 'admin') {
      setActiveTab('cabinet');
    }
  }, [isAdmin, activeTab]);

  // Owner profile from Firestore
  const [ownerProfile, setOwnerProfile] = useState<OwnerProfile | null>(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileNameInput, setProfileNameInput] = useState('');
  const [profilePhoneInput, setProfilePhoneInput] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileSavedMsg, setProfileSavedMsg] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Center Form states (shared for New Center and Edit Center)
  const [editingCenter, setEditingCenter] = useState<CenterSubmission | null>(
    null
  );
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [name, setName] = useState('');
  const [categories, setCategories] = useState<CategoryId[]>(['it']);
  const [clubs, setClubs] = useState<string[]>([]);
  const [clubDraft, setClubDraft] = useState('');
  const [schedule, setSchedule] = useState('');
  const [format, setFormat] = useState<LearningFormat>('Oflayn');
  const [regionId, setRegionId] = useState<RegionId>('toshkent-sh');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [authError, setAuthError] = useState('');
  const [submittedSuccessMsg, setSubmittedSuccessMsg] = useState('');
  const [submittedIsPending, setSubmittedIsPending] = useState(true);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Lists
  const [mySubmissions, setMySubmissions] = useState<CenterSubmission[]>([]);
  const [ownerInquiries, setOwnerInquiries] = useState<CenterInquiry[]>([]);
  const [cabinetSection, setCabinetSection] = useState<'centers' | 'inquiries'>('centers');
  const [inquiryFilter, setInquiryFilter] = useState<InquiryStatus | 'all'>('all');
  const [updatingInquiryId, setUpdatingInquiryId] = useState<string | null>(null);
  const [adminFilter, setAdminFilter] = useState<ApprovalStatus | 'all'>('pending');
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user) {
      setOwnerProfile(null);
      setMySubmissions([]);
      setOwnerInquiries([]);
      return;
    }

    const unsubProfile = subscribeOwnerProfile(
      user.uid,
      (prof) => {
        setOwnerProfile(prof);
        if (prof) {
          setProfileNameInput(prof.fullName);
          setProfilePhoneInput(prof.phone);
          setOwnerName((prev) => prev || prof.fullName);
          setOwnerPhone((prev) => prev || prof.phone);
        } else if (user.displayName) {
          setProfileNameInput((prev) => prev || user.displayName || '');
          setOwnerName((prev) => prev || user.displayName || '');
        }
      },
      (err) => {
        console.error('Owner profile subscription error:', err);
      }
    );

    const unsubCenters = subscribeOwnerCenters(
      user.uid,
      setMySubmissions,
      (err) => {
        console.error('Owner centers subscription error:', err);
      }
    );

    const unsubInquiries = subscribeOwnerInquiries(
      user.uid,
      setOwnerInquiries,
      (err) => {
        console.error('Owner inquiries subscription error:', err);
      }
    );

    return () => {
      unsubProfile();
      unsubCenters();
      unsubInquiries();
    };
  }, [authReady, user]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError(
        "Google hisobiga kirish yakunlanmadi. Qayta urinib ko'ring."
      );
    }
  };

  const handleSignOut = async () => {
    setEditingCenter(null);
    setActiveTab('submit');
    await signOut(auth);
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setProfileError('');
    setProfileSavedMsg('');

    if (!user.emailVerified) {
      setProfileError(
        "Profilni saqlash uchun tasdiqlangan Google elektron pochtasi talab qilinadi."
      );
      return;
    }

    const err = validateOwnerProfileInput(profileNameInput, profilePhoneInput);
    if (err) {
      setProfileError(err);
      return;
    }

    setSavingProfile(true);
    try {
      await saveOwnerProfile(user, profileNameInput, profilePhoneInput);
      setOwnerName(profileNameInput.trim());
      setOwnerPhone(profilePhoneInput.trim());
      setEditingProfile(false);
      setProfileSavedMsg('Shaxsiy profil ma’lumotlari saqlandi.');
    } catch (error) {
      setProfileError(
        error instanceof Error
          ? error.message
          : 'Profilni saqlashda xatolik yuz berdi.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const toggleCategory = (catId: CategoryId) => {
    setCategories((prev) => {
      if (prev.includes(catId)) {
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== catId);
      }
      return [...prev, catId];
    });
  };

  const handleAddClub = () => {
    const clean = clubDraft.trim();
    if (!clean) return;
    if (clubs.length >= CENTER_CONSTRAINTS.clubs.maxItems) {
      setFormError(
        `Eng ko'pi bilan ${CENTER_CONSTRAINTS.clubs.maxItems} ta to'garak qo'shish mumkin.`
      );
      return;
    }
    if (clean.length < CENTER_CONSTRAINTS.clubs.itemMinLength) {
      setFormError(
        `To'garak nomi kamida ${CENTER_CONSTRAINTS.clubs.itemMinLength} ta belgidan iborat bo'lishi kerak.`
      );
      return;
    }
    if (!clubs.includes(clean)) {
      setClubs((prev) => [...prev, clean]);
    }
    setClubDraft('');
    setFormError('');
  };

  const handleRemoveClub = (clubToRemove: string) => {
    setClubs((prev) => prev.filter((c) => c !== clubToRemove));
  };

  const handlePhotosChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;

    const remainingSlots = CENTER_CONSTRAINTS.photos.maxItems - photos.length;
    if (remainingSlots <= 0) {
      setFormError(
        `Eng ko'pi bilan ${CENTER_CONSTRAINTS.photos.maxItems} ta rasm yuklash mumkin.`
      );
      e.target.value = '';
      return;
    }

    setFormError('');
    setIsProcessingPhoto(true);
    try {
      const selectedFiles = files.slice(0, remainingSlots);
      const compressedList: string[] = [];
      for (const file of selectedFiles) {
        const compressed = await compressUploadedPhoto(file);
        compressedList.push(compressed);
      }
      setPhotos((prev) => [...prev, ...compressedList]);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Rasmni yuklashda xatolik yuz berdi."
      );
    } finally {
      setIsProcessingPhoto(false);
      e.target.value = '';
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const resetCenterForm = () => {
    setEditingCenter(null);
    setName('');
    setCategories(['it']);
    setClubs([]);
    setClubDraft('');
    setSchedule('');
    setFormat('Oflayn');
    setDistrict('');
    setAddress('');
    setPhone('');
    setDescription('');
    setPhotos([]);
    setFormError('');
  };

  const startEditingCenter = (center: CenterSubmission) => {
    setEditingCenter(center);
    setOwnerName(ownerProfile?.fullName || center.ownerName);
    setOwnerPhone(ownerProfile?.phone || center.phone);
    setName(center.name);
    setCategories(
      center.categories.length > 0 ? center.categories : [center.category]
    );
    setClubs(center.clubs);
    setClubDraft('');
    setSchedule(center.schedule);
    setFormat(center.format || 'Oflayn');
    setRegionId(center.regionId);
    setDistrict(center.district);
    setAddress(center.address);
    setPhone(center.phone);
    setDescription(center.description);
    setPhotos(
      center.photos.length > 0
        ? center.photos
        : center.photoDataUrl
          ? [center.photoDataUrl]
          : []
    );
    setFormError('');
    setSubmittedSuccessMsg('');
    setActiveTab('submit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmittedSuccessMsg('');

    // Include draft club automatically if user typed one without clicking Qo'shish
    const effectiveClubs =
      clubDraft.trim().length >= CENTER_CONSTRAINTS.clubs.itemMinLength &&
      !clubs.includes(clubDraft.trim()) &&
      clubs.length < CENTER_CONSTRAINTS.clubs.maxItems
        ? [...clubs, clubDraft.trim()]
        : clubs;

    const payload = {
      ownerName,
      ownerPhone,
      name,
      categories,
      clubs: effectiveClubs,
      clubItems: editingCenter?.clubItems ?? [],
      schedule,
      format,
      regionId,
      district,
      address,
      phone,
      description,
      logoDataUrl: editingCenter?.logoDataUrl ?? '',
      photos,
    };

    const validationMsg = validateCenterInput(payload);
    if (validationMsg) {
      setFormError(validationMsg);
      return;
    }

    if (!user) {
      setFormError(
        "Ro'yxatdan o'tish va markaz ma'lumotlarini saqlash uchun avval Google orqali tizimga kiring."
      );
      return;
    }

    if (!user.emailVerified) {
      setFormError(
        "Ma'lumotlarni saqlash uchun elektron pochtasi tasdiqlangan Google hisobi bilan kiring."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingCenter) {
        await updateOwnerCenter(
          editingCenter.id,
          editingCenter.status,
          payload,
          user
        );
        const staysApproved = editingCenter.status === 'approved';
        setSubmittedIsPending(!staysApproved);
        setSubmittedSuccessMsg(
          staysApproved
            ? `«${name.trim()}» markazi ma'lumotlari muvaffaqiyatli yangilandi.`
            : `«${name.trim()}» markazi ma'lumotlari yangilandi va «Kutilmoqda» holatida saqlandi.`
        );
        resetCenterForm();
        setActiveTab('cabinet');
      } else {
        await submitCenter(payload, user);
        setSubmittedIsPending(true);
        setSubmittedSuccessMsg(
          `«${name.trim()}» markazi ro'yxatdan o'tkazildi. Ariza «Kutilmoqda» holatida saqlandi va administrator tasdiqlamaguncha ommaviy sahifada ko'rinmaydi.`
        );
        resetCenterForm();
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Ma'lumotlarni saqlashda xatolik yuz berdi. Qayta urinib ko'ring."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminDecision = async (
    center: CenterSubmission,
    nextStatus: ApprovalStatus
  ) => {
    if (!isAdmin) return;
    setUpdatingId(center.id);
    setActionError('');
    setActionMessage('');
    try {
      const note = adminNotes[center.id] ?? center.adminNote ?? '';
      await updateCenterApprovalStatus(center.id, nextStatus, note);
      setActionMessage(
        nextStatus === 'approved'
          ? `«${center.name}» tasdiqlandi va ommaviy katalogga chiqarildi.`
          : nextStatus === 'rejected'
            ? `«${center.name}» rad etildi.`
            : `«${center.name}» «Kutilmoqda» holatiga qaytarildi.`
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Tasdiqlash holatini yangilashda xatolik yuz berdi."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteSubmission = async (id: string, centerName: string) => {
    setUpdatingId(id);
    setActionError('');
    setActionMessage('');
    try {
      await deleteCenterSubmission(id);
      setConfirmDeleteId(null);
      setActionMessage(`«${centerName}» markazi arizasi bazadan o'chirildi.`);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Markazni o'chirishda xatolik yuz berdi."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleInquiryStatusChange = async (
    inquiry: CenterInquiry,
    nextStatus: InquiryStatus
  ) => {
    if (inquiry.status === nextStatus) return;
    setUpdatingInquiryId(inquiry.id);
    setActionError('');
    setActionMessage('');
    try {
      await updateInquiryStatus(inquiry.id, nextStatus);
      setActionMessage(
        `«${inquiry.applicantName}» so‘rovi holati «${INQUIRY_STATUS_LABELS[nextStatus]}» ga o‘zgartirildi.`
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'So‘rov holatini yangilashda xatolik yuz berdi.'
      );
    } finally {
      setUpdatingInquiryId(null);
    }
  };

  const newInquiriesCount = ownerInquiries.filter(
    (inq) => inq.status === 'new'
  ).length;

  const filteredOwnerInquiries = ownerInquiries.filter((inq) =>
    inquiryFilter === 'all' ? true : inq.status === inquiryFilter
  );

  const filteredAdminList = adminSubmissions.filter((item) =>
    adminFilter === 'all' ? true : item.status === adminFilter
  );

  return (
    <div className="bg-[#FAF8F8] min-h-[75vh]">
      {/* Page Header */}
      <section className="bg-white border-b border-[#E7DCDD] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#A91D3A] mb-2">
                Markazlar kabineti va ro'yxatdan o'tish
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1E1315] tracking-tight">
                {activeTab === 'cabinet'
                  ? 'Shaxsiy kabinet'
                  : activeTab === 'admin'
                    ? 'Administrator tasdiqlovi'
                    : editingCenter
                      ? 'Markazni tahrirlash'
                      : "Markazni ro'yxatdan o'tkazish"}
              </h1>
              <p className="mt-3 text-base text-[#5F4A4D] leading-relaxed">
                O'quv markazingiz ma'lumotlarini, yo'nalishlar, to'garaklar, dars jadvali va rasmlarni kiriting. Har bir markaz egasi faqat o'z ma'lumotlarini tahrirlay oladi; yangi markazlar administrator tasdiqlamaguncha ommaviy sahifada ko'rinmaydi.
              </p>
            </div>

            {/* Auth Status Controls */}
            <div className="shrink-0">
              {!authReady ? (
                <div className="text-sm text-[#5F4A4D]">Yuklanmoqda...</div>
              ) : user ? (
                <div className="bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl px-4 py-3 flex items-center gap-4">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#1E1315] truncate max-w-[220px]">
                      {ownerProfile?.fullName || user.displayName || 'Markaz egasi'}
                    </div>
                    <div className="text-xs text-[#5F4A4D] truncate max-w-[220px]">
                      {user.email}
                      {isAdmin ? ' · Administrator' : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5B0E20] bg-white border border-[#E7DCDD] hover:border-[#A91D3A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Chiqish</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleSignIn}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#5B0E20] hover:bg-[#3D0714] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    <span>Google orqali kirish</span>
                  </button>
                  {authError && (
                    <p className="text-xs text-[#A91D3A]" role="alert">
                      {authError}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Cabinet / Submit / Admin Tab Switcher */}
          <div
            className="mt-8 inline-flex flex-wrap p-1 bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg gap-1"
            role="tablist"
            aria-label="Kabinet bo'limlari"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'cabinet'}
              onClick={() => setActiveTab('cabinet')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'cabinet'
                  ? 'bg-[#5B0E20] text-white'
                  : 'text-[#5F4A4D] hover:text-[#1E1315]'
              }`}
            >
              <span>Shaxsiy kabinet</span>
              {newInquiriesCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 text-[11px] font-bold rounded tabular-nums ${
                    activeTab === 'cabinet'
                      ? 'bg-white text-[#5B0E20]'
                      : 'bg-[#A91D3A] text-white'
                  }`}
                >
                  {newInquiriesCount}
                </span>
              )}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'submit'}
              onClick={() => setActiveTab('submit')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'submit'
                  ? 'bg-[#A91D3A] text-white'
                  : 'text-[#5F4A4D] hover:text-[#1E1315]'
              }`}
            >
              {editingCenter ? 'Markazni tahrirlash' : "Markaz qo'shish"}
            </button>
            {isAdmin && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'admin'}
                onClick={() => setActiveTab('admin')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-[#5B0E20] text-white'
                    : 'text-[#5F4A4D] hover:text-[#1E1315]'
                }`}
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Administrator tasdiqlovi</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {activeTab === 'admin' && isAdmin ? (
            /* ADMIN APPROVAL PANEL */
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#1E1315]">
                    Yuborilgan markazlarni tasdiqlash
                  </h2>
                  <p className="text-sm text-[#5F4A4D] mt-1">
                    Faqat «Tasdiqlangan» holatiga o'tkazilgan markazlargina ommaviy katalogda ko'rinadi.
                  </p>
                </div>

                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Holat bo'yicha saralash"
                >
                  {(
                    [
                      { id: 'pending', label: 'Kutilmoqda' },
                      { id: 'approved', label: 'Tasdiqlangan' },
                      { id: 'rejected', label: 'Rad etilgan' },
                      { id: 'all', label: 'Barchasi' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setAdminFilter(item.id)}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        adminFilter === item.id
                          ? 'bg-[#5B0E20] text-white'
                          : 'bg-white text-[#5F4A4D] border border-[#E7DCDD] hover:border-[#A91D3A]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {actionMessage && (
                <div
                  className="p-4 bg-white border border-[#E7DCDD] rounded-xl flex items-center justify-between gap-3 text-sm text-[#1E1315]"
                  role="status"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2
                      className="w-5 h-5 text-[#166534] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{actionMessage}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActionMessage('')}
                    aria-label="Xabarni yopish"
                    className="text-[#5F4A4D] hover:text-[#1E1315] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {actionError && (
                <div
                  className="p-4 bg-white border border-[#A91D3A] rounded-xl text-sm font-medium text-[#A91D3A]"
                  role="alert"
                >
                  {actionError}
                </div>
              )}

              {filteredAdminList.length === 0 ? (
                <div className="bg-white border border-[#E7DCDD] rounded-2xl p-10 text-center">
                  <p className="font-display text-lg font-bold text-[#1E1315]">
                    Ushbu holatdagi markazlar mavjud emas
                  </p>
                  <p className="text-sm text-[#5F4A4D] mt-1">
                    Yangi arizalar kelib tushganda ular shu yerda ko'rinadi.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {filteredAdminList.map((item) => {
                    const noteValue =
                      adminNotes[item.id] !== undefined
                        ? adminNotes[item.id]
                        : item.adminNote;
                    const isBusy = updatingId === item.id;
                    const itemCategories = item.categories
                      .map((c) => getCategoryName(c))
                      .join(' · ');

                    return (
                      <article
                        key={item.id}
                        className="bg-white border border-[#E7DCDD] rounded-2xl overflow-hidden grid lg:grid-cols-12"
                      >
                        <div className="lg:col-span-4 bg-[#F4EFEF] flex flex-col">
                          <div className="aspect-[16/10] lg:flex-1">
                            <ResilientImage
                              src={item.photoDataUrl}
                              alt={item.name}
                              fallbackLabel={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          {item.photos.length > 1 && (
                            <div className="grid grid-cols-4 gap-1 p-1.5 bg-white border-t border-[#E7DCDD]">
                              {item.photos.map((photo, idx) => (
                                <img
                                  key={`${item.id}-ph-${idx}`}
                                  src={photo}
                                  alt={`${item.name} ${idx + 1}`}
                                  className="aspect-[4/3] w-full object-cover rounded"
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="lg:col-span-8 p-6 sm:p-7 flex flex-col justify-between gap-5">
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="text-xs font-medium text-[#A91D3A]">
                                {itemCategories} · {getRegionName(item.regionId)} · {item.district}
                              </div>
                              <StatusLabel status={item.status} />
                            </div>

                            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1E1315]">
                              {item.name}
                            </h3>

                            <p className="text-sm text-[#5F4A4D] leading-relaxed">
                              {item.description}
                            </p>

                            {item.clubs.length > 0 && (
                              <div className="text-xs text-[#1E1315]">
                                <span className="font-semibold">To'garaklar: </span>
                                <span className="text-[#5F4A4D]">
                                  {item.clubs.join(', ')}
                                </span>
                              </div>
                            )}

                            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-[#E7DCDD] text-xs text-[#5F4A4D]">
                              <div>
                                <span className="font-semibold text-[#1E1315] block">
                                  Manzil
                                </span>
                                <span>{item.address}</span>
                              </div>
                              <div>
                                <span className="font-semibold text-[#1E1315] block">
                                  Dars jadvali
                                </span>
                                <span>{item.schedule || 'Belgilanmagan'}</span>
                              </div>
                              <div>
                                <span className="font-semibold text-[#1E1315] block">
                                  Telefon
                                </span>
                                <span className="tabular-nums">{item.phone}</span>
                              </div>
                              <div>
                                <span className="font-semibold text-[#1E1315] block">
                                  Markaz egasi
                                </span>
                                <span>{item.ownerName}</span>
                              </div>
                            </div>
                          </div>

                          <div className="pt-4 border-t border-[#E7DCDD] space-y-3">
                            <div>
                              <label
                                htmlFor={`admin-note-${item.id}`}
                                className="block text-xs font-medium text-[#5F4A4D] mb-1"
                              >
                                Administrator izohi (ixtiyoriy)
                              </label>
                              <input
                                id={`admin-note-${item.id}`}
                                type="text"
                                value={noteValue}
                                maxLength={CENTER_CONSTRAINTS.adminNote.maxLength}
                                onChange={(e) =>
                                  setAdminNotes((prev) => ({
                                    ...prev,
                                    [item.id]: e.target.value,
                                  }))
                                }
                                placeholder="Masalan: Ma'lumotlar tekshirildi va tasdiqlandi"
                                className="w-full px-3.5 py-2 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                              />
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                              {item.status !== 'approved' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleAdminDecision(item, 'approved')
                                  }
                                  className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#166534] hover:bg-[#14532D] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                                >
                                  Tasdiqlash
                                </button>
                              )}
                              {item.status !== 'rejected' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleAdminDecision(item, 'rejected')
                                  }
                                  className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                                >
                                  Rad etish
                                </button>
                              )}
                              {item.status !== 'pending' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleAdminDecision(item, 'pending')
                                  }
                                  className="px-4 py-2 text-xs sm:text-sm font-medium text-[#5B0E20] bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#A91D3A] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                                >
                                  Kutilmoqda holatiga qaytarish
                                </button>
                              )}
                              {confirmDeleteId === item.id ? (
                                <div className="ml-auto flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      handleDeleteSubmission(item.id, item.name)
                                    }
                                    className="px-3 py-2 text-xs font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                                  >
                                    Ha, o'chirish
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-3 py-2 text-xs font-medium text-[#5F4A4D] bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                                  >
                                    Bekor qilish
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => setConfirmDeleteId(item.id)}
                                  className="ml-auto inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#5F4A4D] hover:text-[#A91D3A] transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>O'chirish</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          ) : activeTab === 'cabinet' ? (
            /* PERSONAL CABINET VIEW */
            <div className="space-y-8">
              {submittedSuccessMsg && (
                <div
                  className="p-5 bg-white border border-[#E7DCDD] rounded-xl flex items-start gap-3"
                  role="status"
                >
                  {submittedIsPending ? (
                    <Clock
                      className="w-5 h-5 text-[#9A3412] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <CheckCircle2
                      className="w-5 h-5 text-[#166534] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <div className="text-sm text-[#1E1315]">{submittedSuccessMsg}</div>
                </div>
              )}

              {actionMessage && (
                <div
                  className="p-4 bg-white border border-[#E7DCDD] rounded-xl flex items-center justify-between gap-3 text-sm text-[#1E1315]"
                  role="status"
                >
                  <span>{actionMessage}</span>
                  <button
                    type="button"
                    onClick={() => setActionMessage('')}
                    aria-label="Xabarni yopish"
                    className="text-[#5F4A4D] hover:text-[#1E1315] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {actionError && (
                <div
                  className="p-4 bg-white border border-[#A91D3A] rounded-xl text-sm font-medium text-[#A91D3A]"
                  role="alert"
                >
                  {actionError}
                </div>
              )}

              {!user ? (
                <div className="bg-white border border-[#E7DCDD] rounded-2xl p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-4">
                  <AnorLogo size="lg" className="mx-auto" />
                  <h2 className="font-display text-2xl font-bold text-[#1E1315]">
                    Markaz egasi shaxsiy kabinetiga kiring
                  </h2>
                  <p className="text-sm text-[#5F4A4D] leading-relaxed">
                    Shaxsiy kabinet orqali profilingizni boshqarishingiz, yangi o'quv markazi qo'shishingiz, to'garaklar va dars jadvalini tahrirlashingiz hamda tasdiqlash holatini kuzatishingiz mumkin.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleSignIn}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" aria-hidden="true" />
                      <span>Google orqali kirish</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid lg:grid-cols-12 gap-8 items-start">
                  {/* Left: Owner Profile Card */}
                  <div className="lg:col-span-4 bg-white border border-[#E7DCDD] rounded-2xl p-6 sm:p-7 space-y-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[#A91D3A]">
                          Shaxsiy profil
                        </p>
                        <h2 className="font-display text-xl font-bold text-[#1E1315] mt-1">
                          Markaz egasi ma'lumotlari
                        </h2>
                      </div>
                      {!editingProfile && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProfile(true);
                            setProfileSavedMsg('');
                            setProfileError('');
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B0E20] hover:text-[#A91D3A] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Tahrirlash</span>
                        </button>
                      )}
                    </div>

                    {profileSavedMsg && (
                      <p className="text-xs font-medium text-[#166534]">
                        {profileSavedMsg}
                      </p>
                    )}

                    {editingProfile || !ownerProfile ? (
                      <form onSubmit={handleSaveProfile} className="space-y-4">
                        <div>
                          <label
                            htmlFor="cab-owner-name"
                            className="block text-xs font-semibold text-[#1E1315] mb-1"
                          >
                            Ism-familiya
                          </label>
                          <input
                            id="cab-owner-name"
                            type="text"
                            maxLength={OWNER_CONSTRAINTS.fullName.maxLength}
                            value={profileNameInput}
                            onChange={(e) => setProfileNameInput(e.target.value)}
                            placeholder="Masalan, Jasur Abdullayev"
                            className="w-full px-3.5 py-2 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="cab-owner-phone"
                            className="block text-xs font-semibold text-[#1E1315] mb-1"
                          >
                            Telefon raqami
                          </label>
                          <input
                            id="cab-owner-phone"
                            type="tel"
                            maxLength={OWNER_CONSTRAINTS.phone.maxLength}
                            value={profilePhoneInput}
                            onChange={(e) => setProfilePhoneInput(e.target.value)}
                            placeholder="+998 90 123 45 67"
                            className="w-full px-3.5 py-2 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A] tabular-nums"
                          />
                        </div>
                        {profileError && (
                          <p className="text-xs font-semibold text-[#A91D3A]" role="alert">
                            {profileError}
                          </p>
                        )}
                        <div className="flex items-center gap-2">
                          <button
                            type="submit"
                            disabled={savingProfile}
                            className="px-4 py-2 text-xs font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                          >
                            {savingProfile ? 'Saqlanmoqda...' : 'Saqlash'}
                          </button>
                          {ownerProfile && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProfile(false);
                                setProfileNameInput(ownerProfile.fullName);
                                setProfilePhoneInput(ownerProfile.phone);
                              }}
                              className="px-3 py-2 text-xs font-medium text-[#5F4A4D] hover:text-[#1E1315] cursor-pointer"
                            >
                              Bekor qilish
                            </button>
                          )}
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-3 pt-3 border-t border-[#E7DCDD] text-sm">
                        <div>
                          <span className="text-xs text-[#5F4A4D] block">
                            Ism-familiya
                          </span>
                          <span className="font-semibold text-[#1E1315]">
                            {ownerProfile.fullName}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs text-[#5F4A4D] block">
                            Telefon raqami
                          </span>
                          <span className="font-semibold text-[#1E1315] tabular-nums">
                            {ownerProfile.phone}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs text-[#5F4A4D] block">
                            Hisob pochtasi
                          </span>
                          <span className="text-[#1E1315]">{user.email}</span>
                        </div>
                        <div className="pt-3 border-t border-[#E7DCDD] flex items-center justify-between gap-2">
                          <div>
                            <span className="text-xs text-[#5F4A4D] block">
                              Kelgan so‘rovlar
                            </span>
                            <span className="font-semibold text-[#1E1315] tabular-nums">
                              {ownerInquiries.length} ta
                              {newInquiriesCount > 0 && (
                                <span className="text-[#A91D3A] font-semibold">
                                  {' '}({newInquiriesCount} ta yangi)
                                </span>
                              )}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setCabinetSection('inquiries')}
                            className="px-3 py-1.5 text-xs font-semibold text-[#5B0E20] bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#A91D3A] rounded-lg transition-colors cursor-pointer"
                          >
                            Ko‘rish
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right: Owner's Centers & Incoming Inquiries */}
                  <div className="lg:col-span-8 space-y-5">
                    {/* Sub-section switcher inside Shaxsiy kabinet */}
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E7DCDD] rounded-xl p-2">
                      <div
                        className="flex flex-wrap items-center gap-1.5"
                        role="tablist"
                        aria-label="Shaxsiy kabinet bo‘limlari"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={cabinetSection === 'centers'}
                          onClick={() => setCabinetSection('centers')}
                          className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                            cabinetSection === 'centers'
                              ? 'bg-[#5B0E20] text-white'
                              : 'text-[#5F4A4D] hover:text-[#1E1315] hover:bg-[#FAF8F8]'
                          }`}
                        >
                          <Building2 className="w-4 h-4" aria-hidden="true" />
                          <span>Mening markazlarim</span>
                          <span className="tabular-nums opacity-85">
                            ({mySubmissions.length})
                          </span>
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={cabinetSection === 'inquiries'}
                          onClick={() => setCabinetSection('inquiries')}
                          className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                            cabinetSection === 'inquiries'
                              ? 'bg-[#5B0E20] text-white'
                              : 'text-[#5F4A4D] hover:text-[#1E1315] hover:bg-[#FAF8F8]'
                          }`}
                        >
                          <Inbox className="w-4 h-4" aria-hidden="true" />
                          <span>Kelgan so‘rovlar</span>
                          <span className="tabular-nums opacity-85">
                            ({ownerInquiries.length})
                          </span>
                          {newInquiriesCount > 0 && (
                            <span
                              className={`px-1.5 py-0.5 text-[11px] font-bold rounded tabular-nums ${
                                cabinetSection === 'inquiries'
                                  ? 'bg-white text-[#5B0E20]'
                                  : 'bg-[#A91D3A] text-white'
                              }`}
                            >
                              {newInquiriesCount} yangi
                            </span>
                          )}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          resetCenterForm();
                          setActiveTab('submit');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        <span>Yangi markaz qo'shish</span>
                      </button>
                    </div>

                    {cabinetSection === 'inquiries' ? (
                      <div className="space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <h2 className="font-display text-2xl font-bold text-[#1E1315]">
                              Kelgan so‘rovlar
                            </h2>
                            <p className="text-sm text-[#5F4A4D] mt-0.5">
                              Sinov darsi va maslahat uchun faqat sizning markazlaringizga yuborilgan murojaatlar.
                            </p>
                          </div>

                          <div
                            className="flex flex-wrap gap-1.5"
                            role="group"
                            aria-label="So‘rov holati bo‘yicha filtrlash"
                          >
                            {(
                              [
                                { id: 'all', label: 'Barchasi', count: ownerInquiries.length },
                                {
                                  id: 'new',
                                  label: INQUIRY_STATUS_LABELS.new,
                                  count: ownerInquiries.filter((i) => i.status === 'new').length,
                                },
                                {
                                  id: 'in_review',
                                  label: INQUIRY_STATUS_LABELS.in_review,
                                  count: ownerInquiries.filter((i) => i.status === 'in_review').length,
                                },
                                {
                                  id: 'answered',
                                  label: INQUIRY_STATUS_LABELS.answered,
                                  count: ownerInquiries.filter((i) => i.status === 'answered').length,
                                },
                              ] as const
                            ).map((tab) => (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setInquiryFilter(tab.id)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                                  inquiryFilter === tab.id
                                    ? 'bg-[#5B0E20] text-white'
                                    : 'bg-white text-[#5F4A4D] border border-[#E7DCDD] hover:border-[#A91D3A]'
                                }`}
                              >
                                {tab.label}{' '}
                                <span className="tabular-nums opacity-85">
                                  ({tab.count})
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>

                        {filteredOwnerInquiries.length === 0 ? (
                          <div className="bg-white border border-[#E7DCDD] rounded-2xl p-10 text-center space-y-2.5">
                            <Inbox
                              className="w-8 h-8 text-[#A91D3A] mx-auto"
                              aria-hidden="true"
                            />
                            <h3 className="font-display text-lg font-bold text-[#1E1315]">
                              {ownerInquiries.length === 0
                                ? 'Hozircha kelgan so‘rovlar mavjud emas'
                                : 'Ushbu holatdagi so‘rovlar topilmadi'}
                            </h3>
                            <p className="text-sm text-[#5F4A4D] max-w-md mx-auto">
                              {ownerInquiries.length === 0
                                ? 'Tasdiqlangan markazingiz sahifasidan foydalanuvchilar sinov darsi yoki maslahat uchun so‘rov yuborganida, barcha murojaatlar shu yerda ko‘rinadi.'
                                : 'Boshqa holat filtrini tanlab barcha kelgan so‘rovlarni ko‘rishingiz mumkin.'}
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {filteredOwnerInquiries.map((inq) => {
                              const isBusy = updatingInquiryId === inq.id;
                              return (
                                <article
                                  key={inq.id}
                                  className="bg-white border border-[#E7DCDD] rounded-2xl p-5 sm:p-6 space-y-4"
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                      <div className="text-xs font-semibold text-[#A91D3A]">
                                        {inq.centerName}
                                      </div>
                                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#1E1315] mt-0.5">
                                        {inq.applicantName}
                                      </h3>
                                    </div>
                                    <InquiryStatusBadge status={inq.status} />
                                  </div>

                                  <div className="grid sm:grid-cols-3 gap-3 pt-1 text-sm">
                                    <div className="bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl px-3.5 py-2.5">
                                      <span className="text-xs text-[#5F4A4D] block">
                                        Telefon raqami
                                      </span>
                                      <a
                                        href={`tel:${inq.applicantPhone.replace(/\s+/g, '')}`}
                                        className="inline-flex items-center gap-1.5 font-semibold text-[#1E1315] hover:text-[#A91D3A] tabular-nums mt-0.5"
                                      >
                                        <Phone
                                          className="w-3.5 h-3.5 text-[#A91D3A] shrink-0"
                                          aria-hidden="true"
                                        />
                                        <span>{inq.applicantPhone}</span>
                                      </a>
                                    </div>

                                    <div className="bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl px-3.5 py-2.5">
                                      <span className="text-xs text-[#5F4A4D] block">
                                        Yo‘nalish
                                      </span>
                                      <span className="font-semibold text-[#1E1315] block mt-0.5">
                                        {inq.program}
                                      </span>
                                    </div>

                                    <div className="bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl px-3.5 py-2.5">
                                      <span className="text-xs text-[#5F4A4D] block">
                                        Yuborilgan sana
                                      </span>
                                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#1E1315] tabular-nums mt-0.5">
                                        <Calendar
                                          className="w-3.5 h-3.5 text-[#5F4A4D] shrink-0"
                                          aria-hidden="true"
                                        />
                                        <span>{formatInquiryDate(inq.createdAt)}</span>
                                      </span>
                                    </div>
                                  </div>

                                  <div className="pt-3 border-t border-[#E7DCDD] flex flex-wrap items-center justify-between gap-3">
                                    <span className="text-xs font-medium text-[#5F4A4D]">
                                      So‘rov holatini o‘zgartirish:
                                    </span>
                                    <div className="flex flex-wrap items-center gap-2">
                                      {(
                                        ['new', 'in_review', 'answered'] as const
                                      ).map((st) => {
                                        const isCurrent = inq.status === st;
                                        return (
                                          <button
                                            key={st}
                                            type="button"
                                            disabled={isBusy || isCurrent}
                                            onClick={() =>
                                              handleInquiryStatusChange(inq, st)
                                            }
                                            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                                              isCurrent
                                                ? 'bg-[#5B0E20] text-white cursor-default'
                                                : 'bg-[#FAF8F8] text-[#1E1315] border border-[#E7DCDD] hover:border-[#A91D3A] disabled:opacity-50 cursor-pointer'
                                            }`}
                                          >
                                            {INQUIRY_STATUS_LABELS[st]}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </article>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-5">
                        <div>
                          <h2 className="font-display text-2xl font-bold text-[#1E1315]">
                            Mening markazlarim
                          </h2>
                          <p className="text-sm text-[#5F4A4D] mt-0.5">
                            Har bir markaz egasi faqat o'z markazining ma'lumotlarini tahrirlay oladi.
                          </p>
                        </div>

                        {mySubmissions.length === 0 ? (
                      <div className="bg-white border border-[#E7DCDD] rounded-2xl p-10 text-center space-y-3">
                        <h3 className="font-display text-lg font-bold text-[#1E1315]">
                          Hozircha ro'yxatdan o'tkazilgan markazingiz yo'q
                        </h3>
                        <p className="text-sm text-[#5F4A4D] max-w-md mx-auto">
                          O'quv markazingiz, yo'nalishlar, to'garaklar va dars jadvalini qo'shish uchun «Yangi markaz qo'shish» tugmasini bosing.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {mySubmissions.map((sub) => {
                          const catNames = sub.categories
                            .map((c) => getCategoryName(c))
                            .join(' · ');

                          return (
                            <article
                              key={sub.id}
                              className="bg-white border border-[#E7DCDD] rounded-2xl overflow-hidden grid sm:grid-cols-12"
                            >
                              <div className="sm:col-span-4 aspect-[16/10] sm:aspect-auto bg-[#F4EFEF]">
                                <ResilientImage
                                  src={sub.photoDataUrl}
                                  alt={sub.name}
                                  fallbackLabel={sub.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>

                              <div className="sm:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
                                <div className="space-y-2">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-medium text-[#A91D3A]">
                                      {catNames}
                                    </span>
                                    <StatusLabel status={sub.status} />
                                  </div>

                                  <h3 className="font-display text-xl font-bold text-[#1E1315]">
                                    {sub.name}
                                  </h3>

                                  <p className="text-xs text-[#5F4A4D]">
                                    {getRegionName(sub.regionId)} · {sub.district} · {sub.address}
                                  </p>

                                  {sub.clubs.length > 0 && (
                                    <p className="text-xs text-[#1E1315]">
                                      <span className="font-semibold">To'garaklar: </span>
                                      <span className="text-[#5F4A4D]">
                                        {sub.clubs.join(', ')}
                                      </span>
                                    </p>
                                  )}

                                  {sub.schedule && (
                                    <p className="text-xs text-[#5F4A4D]">
                                      <span className="font-semibold text-[#1E1315]">
                                        Dars jadvali:{' '}
                                      </span>
                                      {sub.schedule}
                                    </p>
                                  )}

                                  {sub.adminNote && (
                                    <p className="text-xs text-[#5F4A4D] bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg px-3 py-2">
                                      Administrator izohi: {sub.adminNote}
                                    </p>
                                  )}
                                </div>

                                <div className="pt-3 border-t border-[#E7DCDD] flex flex-wrap items-center justify-between gap-3">
                                  <button
                                    type="button"
                                    onClick={() => startEditingCenter(sub)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#5B0E20] bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#A91D3A] rounded-lg transition-colors cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Tahrirlash</span>
                                  </button>

                                  {sub.status === 'pending' && (
                                    confirmDeleteId === sub.id ? (
                                      <div className="flex items-center gap-2">
                                        <button
                                          type="button"
                                          disabled={updatingId === sub.id}
                                          onClick={() =>
                                            handleDeleteSubmission(
                                              sub.id,
                                              sub.name
                                            )
                                          }
                                          className="px-3 py-1.5 text-xs font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors cursor-pointer"
                                        >
                                          Ha, o'chirish
                                        </button>
                                        <button
                                          type="button"
                                          disabled={updatingId === sub.id}
                                          onClick={() =>
                                            setConfirmDeleteId(null)
                                          }
                                          className="px-3 py-1.5 text-xs font-medium text-[#5F4A4D] bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg transition-colors cursor-pointer"
                                        >
                                          Bekor qilish
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        disabled={updatingId === sub.id}
                                        onClick={() =>
                                          setConfirmDeleteId(sub.id)
                                        }
                                        className="inline-flex items-center gap-1 text-xs font-medium text-[#5F4A4D] hover:text-[#A91D3A] cursor-pointer"
                                      >
                                        <Trash2
                                          className="w-3.5 h-3.5"
                                          aria-hidden="true"
                                        />
                                        <span>Arizani o'chirish</span>
                                      </button>
                                    )
                                  )}
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* REGISTRATION & CENTER SUBMISSION / EDITING FORM */
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-8 bg-white border border-[#E7DCDD] rounded-2xl p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-6 pb-5 border-b border-[#E7DCDD]">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#1E1315]">
                      {editingCenter
                        ? `«${editingCenter.name}» ma'lumotlarini tahrirlash`
                        : "Markaz egasi va o'quv markazini ro'yxatdan o'tkazish"}
                    </h2>
                    <p className="text-sm text-[#5F4A4D] mt-1">
                      Barcha ma'lumotlar bazada saqlanadi. Har bir markaz egasi faqat o'z ma'lumotlarini tahrirlay oladi.
                    </p>
                  </div>
                  {editingCenter && (
                    <button
                      type="button"
                      onClick={() => {
                        resetCenterForm();
                        setActiveTab('cabinet');
                      }}
                      className="text-xs font-semibold text-[#5F4A4D] hover:text-[#A91D3A] cursor-pointer"
                    >
                      Tahrirlashni bekor qilish
                    </button>
                  )}
                </div>

                {!user && authReady && (
                  <div className="mb-6 p-4 sm:p-5 bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 text-sm text-[#1E1315]">
                      <AnorLogo size="sm" />
                      <div>
                        <div className="font-semibold">
                          Ro'yxatdan o'tish uchun Google hisobingiz bilan kiring
                        </div>
                        <p className="text-xs text-[#5F4A4D] mt-0.5">
                          Bu sizga shaxsiy kabinetga kirish, markazingizni tahrirlash va tasdiqlash holatini kuzatish imkonini beradi.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignIn}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#5B0E20] hover:bg-[#3D0714] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" aria-hidden="true" />
                      <span>Kirish</span>
                    </button>
                  </div>
                )}

                {submittedSuccessMsg && (
                  <div
                    className="mb-6 p-5 bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl flex items-start gap-3"
                    role="status"
                  >
                    {submittedIsPending ? (
                      <Clock
                        className="w-5 h-5 text-[#9A3412] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <CheckCircle2
                        className="w-5 h-5 text-[#166534] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <div className="space-y-2">
                      <div className="font-semibold text-sm text-[#1E1315]">
                        {submittedIsPending
                          ? 'Ariza qabul qilindi · Holati: Kutilmoqda'
                          : 'Markaz ma’lumotlari yangilandi'}
                      </div>
                      <p className="text-sm text-[#5F4A4D]">
                        {submittedSuccessMsg}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('cabinet')}
                        className="text-xs font-semibold text-[#A91D3A] hover:text-[#5B0E20] cursor-pointer"
                      >
                        Shaxsiy kabinetda ko'rish →
                      </button>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  {/* Section 1: Markaz egasi ma'lumotlari */}
                  <div className="space-y-4">
                    <h3 className="font-display text-base font-bold text-[#5B0E20]">
                      01. Markaz egasi ma'lumotlari
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="add-owner-name"
                          className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                        >
                          Markaz egasi ism-familiyasi
                        </label>
                        <input
                          id="add-owner-name"
                          type="text"
                          required
                          maxLength={OWNER_CONSTRAINTS.fullName.maxLength}
                          value={ownerName}
                          onChange={(e) => setOwnerName(e.target.value)}
                          placeholder="Masalan, Jasur Abdullayev"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="add-owner-phone"
                          className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                        >
                          Markaz egasi telefon raqami
                        </label>
                        <input
                          id="add-owner-phone"
                          type="tel"
                          required
                          maxLength={OWNER_CONSTRAINTS.phone.maxLength}
                          value={ownerPhone}
                          onChange={(e) => setOwnerPhone(e.target.value)}
                          placeholder="+998 90 123 45 67"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A] tabular-nums"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Markaz haqida asosiy ma'lumotlar */}
                  <div className="pt-5 border-t border-[#E7DCDD] space-y-4">
                    <h3 className="font-display text-base font-bold text-[#5B0E20]">
                      02. Markaz va joylashuv ma'lumotlari
                    </h3>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="add-center-name"
                          className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                        >
                          Markaz nomi
                        </label>
                        <input
                          id="add-center-name"
                          type="text"
                          required
                          maxLength={CENTER_CONSTRAINTS.name.maxLength}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Masalan, Ziyo IT Akademiyasi"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="add-center-phone"
                          className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                        >
                          Markaz telefon raqami (qabulxona)
                        </label>
                        <input
                          id="add-center-phone"
                          type="tel"
                          required
                          maxLength={CENTER_CONSTRAINTS.phone.maxLength}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+998 71 200 11 22"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A] tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="add-center-region"
                          className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                        >
                          Viloyat / hudud
                        </label>
                        <select
                          id="add-center-region"
                          value={regionId}
                          onChange={(e) =>
                            setRegionId(e.target.value as RegionId)
                          }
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
                          htmlFor="add-center-district"
                          className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                        >
                          Tuman / shahar
                        </label>
                        <input
                          id="add-center-district"
                          type="text"
                          required
                          maxLength={CENTER_CONSTRAINTS.district.maxLength}
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          placeholder="Masalan, Chilonzor tumani"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="add-center-address"
                        className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                      >
                        To'liq manzil
                      </label>
                      <input
                        id="add-center-address"
                        type="text"
                        required
                        maxLength={CENTER_CONSTRAINTS.address.maxLength}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Ko'cha nomi, uy raqami, mo'ljal"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      />
                    </div>
                  </div>

                  {/* Section 3: Yo'nalishlar, To'garaklar va Dars jadvali */}
                  <div className="pt-5 border-t border-[#E7DCDD] space-y-5">
                    <h3 className="font-display text-base font-bold text-[#5B0E20]">
                      03. Yo'nalishlar, to'garaklar va dars jadvali
                    </h3>

                    <div>
                      <span className="block text-xs font-semibold text-[#1E1315] mb-2">
                        Yo'nalishlar (bir nechta tanlash mumkin)
                      </span>
                      <div
                        className="flex flex-wrap gap-2"
                        role="group"
                        aria-label="Yo'nalishlarni tanlash"
                      >
                        {CATEGORIES.map((cat) => {
                          const selected = categories.includes(cat.id);
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => toggleCategory(cat.id)}
                              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                                selected
                                  ? 'bg-[#5B0E20] text-white'
                                  : 'bg-[#FAF8F8] text-[#5F4A4D] border border-[#E7DCDD] hover:border-[#A91D3A] hover:text-[#1E1315]'
                              }`}
                            >
                              {cat.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* To'garaklar */}
                    <div>
                      <label
                        htmlFor="add-club-input"
                        className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                      >
                        To'garaklar va kurslar ro'yxati
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="add-club-input"
                          type="text"
                          maxLength={CENTER_CONSTRAINTS.clubs.itemMaxLength}
                          value={clubDraft}
                          onChange={(e) => setClubDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddClub();
                            }
                          }}
                          placeholder="Masalan: Frontend dasturlash, Shaxmat, Ingliz tili (IELTS)"
                          className="flex-1 px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                        />
                        <button
                          type="button"
                          onClick={handleAddClub}
                          className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#5B0E20] hover:bg-[#3D0714] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Qo'shish
                        </button>
                      </div>

                      {clubs.length > 0 && (
                        <ul className="mt-3 divide-y divide-[#E7DCDD] border border-[#E7DCDD] rounded-lg bg-[#FAF8F8]">
                          {clubs.map((club) => (
                            <li
                              key={club}
                              className="px-3.5 py-2 flex items-center justify-between gap-3 text-sm text-[#1E1315]"
                            >
                              <span>{club}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveClub(club)}
                                aria-label={`${club} to'garagini o'chirish`}
                                className="text-xs text-[#5F4A4D] hover:text-[#A91D3A] cursor-pointer"
                              >
                                O'chirish
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Dars jadvali va Ta'lim shakli */}
                    <div className="grid sm:grid-cols-12 gap-4">
                      <div className="sm:col-span-8">
                        <label
                          htmlFor="add-center-schedule"
                          className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                        >
                          Dars jadvali va ish vaqti
                        </label>
                        <input
                          id="add-center-schedule"
                          type="text"
                          required
                          maxLength={CENTER_CONSTRAINTS.schedule.maxLength}
                          value={schedule}
                          onChange={(e) => setSchedule(e.target.value)}
                          placeholder="Masalan: Dushanba – Shanba, 09:00 – 19:00"
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                        />
                      </div>

                      <div className="sm:col-span-4">
                        <label
                          htmlFor="add-center-format"
                          className="block text-xs font-semibold text-[#1E1315] mb-1.5"
                        >
                          Ta'lim shakli
                        </label>
                        <select
                          id="add-center-format"
                          value={format}
                          onChange={(e) =>
                            setFormat(e.target.value as LearningFormat)
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg text-[#1E1315] focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                        >
                          {LEARNING_FORMATS.map((fmt) => (
                            <option key={fmt} value={fmt}>
                              {fmt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Tavsif */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="add-center-description"
                          className="block text-xs font-semibold text-[#1E1315]"
                        >
                          Markaz haqida tavsif
                        </label>
                        <span className="text-xs text-[#5F4A4D] tabular-nums">
                          {description.length}/{CENTER_CONSTRAINTS.description.maxLength}
                        </span>
                      </div>
                      <textarea
                        id="add-center-description"
                        rows={4}
                        required
                        maxLength={CENTER_CONSTRAINTS.description.maxLength}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="O'qituvchilar, yosh toifasi, o'quv metodikasi va sharoitlar haqida batafsil ma'lumot..."
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      />
                    </div>
                  </div>

                  {/* Section 4: Rasmlar yuklash */}
                  <div className="pt-5 border-t border-[#E7DCDD] space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base font-bold text-[#5B0E20]">
                        04. Markaz rasmlari (1 tadan 4 tagacha)
                      </h3>
                      <span className="text-xs text-[#5F4A4D] tabular-nums">
                        {photos.length}/{CENTER_CONSTRAINTS.photos.maxItems}
                      </span>
                    </div>

                    {photos.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {photos.map((photo, idx) => (
                          <div
                            key={`upload-${idx}`}
                            className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#E7DCDD] bg-[#FAF8F8]"
                          >
                            <img
                              src={photo}
                              alt={`Markaz rasmi ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemovePhoto(idx)}
                              aria-label={`${idx + 1}-rasmni olib tashlash`}
                              className="absolute top-2 right-2 w-7 h-7 rounded-md bg-white/95 text-[#1E1315] hover:text-[#A91D3A] flex items-center justify-center shadow-sm cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                            {idx === 0 && (
                              <span className="absolute bottom-2 left-2 px-2 py-0.5 text-[11px] font-semibold bg-[#5B0E20] text-white rounded">
                                Asosiy
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {photos.length < CENTER_CONSTRAINTS.photos.maxItems && (
                      <label className="flex flex-col items-center justify-center gap-2 px-6 py-7 border border-dashed border-[#C9B3B6] hover:border-[#A91D3A] rounded-xl bg-[#FAF8F8] hover:bg-white transition-colors cursor-pointer text-center">
                        <ImagePlus
                          className="w-6 h-6 text-[#A91D3A]"
                          aria-hidden="true"
                        />
                        <span className="text-sm font-medium text-[#1E1315]">
                          {isProcessingPhoto
                            ? 'Rasmlar tayyorlanmoqda...'
                            : 'Sinfxona, bino yoki mashg‘ulot rasmlarini yuklang'}
                        </span>
                        <span className="text-xs text-[#5F4A4D]">
                          JPG, PNG yoki WebP · Bir nechta rasm tanlash mumkin
                        </span>
                        <input
                          type="file"
                          multiple
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handlePhotosChange}
                          disabled={isProcessingPhoto}
                          className="sr-only"
                        />
                      </label>
                    )}
                  </div>

                  {formError && (
                    <p className="text-xs font-semibold text-[#A91D3A]" role="alert">
                      {formError}
                    </p>
                  )}

                  <div className="pt-2 space-y-3">
                    <button
                      type="submit"
                      disabled={isSubmitting || isProcessingPhoto}
                      className="w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {isSubmitting
                        ? 'Saqlanmoqda...'
                        : editingCenter
                          ? "O'zgarishlarni saqlash"
                          : "Ro'yxatdan o'tkazish va yuborish"}
                    </button>
                    <p className="text-xs text-[#5F4A4D] leading-relaxed">
                      Yangi markazlar administrator tasdiqlamaguncha ommaviy sahifada ko'rinmaydi.
                    </p>
                  </div>
                </form>
              </div>

              {/* Right Sidebar: How Verification Works */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-[#5B0E20] text-white rounded-2xl p-6 sm:p-7 space-y-4">
                  <h3 className="font-display text-xl font-bold">
                    Tekshiruv va shaxsiy kabinet tartibi
                  </h3>
                  <ol className="space-y-3 text-sm text-white/85 leading-relaxed">
                    <li>
                      <span className="font-semibold text-white">01. Ro'yxatdan o'tish:</span>{' '}
                      Markaz egasi o'z ma'lumotlari va markaz tafsilotlarini kiritadi.
                    </li>
                    <li>
                      <span className="font-semibold text-white">02. Administrator tekshiruvi:</span>{' '}
                      Yangi markaz «Kutilmoqda» holatida saqlanadi va tasdiqlanmaguncha ommaviy ro'yxatga chiqmaydi.
                    </li>
                    <li>
                      <span className="font-semibold text-white">03. Shaxsiy kabinet:</span>{' '}
                      Siz istalgan vaqtda «Shaxsiy kabinet» orqali faqat o'z markazingiz ma'lumotlarini tahrirlashingiz mumkin.
                    </li>
                  </ol>
                </div>

                {user && mySubmissions.length > 0 && (
                  <div className="bg-white border border-[#E7DCDD] rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-[#1E1315]">
                        Yuborilgan markazlaringiz
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('cabinet')}
                        className="text-xs font-semibold text-[#A91D3A] hover:text-[#5B0E20] cursor-pointer"
                      >
                        Kabinetga o'tish
                      </button>
                    </div>
                    <div className="divide-y divide-[#E7DCDD] border-t border-[#E7DCDD]">
                      {mySubmissions.slice(0, 4).map((sub) => (
                        <div key={sub.id} className="py-3 space-y-1">
                          <div className="font-semibold text-sm text-[#1E1315] truncate">
                            {sub.name}
                          </div>
                          <StatusLabel status={sub.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
