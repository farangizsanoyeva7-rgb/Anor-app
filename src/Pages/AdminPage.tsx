import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  Edit3,
  ImagePlus,
  Inbox,
  Info,
  LogIn,
  LogOut,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  ClubDetail,
  LEARNING_CENTERS,
  LearningFormat,
  REGIONS,
  RegionId,
  getCategoryName,
  getRegionName,
  normalizeUzbekText,
} from '../data/anorData';
import { auth, googleProvider } from '../firebase';
import {
  ApprovalStatus,
  CENTER_CONSTRAINTS,
  CLUB_ITEM_CONSTRAINTS,
  CenterSubmission,
  LEARNING_FORMATS,
  OWNER_CONSTRAINTS,
  adminCreateCenter,
  adminUpdateCenter,
  deleteCenterSubmission,
  saveCenterAdminNote,
  updateCenterApprovalStatus,
  validateAdminCenterInput,
} from '../services/centersService';
import {
  compressUploadedLogo,
  compressUploadedPhoto,
} from '../utils/imageCompress';
import { ResilientImage } from '../components/ResilientImage';
import { AnorLogo } from '../components/AnorLogo';
import { PageRoute } from '../components/Header';

interface AdminPageProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  submissions: CenterSubmission[];
  onNavigate: (page: PageRoute) => void;
}

type AdminSectionView =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'all'
  | 'stats'
  | 'form'
  | 'samples';

const EMPTY_CLUB = (): ClubDetail => ({
  name: '',
  category: 'it',
  ageRange: '',
  price: '',
  days: '',
  time: '',
});

function AdminStatusBadge({ status }: { status: ApprovalStatus }) {
  if (status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Tasdiqlangan · Ommaviy</span>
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
      <span>Kutilmoqda · Tasdiqlanmagan</span>
    </span>
  );
}

export function AdminPage({
  user,
  authReady,
  isAdmin,
  submissions,
  onNavigate,
}: AdminPageProps) {
  const [sectionView, setSectionView] = useState<AdminSectionView>('pending');
  const [statusFilter, setStatusFilter] = useState<ApprovalStatus | 'all'>('all');
  const [regionFilter, setRegionFilter] = useState<RegionId | 'all'>('all');
  const [formatFilter, setFormatFilter] = useState<LearningFormat | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Form states for creating or editing a center
  const [editingCenter, setEditingCenter] = useState<CenterSubmission | null>(
    null
  );
  const [name, setName] = useState('');
  const [regionId, setRegionId] = useState<RegionId>('toshkent-sh');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [schedule, setSchedule] = useState('');
  const [format, setFormat] = useState<LearningFormat>('Oflayn');
  const [description, setDescription] = useState('');
  const [logoDataUrl, setLogoDataUrl] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [clubItems, setClubItems] = useState<ClubDetail[]>([EMPTY_CLUB()]);
  const [editStatus, setEditStatus] = useState<ApprovalStatus>('pending');
  const [editAdminNote, setEditAdminNote] = useState('');

  const [isProcessingMedia, setIsProcessingMedia] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [authError, setAuthError] = useState('');

  // Inline list controls
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const s of submissions) {
      if (s.status === 'approved') approved++;
      else if (s.status === 'rejected') rejected++;
      else pending++;
    }
    return {
      total: submissions.length,
      pending,
      approved,
      rejected,
    };
  }, [submissions]);

  const regionStats = useMemo(() => {
    return REGIONS.map((region) => {
      const items = submissions.filter((s) => s.regionId === region.id);
      return {
        region,
        total: items.length,
        pending: items.filter((s) => s.status === 'pending').length,
        approved: items.filter((s) => s.status === 'approved').length,
        rejected: items.filter((s) => s.status === 'rejected').length,
      };
    });
  }, [submissions]);

  const formatStats = useMemo(() => {
    return LEARNING_FORMATS.map((fmt) => ({
      format: fmt,
      count: submissions.filter((s) => s.format === fmt).length,
    }));
  }, [submissions]);

  const activeListStatus: ApprovalStatus | 'all' =
    sectionView === 'pending'
      ? 'pending'
      : sectionView === 'approved'
        ? 'approved'
        : sectionView === 'rejected'
          ? 'rejected'
          : statusFilter;

  const totalInCurrentSection = useMemo(() => {
    if (sectionView === 'pending') return counts.pending;
    if (sectionView === 'approved') return counts.approved;
    if (sectionView === 'rejected') return counts.rejected;
    return counts.total;
  }, [sectionView, counts]);

  const filteredSubmissions = useMemo(() => {
    const q = normalizeUzbekText(searchQuery);
    return submissions.filter((item) => {
      if (activeListStatus !== 'all' && item.status !== activeListStatus) {
        return false;
      }
      if (regionFilter !== 'all' && item.regionId !== regionFilter) {
        return false;
      }
      if (formatFilter !== 'all' && item.format !== formatFilter) {
        return false;
      }
      if (!q) return true;
      return (
        normalizeUzbekText(item.name).includes(q) ||
        normalizeUzbekText(item.ownerName).includes(q) ||
        normalizeUzbekText(getRegionName(item.regionId)).includes(q) ||
        normalizeUzbekText(item.district).includes(q) ||
        normalizeUzbekText(item.address).includes(q) ||
        normalizeUzbekText(item.phone).includes(q) ||
        normalizeUzbekText(item.format).includes(q) ||
        item.clubs.some((c) => normalizeUzbekText(c).includes(q)) ||
        item.clubItems.some((c) => normalizeUzbekText(c.name).includes(q))
      );
    });
  }, [submissions, activeListStatus, regionFilter, formatFilter, searchQuery]);

  const hasListFilters =
    searchQuery.trim() !== '' ||
    regionFilter !== 'all' ||
    formatFilter !== 'all' ||
    (sectionView === 'all' && statusFilter !== 'all');

  const clearListFilters = () => {
    setSearchQuery('');
    setRegionFilter('all');
    setFormatFilter('all');
    if (sectionView === 'all') {
      setStatusFilter('all');
    }
  };

  const resetForm = () => {
    setEditingCenter(null);
    setName('');
    setRegionId('toshkent-sh');
    setDistrict('');
    setAddress('');
    setPhone('');
    setOwnerName(user?.displayName || 'ANOR Administratori');
    setSchedule('');
    setFormat('Oflayn');
    setDescription('');
    setLogoDataUrl('');
    setPhotos([]);
    setClubItems([EMPTY_CLUB()]);
    setEditStatus('pending');
    setEditAdminNote('');
    setFormError('');
  };

  const openCreateForm = () => {
    resetForm();
    setActionMessage('');
    setActionError('');
    setSectionView('form');
  };

  const openEditForm = (center: CenterSubmission) => {
    setEditingCenter(center);
    setName(center.name);
    setRegionId(center.regionId);
    setDistrict(center.district);
    setAddress(center.address);
    setPhone(center.phone);
    setOwnerName(center.ownerName || 'ANOR Administratori');
    setSchedule(center.schedule);
    setFormat(center.format || 'Oflayn');
    setDescription(center.description);
    setLogoDataUrl(center.logoDataUrl || '');
    setPhotos(
      center.photos.length > 0
        ? center.photos
        : center.photoDataUrl
          ? [center.photoDataUrl]
          : []
    );
    if (center.clubItems.length > 0) {
      setClubItems(center.clubItems.map((c) => ({ ...c })));
    } else if (center.clubs.length > 0) {
      setClubItems(
        center.clubs.map((clubName) => ({
          name: clubName,
          category: center.category,
          ageRange: '7–17 yosh',
          price: 'Markaz bilan kelishiladi',
          days: 'Dush–Shan',
          time: center.schedule || '09:00–18:00',
        }))
      );
    } else {
      setClubItems([EMPTY_CLUB()]);
    }
    setEditStatus(center.status);
    setEditAdminNote(center.adminNote);
    setFormError('');
    setActionMessage('');
    setActionError('');
    setSectionView('form');
  };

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

  const handleSwitchAccount = async () => {
    setAuthError('');
    try {
      await signOut(auth);
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError("Boshqa hisob bilan kirish yakunlanmadi.");
    }
  };

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');
    setIsProcessingMedia(true);
    try {
      const compressed = await compressUploadedLogo(file);
      setLogoDataUrl(compressed);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Logotipni yuklashda xatolik yuz berdi."
      );
    } finally {
      setIsProcessingMedia(false);
      e.target.value = '';
    }
  };

  const handlePhotosUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    const remaining = CENTER_CONSTRAINTS.photos.maxItems - photos.length;
    if (remaining <= 0) {
      setFormError(
        `Eng ko'pi bilan ${CENTER_CONSTRAINTS.photos.maxItems} ta rasm yuklash mumkin.`
      );
      e.target.value = '';
      return;
    }

    setFormError('');
    setIsProcessingMedia(true);
    try {
      const uploaded: string[] = [];
      for (const file of files.slice(0, remaining)) {
        const compressed = await compressUploadedPhoto(file);
        uploaded.push(compressed);
      }
      setPhotos((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Rasmni yuklashda xatolik yuz berdi."
      );
    } finally {
      setIsProcessingMedia(false);
      e.target.value = '';
    }
  };

  const handleClubChange = <K extends keyof ClubDetail>(
    index: number,
    field: K,
    value: ClubDetail[K]
  ) => {
    setClubItems((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  };

  const handleAddClubRow = () => {
    if (clubItems.length >= CENTER_CONSTRAINTS.clubs.maxItems) {
      setFormError(
        `Eng ko'pi bilan ${CENTER_CONSTRAINTS.clubs.maxItems} ta to'garak qo'shish mumkin.`
      );
      return;
    }
    setFormError('');
    setClubItems((prev) => [...prev, EMPTY_CLUB()]);
  };

  const handleRemoveClubRow = (index: number) => {
    if (clubItems.length <= 1) return;
    setClubItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveCenter = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setFormError('');
    setActionError('');

    const effectivePhotos =
      photos.length > 0 ? photos : logoDataUrl ? [logoDataUrl] : [];

    const payload = {
      name,
      regionId,
      district,
      address,
      phone,
      description,
      logoDataUrl,
      photos: effectivePhotos,
      schedule,
      format,
      ownerName: ownerName.trim() || user.displayName || 'ANOR Administratori',
      clubItems,
      adminNote: editAdminNote,
    };

    const validationError = validateAdminCenterInput(payload);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setIsSaving(true);
    try {
      if (editingCenter) {
        await adminUpdateCenter(
          editingCenter.id,
          editStatus,
          editAdminNote,
          payload
        );
        setActionMessage(
          `«${name.trim()}» markazi ma'lumotlari Firestore bazasida yangilandi.`
        );
        setSectionView(editStatus);
      } else {
        await adminCreateCenter(payload, user);
        setActionMessage(
          `«${name.trim()}» markazi bazaga «Kutilmoqda» holatida saqlandi. Foydalanuvchilarga ko'rinishi uchun uni «Tasdiqlash» tugmasi bilan tasdiqlang.`
        );
        setSectionView('pending');
      }
      resetForm();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Markazni Firestore bazasiga saqlashda xatolik yuz berdi."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDecision = async (
    center: CenterSubmission,
    nextStatus: ApprovalStatus
  ) => {
    setBusyId(center.id);
    setActionError('');
    setActionMessage('');
    try {
      const note =
        adminNotes[center.id] !== undefined
          ? adminNotes[center.id]
          : center.adminNote;
      await updateCenterApprovalStatus(center.id, nextStatus, note);
      setActionMessage(
        nextStatus === 'approved'
          ? `«${center.name}» tasdiqlandi va endi foydalanuvchilarga ko'rinadi.`
          : nextStatus === 'rejected'
            ? `«${center.name}» rad etildi.`
            : `«${center.name}» «Kutilmoqda» holatiga qaytarildi.`
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Holatni o'zgartirishda xatolik yuz berdi."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveNote = async (center: CenterSubmission) => {
    setBusyId(center.id);
    setActionError('');
    setActionMessage('');
    try {
      const note =
        adminNotes[center.id] !== undefined
          ? adminNotes[center.id]
          : center.adminNote;
      await saveCenterAdminNote(center.id, note);
      setActionMessage(
        `«${center.name}» uchun administrator izohi Firestore bazasiga saqlandi.`
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Izohni saqlashda xatolik yuz berdi."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (center: CenterSubmission) => {
    setBusyId(center.id);
    setActionError('');
    setActionMessage('');
    try {
      await deleteCenterSubmission(center.id);
      setConfirmDeleteId(null);
      setActionMessage(`«${center.name}» markazi bazadan o'chirildi.`);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Markazni o'chirishda xatolik yuz berdi."
      );
    } finally {
      setBusyId(null);
    }
  };

  // Loading state while auth & admin privileges resolve
  if (!authReady) {
    return (
      <div className="min-h-[75vh] bg-[#FAF8F8] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E7DCDD] rounded-2xl p-8 text-center max-w-md w-full">
          <p className="text-sm font-medium text-[#5F4A4D]">
            Administrator ruxsati tekshirilmoqda...
          </p>
        </div>
      </div>
    );
  }

  // Gate 1: Unauthenticated visitor
  if (!user) {
    return (
      <div className="min-h-[75vh] bg-[#FAF8F8] py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="bg-white border border-[#E7DCDD] rounded-2xl p-8 sm:p-10 max-w-lg w-full text-center space-y-5">
          <AnorLogo size="lg" className="mx-auto" />
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1315]">
            ANOR Administrator paneli
          </h1>
          <p className="text-sm text-[#5F4A4D] leading-relaxed">
            Ushbu boshqaruv bo'limiga faqat platforma administratori kira oladi. Davom etish uchun administrator Google hisobingiz bilan tizimga kiring.
          </p>
          {authError && (
            <p className="text-xs font-semibold text-[#A91D3A]" role="alert">
              {authError}
            </p>
          )}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSignIn}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Google orqali kirish</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full sm:w-auto px-5 py-3 text-sm font-medium text-[#5B0E20] bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#A91D3A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Bosh sahifaga qaytish
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Gate 2: Signed in, NOT an administrator
  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] bg-[#FAF8F8] py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="bg-white border border-[#E7DCDD] rounded-2xl p-8 sm:p-10 max-w-lg w-full text-center space-y-5">
          <ShieldAlert
            className="w-11 h-11 text-[#A91D3A] mx-auto"
            aria-hidden="true"
          />
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1315]">
            Kirish ruxsati cheklangan
          </h1>
          <p className="text-sm text-[#5F4A4D] leading-relaxed">
            Siz hozir <span className="font-semibold text-[#1E1315]">{user.email}</span> hisobi bilan kirgansiz. Administrator boshqaruv panelidan faqat vakolatli administrator foydalana oladi.
          </p>
          {authError && (
            <p className="text-xs font-semibold text-[#A91D3A]" role="alert">
              {authError}
            </p>
          )}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSwitchAccount}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#5B0E20] hover:bg-[#3D0714] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Boshqa hisob bilan kirish</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('cabinet')}
              className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-[#5B0E20] bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#A91D3A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Shaxsiy kabinetga o'tish
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F8] min-h-[80vh]">
      {/* Admin Top Workspace Header */}
      <section className="bg-white border-b border-[#E7DCDD] py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-sm font-semibold text-[#A91D3A] mb-1">
              ANOR Boshqaruv tizimi
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1315] tracking-tight">
              Administrator boshqaruv paneli
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#5F4A4D] max-w-2xl">
              O'quv markazlarini qo'shish, tahrirlash, tasdiqlash, o'chirish hamda to'garaklar ro'yxatini boshqarish.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="px-4 py-2.5 bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl text-xs">
              <div className="font-semibold text-[#1E1315]">
                {user.displayName || 'Administrator'}
              </div>
              <div className="text-[#5F4A4D]">{user.email}</div>
            </div>
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Yangi markaz qo'shish</span>
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-[#5B0E20] bg-white border border-[#E7DCDD] hover:border-[#A91D3A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Chiqish</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main SaaS Workspace Grid */}
      <section className="py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Navigation + Real Firestore Summary */}
          <aside className="lg:col-span-3 space-y-6">
            <nav
              aria-label="Administrator bo'limlari"
              className="bg-white border border-[#E7DCDD] rounded-2xl p-3 space-y-1"
            >
              <button
                type="button"
                onClick={() => {
                  setSectionView('pending');
                  setActionError('');
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  sectionView === 'pending'
                    ? 'bg-[#5B0E20] text-white'
                    : 'text-[#1E1315] hover:bg-[#FAF8F8]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Kutilmoqda</span>
                </span>
                <span className="text-xs tabular-nums opacity-85">
                  {counts.pending}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSectionView('approved');
                  setActionError('');
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  sectionView === 'approved'
                    ? 'bg-[#5B0E20] text-white'
                    : 'text-[#1E1315] hover:bg-[#FAF8F8]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2
                    className="w-4 h-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>Tasdiqlangan</span>
                </span>
                <span className="text-xs tabular-nums opacity-85">
                  {counts.approved}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSectionView('rejected');
                  setActionError('');
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  sectionView === 'rejected'
                    ? 'bg-[#5B0E20] text-white'
                    : 'text-[#1E1315] hover:bg-[#FAF8F8]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Rad etilgan</span>
                </span>
                <span className="text-xs tabular-nums opacity-85">
                  {counts.rejected}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSectionView('all');
                  setActionError('');
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  sectionView === 'all'
                    ? 'bg-[#5B0E20] text-white'
                    : 'text-[#1E1315] hover:bg-[#FAF8F8]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Barcha markazlar</span>
                </span>
                <span className="text-xs tabular-nums opacity-85">
                  {counts.total}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSectionView('stats');
                  setActionError('');
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  sectionView === 'stats'
                    ? 'bg-[#5B0E20] text-white'
                    : 'text-[#1E1315] hover:bg-[#FAF8F8]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Statistika</span>
                </span>
              </button>

              <div className="pt-2 mt-2 border-t border-[#E7DCDD] space-y-1">
                <button
                  type="button"
                  onClick={openCreateForm}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer ${
                    sectionView === 'form'
                      ? 'bg-[#A91D3A] text-white'
                      : 'text-[#1E1315] hover:bg-[#FAF8F8]'
                  }`}
                >
                  <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {editingCenter ? 'Markazni tahrirlash' : "Markaz qo'shish"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSectionView('samples')}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    sectionView === 'samples'
                      ? 'bg-[#5B0E20] text-white'
                      : 'text-[#1E1315] hover:bg-[#FAF8F8]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Namunalar</span>
                  </span>
                  <span className="text-xs tabular-nums opacity-85">
                    {LEARNING_CENTERS.length}
                  </span>
                </button>
              </div>
            </nav>

            {/* Real Firestore Database Counts */}
            <div className="bg-white border border-[#E7DCDD] rounded-2xl p-5 space-y-3">
              <h2 className="font-display text-sm font-bold text-[#1E1315]">
                Haqiqiy baza holati (Firestore)
              </h2>
              <dl className="divide-y divide-[#E7DCDD] text-sm">
                <div className="py-2 flex items-center justify-between">
                  <dt className="text-[#5F4A4D]">Jami yozuvlar</dt>
                  <dd className="font-semibold text-[#1E1315] tabular-nums">
                    {counts.total}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between">
                  <dt className="text-[#9A3412]">Kutilmoqda</dt>
                  <dd className="font-semibold text-[#9A3412] tabular-nums">
                    {counts.pending}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between">
                  <dt className="text-[#166534]">Tasdiqlangan</dt>
                  <dd className="font-semibold text-[#166534] tabular-nums">
                    {counts.approved}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between">
                  <dt className="text-[#A91D3A]">Rad etilgan</dt>
                  <dd className="font-semibold text-[#A91D3A] tabular-nums">
                    {counts.rejected}
                  </dd>
                </div>
              </dl>
              <p className="text-xs text-[#5F4A4D] leading-relaxed pt-1">
                Ommaviy sahifalar va xaritada faqat «Tasdiqlangan» markazlar haqiqiy ma'lumot sifatida ko'rsatiladi.
              </p>
            </div>
          </aside>

          {/* Main Workspace Area */}
          <div className="lg:col-span-9 space-y-6">
            {actionMessage && (
              <div
                className="p-4 bg-white border border-[#E7DCDD] rounded-xl flex items-start justify-between gap-3"
                role="status"
              >
                <div className="flex items-start gap-2.5 text-sm text-[#1E1315]">
                  <CheckCircle2
                    className="w-5 h-5 text-[#166534] mt-0.5 shrink-0"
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
                className="p-4 bg-white border border-[#A91D3A] rounded-xl text-sm text-[#A91D3A] font-medium"
                role="alert"
              >
                {actionError}
              </div>
            )}

            {sectionView === 'form' ? (
              /* CREATE OR EDIT CENTER FORM */
              <form
                onSubmit={handleSaveCenter}
                noValidate
                className="bg-white border border-[#E7DCDD] rounded-2xl p-6 sm:p-8 space-y-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E7DCDD]">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#1E1315]">
                      {editingCenter
                        ? `Markazni tahrirlash: ${editingCenter.name}`
                        : "Yangi o'quv markazi qo'shish"}
                    </h2>
                    <p className="text-sm text-[#5F4A4D] mt-1">
                      {editingCenter
                        ? "Markaz ma'lumotlari, logotipi, rasmlari va to'garaklar ro'yxatini yangilang."
                        : "Yangi markaz «Kutilmoqda» holatida saqlanadi va tasdiqlangandan keyingina ommaviy ko'rinadi."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setSectionView('pending');
                    }}
                    className="text-sm font-medium text-[#5F4A4D] hover:text-[#A91D3A] cursor-pointer"
                  >
                    Arizalarga qaytish
                  </button>
                </div>

                {/* Section 1: Basic Center Details */}
                <div className="space-y-5">
                  <h3 className="font-display text-base font-bold text-[#5B0E20]">
                    01. Markazning asosiy ma'lumotlari
                  </h3>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="adm-name"
                        className="block text-xs font-medium text-[#5F4A4D] mb-1.5"
                      >
                        Markaz nomi *
                      </label>
                      <input
                        id="adm-name"
                        type="text"
                        required
                        maxLength={CENTER_CONSTRAINTS.name.maxLength}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Masalan: Anor Akademiyasi"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="adm-phone"
                        className="block text-xs font-medium text-[#5F4A4D] mb-1.5"
                      >
                        Telefon raqami *
                      </label>
                      <input
                        id="adm-phone"
                        type="tel"
                        required
                        maxLength={CENTER_CONSTRAINTS.phone.maxLength}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+998 90 123 45 67"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A] tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="adm-region"
                        className="block text-xs font-medium text-[#5F4A4D] mb-1.5"
                      >
                        Viloyat / Qoraqalpog'iston *
                      </label>
                      <select
                        id="adm-region"
                        value={regionId}
                        onChange={(e) => setRegionId(e.target.value as RegionId)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      >
                        {REGIONS.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="adm-district"
                        className="block text-xs font-medium text-[#5F4A4D] mb-1.5"
                      >
                        Tuman / Shahar *
                      </label>
                      <input
                        id="adm-district"
                        type="text"
                        required
                        maxLength={CENTER_CONSTRAINTS.district.maxLength}
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder="Masalan: Yunusobod tumani"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="adm-owner"
                        className="block text-xs font-medium text-[#5F4A4D] mb-1.5"
                      >
                        Mas'ul shaxs / Rahbar *
                      </label>
                      <input
                        id="adm-owner"
                        type="text"
                        required
                        maxLength={OWNER_CONSTRAINTS.fullName.maxLength}
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder="Ism-familiya"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="adm-address"
                        className="block text-xs font-medium text-[#5F4A4D] mb-1.5"
                      >
                        To'liq manzil *
                      </label>
                      <input
                        id="adm-address"
                        type="text"
                        required
                        maxLength={CENTER_CONSTRAINTS.address.maxLength}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Ko'cha nomi, uy va mo'ljal"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="adm-format"
                        className="block text-xs font-medium text-[#5F4A4D] mb-1.5"
                      >
                        Ta'lim shakli *
                      </label>
                      <select
                        id="adm-format"
                        value={format}
                        onChange={(e) =>
                          setFormat(e.target.value as LearningFormat)
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      >
                        {LEARNING_FORMATS.map((fmt) => (
                          <option key={fmt} value={fmt}>
                            {fmt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="adm-schedule"
                      className="block text-xs font-medium text-[#5F4A4D] mb-1.5"
                    >
                      Umumiy ish vaqti *
                    </label>
                    <input
                      id="adm-schedule"
                      type="text"
                      required
                      maxLength={CENTER_CONSTRAINTS.schedule.maxLength}
                      value={schedule}
                      onChange={(e) => setSchedule(e.target.value)}
                      placeholder="Masalan: Dush–Shan, 09:00–20:00"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A] tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="adm-desc"
                      className="block text-xs font-medium text-[#5F4A4D] mb-1.5"
                    >
                      Markaz tavsifi *
                    </label>
                    <textarea
                      id="adm-desc"
                      rows={4}
                      required
                      maxLength={CENTER_CONSTRAINTS.description.maxLength}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Markaz faoliyati, o'qituvchilar tajribasi va sharoitlar haqida ma'lumot..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                    />
                  </div>
                </div>

                {/* Section 2: Logo & Gallery Photos */}
                <div className="space-y-5 pt-6 border-t border-[#E7DCDD]">
                  <h3 className="font-display text-base font-bold text-[#5B0E20]">
                    02. Markaz logotipi va rasmlari
                  </h3>

                  <div className="grid sm:grid-cols-12 gap-6">
                    {/* Logo Upload */}
                    <div className="sm:col-span-4 space-y-2.5">
                      <span className="block text-xs font-medium text-[#5F4A4D]">
                        Markaz logotipi (ixtiyoriy)
                      </span>
                      {logoDataUrl ? (
                        <div className="relative w-32 h-32 rounded-xl overflow-hidden border border-[#E7DCDD] bg-[#FAF8F8]">
                          <img
                            src={logoDataUrl}
                            alt="Markaz logotipi"
                            className="w-full h-full object-contain p-2 bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => setLogoDataUrl('')}
                            aria-label="Logotipni o'chirish"
                            className="absolute top-1.5 right-1.5 w-7 h-7 rounded-md bg-white/95 border border-[#E7DCDD] text-[#1E1315] hover:text-[#A91D3A] flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <label
                          htmlFor="adm-logo-upload"
                          className="flex flex-col items-center justify-center w-full sm:w-44 h-32 border border-dashed border-[#C9B3B6] hover:border-[#A91D3A] rounded-xl bg-[#FAF8F8] cursor-pointer transition-colors p-4 text-center"
                        >
                          <ImagePlus
                            className="w-5 h-5 text-[#A91D3A] mb-1.5"
                            aria-hidden="true"
                          />
                          <span className="text-xs font-semibold text-[#1E1315]">
                            Logotip yuklash
                          </span>
                          <span className="text-[11px] text-[#5F4A4D] mt-0.5">
                            JPG, PNG, WebP
                          </span>
                          <input
                            id="adm-logo-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="sr-only"
                          />
                        </label>
                      )}
                    </div>

                    {/* Photos Upload */}
                    <div className="sm:col-span-8 space-y-2.5">
                      <span className="block text-xs font-medium text-[#5F4A4D]">
                        Markaz rasmlari * (1–4 ta rasm; agar yuklanmasa logotip asosiy rasm bo'ladi)
                      </span>

                      {photos.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {photos.map((photo, idx) => (
                            <div
                              key={`adm-ph-${idx}`}
                              className="relative aspect-[4/3] rounded-lg overflow-hidden border border-[#E7DCDD] bg-[#F4EFEF]"
                            >
                              <img
                                src={photo}
                                alt={`Markaz rasmi ${idx + 1}`}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setPhotos((prev) =>
                                    prev.filter((_, i) => i !== idx)
                                  )
                                }
                                aria-label={`${idx + 1}-rasmni o'chirish`}
                                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-white/95 text-[#1E1315] hover:text-[#A91D3A] flex items-center justify-center cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {photos.length < CENTER_CONSTRAINTS.photos.maxItems && (
                        <label
                          htmlFor="adm-photos-upload"
                          className="flex flex-col items-center justify-center w-full h-24 border border-dashed border-[#C9B3B6] hover:border-[#A91D3A] rounded-xl bg-[#FAF8F8] cursor-pointer transition-colors p-4 text-center"
                        >
                          <ImagePlus
                            className="w-5 h-5 text-[#A91D3A] mb-1"
                            aria-hidden="true"
                          />
                          <span className="text-xs font-semibold text-[#1E1315]">
                            {isProcessingMedia
                              ? 'Rasm qayta ishlanmoqda...'
                              : 'Markaz rasmlarini yuklash'}
                          </span>
                          <input
                            id="adm-photos-upload"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handlePhotosUpload}
                            className="sr-only"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section 3: Multi-Club Builder */}
                <div className="space-y-4 pt-6 border-t border-[#E7DCDD]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#5B0E20]">
                        03. Markazdagi to'garaklar ro'yxati *
                      </h3>
                      <p className="text-xs text-[#5F4A4D] mt-0.5">
                        Har bir to'garak uchun nom, yo'nalish, yosh chegarasi, narx, dars kunlari va vaqtini kiriting.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddClubRow}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#5B0E20] bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#A91D3A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Yana to'garak qo'shish</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {clubItems.map((club, index) => (
                      <div
                        key={`club-row-${index}`}
                        className="p-4 sm:p-5 bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#5B0E20] tabular-nums">
                            {index + 1}-to'garak
                          </span>
                          {clubItems.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveClubRow(index)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#A91D3A] hover:text-[#5B0E20] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Olib tashlash</span>
                            </button>
                          )}
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          <div>
                            <label
                              htmlFor={`club-name-${index}`}
                              className="block text-xs font-medium text-[#5F4A4D] mb-1"
                            >
                              To'garak nomi *
                            </label>
                            <input
                              id={`club-name-${index}`}
                              type="text"
                              maxLength={CLUB_ITEM_CONSTRAINTS.name.maxLength}
                              value={club.name}
                              onChange={(e) =>
                                handleClubChange(index, 'name', e.target.value)
                              }
                              placeholder="Masalan: Python dasturlash"
                              className="w-full px-3 py-2 text-sm bg-white border border-[#E7DCDD] rounded-lg focus:outline-none focus:border-[#A91D3A]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`club-cat-${index}`}
                              className="block text-xs font-medium text-[#5F4A4D] mb-1"
                            >
                              Yo'nalishi *
                            </label>
                            <select
                              id={`club-cat-${index}`}
                              value={club.category}
                              onChange={(e) =>
                                handleClubChange(
                                  index,
                                  'category',
                                  e.target.value as CategoryId
                                )
                              }
                              className="w-full px-3 py-2 text-sm bg-white border border-[#E7DCDD] rounded-lg focus:outline-none focus:border-[#A91D3A]"
                            >
                              {CATEGORIES.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                  {cat.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor={`club-age-${index}`}
                              className="block text-xs font-medium text-[#5F4A4D] mb-1"
                            >
                              Yosh chegarasi *
                            </label>
                            <input
                              id={`club-age-${index}`}
                              type="text"
                              maxLength={CLUB_ITEM_CONSTRAINTS.ageRange.maxLength}
                              value={club.ageRange}
                              onChange={(e) =>
                                handleClubChange(
                                  index,
                                  'ageRange',
                                  e.target.value
                                )
                              }
                              placeholder="Masalan: 10–16 yosh"
                              className="w-full px-3 py-2 text-sm bg-white border border-[#E7DCDD] rounded-lg focus:outline-none focus:border-[#A91D3A]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`club-price-${index}`}
                              className="block text-xs font-medium text-[#5F4A4D] mb-1"
                            >
                              Narxi *
                            </label>
                            <input
                              id={`club-price-${index}`}
                              type="text"
                              maxLength={CLUB_ITEM_CONSTRAINTS.price.maxLength}
                              value={club.price}
                              onChange={(e) =>
                                handleClubChange(index, 'price', e.target.value)
                              }
                              placeholder="Masalan: 450 000 so'm / oy"
                              className="w-full px-3 py-2 text-sm bg-white border border-[#E7DCDD] rounded-lg focus:outline-none focus:border-[#A91D3A] tabular-nums"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`club-days-${index}`}
                              className="block text-xs font-medium text-[#5F4A4D] mb-1"
                            >
                              Dars kunlari *
                            </label>
                            <input
                              id={`club-days-${index}`}
                              type="text"
                              maxLength={CLUB_ITEM_CONSTRAINTS.days.maxLength}
                              value={club.days}
                              onChange={(e) =>
                                handleClubChange(index, 'days', e.target.value)
                              }
                              placeholder="Masalan: Dush, Chor, Jum"
                              className="w-full px-3 py-2 text-sm bg-white border border-[#E7DCDD] rounded-lg focus:outline-none focus:border-[#A91D3A]"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`club-time-${index}`}
                              className="block text-xs font-medium text-[#5F4A4D] mb-1"
                            >
                              Dars vaqti *
                            </label>
                            <input
                              id={`club-time-${index}`}
                              type="text"
                              maxLength={CLUB_ITEM_CONSTRAINTS.time.maxLength}
                              value={club.time}
                              onChange={(e) =>
                                handleClubChange(index, 'time', e.target.value)
                              }
                              placeholder="Masalan: 15:00–17:00"
                              className="w-full px-3 py-2 text-sm bg-white border border-[#E7DCDD] rounded-lg focus:outline-none focus:border-[#A91D3A] tabular-nums"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Edit-only Status & Note control */}
                {editingCenter && (
                  <div className="grid sm:grid-cols-2 gap-4 pt-6 border-t border-[#E7DCDD]">
                    <div>
                      <label
                        htmlFor="adm-edit-status"
                        className="block text-xs font-medium text-[#5F4A4D] mb-1.5"
                      >
                        Tasdiqlash holati
                      </label>
                      <select
                        id="adm-edit-status"
                        value={editStatus}
                        onChange={(e) =>
                          setEditStatus(e.target.value as ApprovalStatus)
                        }
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      >
                        <option value="pending">
                          Kutilmoqda (ommaviy ko'rinmaydi)
                        </option>
                        <option value="approved">
                          Tasdiqlangan (foydalanuvchilarga ko'rinadi)
                        </option>
                        <option value="rejected">Rad etilgan</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="adm-edit-note"
                        className="block text-xs font-medium text-[#5F4A4D] mb-1.5"
                      >
                        Administrator izohi
                      </label>
                      <input
                        id="adm-edit-note"
                        type="text"
                        maxLength={CENTER_CONSTRAINTS.adminNote.maxLength}
                        value={editAdminNote}
                        onChange={(e) => setEditAdminNote(e.target.value)}
                        placeholder="Ixtiyoriy izoh..."
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      />
                    </div>
                  </div>
                )}

                {formError && (
                  <p className="text-sm font-semibold text-[#A91D3A]" role="alert">
                    {formError}
                  </p>
                )}

                <div className="pt-4 border-t border-[#E7DCDD] flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setSectionView('pending');
                    }}
                    className="px-5 py-2.5 text-sm font-medium text-[#5F4A4D] bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#A91D3A] rounded-lg transition-colors cursor-pointer"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving || isProcessingMedia}
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {isSaving
                      ? 'Saqlanmoqda...'
                      : editingCenter
                        ? "O'zgarishlarni saqlash"
                        : "Bazaga qo'shish (Kutilmoqda)"}
                  </button>
                </div>
              </form>
            ) : sectionView === 'samples' ? (
              /* CLEARLY SEPARATED SAMPLE DATA REFERENCE */
              <div className="space-y-4">
                <div className="bg-white border border-[#E7DCDD] rounded-2xl p-6">
                  <h2 className="font-display text-xl font-bold text-[#1E1315]">
                    Namunaviy ma'lumotlar ro'yxati (Namuna)
                  </h2>
                  <p className="text-sm text-[#5F4A4D] mt-1 leading-relaxed">
                    Quyidagi markazlar faqat platforma ko'rinishini namoyish qilish uchun kiritilgan namunaviy yozuvlardir. Ular haqiqiy Firestore ma'lumotlari emas va ommaviy sahifada alohida «Namuna» belgisi bilan ko'rsatiladi.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {LEARNING_CENTERS.map((sample) => (
                    <div
                      key={sample.id}
                      className="bg-white border border-[#E7DCDD] rounded-xl p-5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#A91D3A]">
                          {getCategoryName(sample.category)} ·{' '}
                          {getRegionName(sample.regionId)}
                        </span>
                        <span className="font-semibold text-[#5F4A4D]">
                          Namuna
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#1E1315]">
                        {sample.name}
                      </h3>
                      <p className="text-xs text-[#5F4A4D]">
                        {sample.city}, {sample.address} ·{' '}
                        <span className="tabular-nums">{sample.phone}</span>
                      </p>
                      <div className="text-xs text-[#1E1315]">
                        To'garaklar: {sample.programs.join(' · ')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : sectionView === 'stats' ? (
              /* REAL-TIME FIRESTORE STATISTICS VIEW */
              <div className="space-y-6">
                <div className="bg-white border border-[#E7DCDD] rounded-2xl p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E7DCDD]">
                    <div>
                      <p className="text-xs font-semibold text-[#A91D3A] mb-1">
                        Jonli tahlil (Firestore)
                      </p>
                      <h2 className="font-display text-2xl font-bold text-[#1E1315]">
                        Markazlar va arizalar statistikasi
                      </h2>
                      <p className="text-sm text-[#5F4A4D] mt-1">
                        Faqat Firestore bazasidagi haqiqiy arizalar va tasdiqlangan markazlar bo'yicha ko'rsatkichlar.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openCreateForm}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Yangi markaz qo'shish</span>
                    </button>
                  </div>

                  {/* 4 Key KPI Cards */}
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter('all');
                        setSectionView('all');
                      }}
                      className="text-left p-5 bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#5B0E20] rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-medium text-[#5F4A4D]">
                        Jami markazlar
                      </div>
                      <div className="mt-2 font-display text-3xl font-bold text-[#1E1315] tabular-nums">
                        {counts.total}
                      </div>
                      <div className="mt-1 text-xs text-[#5F4A4D]">
                        Bazadagi barcha yozuvlar
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSectionView('pending')}
                      className="text-left p-5 bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#9A3412] rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-medium text-[#9A3412]">
                        Kutilmoqda
                      </div>
                      <div className="mt-2 font-display text-3xl font-bold text-[#9A3412] tabular-nums">
                        {counts.pending}
                      </div>
                      <div className="mt-1 text-xs text-[#5F4A4D] tabular-nums">
                        {counts.total > 0
                          ? `${Math.round((counts.pending / counts.total) * 100)}% ulush`
                          : 'Yangi kelgan arizalar'}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSectionView('approved')}
                      className="text-left p-5 bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#166534] rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-medium text-[#166534]">
                        Tasdiqlangan
                      </div>
                      <div className="mt-2 font-display text-3xl font-bold text-[#166534] tabular-nums">
                        {counts.approved}
                      </div>
                      <div className="mt-1 text-xs text-[#5F4A4D] tabular-nums">
                        {counts.total > 0
                          ? `${Math.round((counts.approved / counts.total) * 100)}% ulush`
                          : 'Ommaviy katalogda faol'}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSectionView('rejected')}
                      className="text-left p-5 bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#A91D3A] rounded-xl transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-medium text-[#A91D3A]">
                        Rad etilgan
                      </div>
                      <div className="mt-2 font-display text-3xl font-bold text-[#A91D3A] tabular-nums">
                        {counts.rejected}
                      </div>
                      <div className="mt-1 text-xs text-[#5F4A4D] tabular-nums">
                        {counts.total > 0
                          ? `${Math.round((counts.rejected / counts.total) * 100)}% ulush`
                          : 'Rad etilgan arizalar'}
                      </div>
                    </button>
                  </div>

                  {counts.total === 0 ? (
                    <div className="mt-6 p-8 bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl text-center space-y-2">
                      <Inbox
                        className="w-8 h-8 text-[#A91D3A] mx-auto"
                        aria-hidden="true"
                      />
                      <p className="font-display text-base font-bold text-[#1E1315]">
                        Hozircha Firestore bazasida arizalar mavjud emas
                      </p>
                      <p className="text-sm text-[#5F4A4D] max-w-md mx-auto">
                        Markaz egalari ariza yuborganida yoki administrator yangi markaz qo'shganida hududlar va ta'lim shakllari bo'yicha statistika shu yerda shakllanadi.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-8 grid lg:grid-cols-12 gap-6">
                      {/* Format Breakdown */}
                      <div className="lg:col-span-5 bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl p-5 space-y-4">
                        <h3 className="font-display text-base font-bold text-[#1E1315]">
                          Ta'lim shakli bo'yicha taqsimot
                        </h3>
                        <div className="space-y-3">
                          {formatStats.map((item) => {
                            const pct =
                              counts.total > 0
                                ? Math.round((item.count / counts.total) * 100)
                                : 0;
                            return (
                              <div key={item.format} className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-medium text-[#1E1315]">
                                    {item.format}
                                  </span>
                                  <span className="text-[#5F4A4D] tabular-nums">
                                    {item.count} ta ({pct}%)
                                  </span>
                                </div>
                                <div className="h-2 rounded-full bg-white border border-[#E7DCDD] overflow-hidden">
                                  <div
                                    className="h-full bg-[#A91D3A]"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Region Breakdown */}
                      <div className="lg:col-span-7 bg-[#FAF8F8] border border-[#E7DCDD] rounded-xl p-5 space-y-4">
                        <h3 className="font-display text-base font-bold text-[#1E1315]">
                          Hududlar kesimida ko'rsatkichlar (14 ta hudud)
                        </h3>
                        <div className="overflow-x-auto max-h-72 overflow-y-auto border border-[#E7DCDD] rounded-lg bg-white">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-[#FAF8F8] text-[#5F4A4D] border-b border-[#E7DCDD] sticky top-0">
                              <tr>
                                <th className="py-2 px-3 font-semibold">
                                  Hudud
                                </th>
                                <th className="py-2 px-2 font-semibold text-right">
                                  Jami
                                </th>
                                <th className="py-2 px-2 font-semibold text-right">
                                  Kutilmoqda
                                </th>
                                <th className="py-2 px-2 font-semibold text-right">
                                  Tasdiqlangan
                                </th>
                                <th className="py-2 px-2 font-semibold text-right">
                                  Rad etilgan
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E7DCDD]">
                              {regionStats.map((row) => (
                                <tr key={row.region.id}>
                                  <td className="py-2 px-3 font-medium text-[#1E1315]">
                                    {row.region.name}
                                  </td>
                                  <td className="py-2 px-2 text-right tabular-nums font-semibold">
                                    {row.total}
                                  </td>
                                  <td className="py-2 px-2 text-right tabular-nums text-[#9A3412]">
                                    {row.pending}
                                  </td>
                                  <td className="py-2 px-2 text-right tabular-nums text-[#166534]">
                                    {row.approved}
                                  </td>
                                  <td className="py-2 px-2 text-right tabular-nums text-[#A91D3A]">
                                    {row.rejected}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* CENTERS & APPLICATIONS LIST (Kutilmoqda, Tasdiqlangan, Rad etilgan, Barcha markazlar) */
              <div className="space-y-5">
                {/* Section Header */}
                <div className="bg-white border border-[#E7DCDD] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#1E1315]">
                      {sectionView === 'pending'
                        ? 'Kutilayotgan markaz arizalari'
                        : sectionView === 'approved'
                          ? 'Tasdiqlangan o‘quv markazlari'
                          : sectionView === 'rejected'
                            ? 'Rad etilgan arizalar'
                            : 'Barcha markazlar va arizalar'}
                    </h2>
                    <p className="text-sm text-[#5F4A4D] mt-1">
                      {sectionView === 'pending'
                        ? "Yangi ro'yxatdan o'tgan markazlarni ko'rib chiqing, tasdiqlang, rad eting yoki izoh qoldiring."
                        : sectionView === 'approved'
                          ? "Ommaviy katalog va O'zbekiston xaritasida faol ko'rsatilayotgan haqiqiy markazlar."
                          : sectionView === 'rejected'
                            ? "Rad etilgan arizalar va ularga qoldirilgan izohlar. Kerak bo'lsa tahrirlab qayta ko'rib chiqing."
                            : "Firestore bazasidagi barcha markazlarni holat, hudud va ta'lim shakli bo'yicha qidiring."}
                    </p>
                  </div>
                  <div className="text-xs font-semibold text-[#5B0E20] bg-[#FAF8F8] border border-[#E7DCDD] px-3.5 py-2 rounded-lg shrink-0 tabular-nums">
                    Ko'rsatilmoqda: {filteredSubmissions.length} /{' '}
                    {totalInCurrentSection}
                  </div>
                </div>

                {/* Search & Filters */}
                <div className="bg-white border border-[#E7DCDD] rounded-2xl p-4 sm:p-5 space-y-3">
                  <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-3">
                    <div className="lg:col-span-6 relative">
                      <Search
                        className="w-4 h-4 text-[#5F4A4D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Markaz nomi, egasi, telefon, tuman yoki to'garak..."
                        aria-label="Markazlarni qidirish"
                        className="w-full pl-10 pr-4 py-2 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      />
                    </div>

                    <div className="lg:col-span-3">
                      <select
                        value={regionFilter}
                        onChange={(e) =>
                          setRegionFilter(e.target.value as RegionId | 'all')
                        }
                        aria-label="Hudud bo'yicha filtrlash"
                        className="w-full px-3 py-2 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg text-[#1E1315] focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      >
                        <option value="all">Barcha hududlar</option>
                        {REGIONS.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="lg:col-span-3">
                      <select
                        value={formatFilter}
                        onChange={(e) =>
                          setFormatFilter(
                            e.target.value as LearningFormat | 'all'
                          )
                        }
                        aria-label="Ta'lim shakli bo'yicha filtrlash"
                        className="w-full px-3 py-2 text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg text-[#1E1315] focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                      >
                        <option value="all">Barcha ta'lim shakllari</option>
                        {LEARNING_FORMATS.map((fmt) => (
                          <option key={fmt} value={fmt}>
                            {fmt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {sectionView === 'all' && (
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E7DCDD]">
                      <div
                        className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
                        role="group"
                        aria-label="Holat bo'yicha filtr"
                      >
                        {(
                          [
                            { id: 'all', label: `Barchasi (${counts.total})` },
                            {
                              id: 'pending',
                              label: `Kutilmoqda (${counts.pending})`,
                            },
                            {
                              id: 'approved',
                              label: `Tasdiqlangan (${counts.approved})`,
                            },
                            {
                              id: 'rejected',
                              label: `Rad etilgan (${counts.rejected})`,
                            },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setStatusFilter(tab.id)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              statusFilter === tab.id
                                ? 'bg-[#5B0E20] text-white'
                                : 'bg-[#FAF8F8] text-[#5F4A4D] border border-[#E7DCDD] hover:border-[#A91D3A]'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      {hasListFilters && (
                        <button
                          type="button"
                          onClick={clearListFilters}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A91D3A] hover:text-[#5B0E20] cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Filtrlarni tozalash</span>
                        </button>
                      )}
                    </div>
                  )}

                  {sectionView !== 'all' && hasListFilters && (
                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={clearListFilters}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A91D3A] hover:text-[#5B0E20] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Filtrlarni tozalash</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Centers List or Beautiful Empty State */}
                {filteredSubmissions.length === 0 ? (
                  <div className="bg-white border border-[#E7DCDD] rounded-2xl p-10 sm:p-12 text-center space-y-4">
                    <Inbox
                      className="w-10 h-10 text-[#A91D3A] mx-auto"
                      aria-hidden="true"
                    />
                    <div className="space-y-2">
                      <h3 className="font-display text-xl font-bold text-[#1E1315]">
                        {hasListFilters
                          ? "Qidiruv mezonlari bo'yicha ariza topilmadi"
                          : sectionView === 'pending'
                            ? "Hozircha yangi kelgan markaz arizalari yo'q"
                            : sectionView === 'approved'
                              ? 'Hozircha tasdiqlangan markazlar mavjud emas'
                              : sectionView === 'rejected'
                                ? "Rad etilgan arizalar mavjud emas"
                                : "Hozircha Firestore bazasida markazlar mavjud emas"}
                      </h3>
                      <p className="text-sm text-[#5F4A4D] max-w-md mx-auto leading-relaxed">
                        {hasListFilters
                          ? "Qidiruv so'zi, hudud yoki ta'lim shakli filtrini o'zgartirib qayta ko'ring."
                          : sectionView === 'pending'
                            ? "Markaz egalari ro'yxatdan o'tib yangi ariza yuborganida, ular shu yerda avtomatik paydo bo'ladi."
                            : sectionView === 'approved'
                              ? "Tasdiqlash uchun «Kutilmoqda» bo'limidagi arizalarni ko'rib chiqing yoki yangi markaz qo'shing."
                              : sectionView === 'rejected'
                                ? "Rad etilgan arizalar shu bo'limda saqlanadi va keyinchalik qayta ko'rib chiqilishi mumkin."
                                : "Yangi o'quv markazi qo'shing yoki markaz egalari tomonidan yuboriladigan real arizalarni kuting."}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      {hasListFilters ? (
                        <button
                          type="button"
                          onClick={clearListFilters}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" aria-hidden="true" />
                          <span>Filtrlarni tozalash</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={openCreateForm}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] rounded-lg transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>Yangi markaz qo'shish</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {filteredSubmissions.map((item) => {
                      const isBusy = busyId === item.id;
                      const isConfirmingDelete = confirmDeleteId === item.id;
                      const noteValue =
                        adminNotes[item.id] !== undefined
                          ? adminNotes[item.id]
                          : item.adminNote;
                      const noteChanged =
                        noteValue.trim() !== item.adminNote.trim();
                      const itemCategories = item.categories
                        .map((c) => getCategoryName(c))
                        .join(' · ');

                      return (
                        <article
                          key={item.id}
                          className="bg-white border border-[#E7DCDD] rounded-2xl overflow-hidden"
                        >
                          <div className="p-5 sm:p-6 space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                              <div className="flex items-start gap-4 min-w-0">
                                {item.logoDataUrl ? (
                                  <div className="w-16 h-16 rounded-xl border border-[#E7DCDD] bg-white overflow-hidden shrink-0">
                                    <img
                                      src={item.logoDataUrl}
                                      alt={`${item.name} logotipi`}
                                      className="w-full h-full object-contain p-1.5"
                                    />
                                  </div>
                                ) : (
                                  <div className="w-16 h-16 rounded-xl border border-[#E7DCDD] bg-[#F4EFEF] overflow-hidden shrink-0">
                                    <ResilientImage
                                      src={item.photoDataUrl}
                                      alt={item.name}
                                      fallbackLabel={item.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                <div className="min-w-0">
                                  <div className="text-xs font-medium text-[#A91D3A]">
                                    {itemCategories} · {item.format}
                                  </div>
                                  <h3 className="font-display text-xl font-bold text-[#1E1315] mt-0.5">
                                    {item.name}
                                  </h3>
                                  <div className="mt-1">
                                    <AdminStatusBadge status={item.status} />
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => openEditForm(item)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#5B0E20] bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#A91D3A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Tahrirlash</span>
                                </button>
                              </div>
                            </div>

                            <p className="text-sm text-[#5F4A4D] leading-relaxed">
                              {item.description}
                            </p>

                            {/* Required Structured Metadata Grid */}
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 py-3.5 border-y border-[#E7DCDD] text-xs text-[#5F4A4D]">
                              <div>
                                <span className="font-semibold text-[#1E1315] block">
                                  Viloyat va tuman
                                </span>
                                <span>
                                  {getRegionName(item.regionId)} · {item.district}
                                </span>
                              </div>
                              <div>
                                <span className="font-semibold text-[#1E1315] block">
                                  Telefon raqami
                                </span>
                                <span className="tabular-nums">{item.phone}</span>
                              </div>
                              <div>
                                <span className="font-semibold text-[#1E1315] block">
                                  Markaz egasi
                                </span>
                                <span>{item.ownerName}</span>
                              </div>
                              <div>
                                <span className="font-semibold text-[#1E1315] block">
                                  Ta'lim shakli
                                </span>
                                <span>{item.format}</span>
                              </div>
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
                                <span className="tabular-nums">
                                  {item.schedule || 'Belgilanmagan'}
                                </span>
                              </div>
                            </div>

                            {/* Structured Clubs Table or Legacy Clubs */}
                            {item.clubItems.length > 0 ? (
                              <div className="space-y-2">
                                <div className="text-xs font-semibold text-[#5B0E20]">
                                  To'garaklar ({item.clubItems.length})
                                </div>
                                <div className="overflow-x-auto border border-[#E7DCDD] rounded-xl">
                                  <table className="w-full text-left text-xs">
                                    <thead className="bg-[#FAF8F8] text-[#5F4A4D] border-b border-[#E7DCDD]">
                                      <tr>
                                        <th className="py-2 px-3 font-semibold">
                                          To'garak nomi
                                        </th>
                                        <th className="py-2 px-3 font-semibold">
                                          Yo'nalish
                                        </th>
                                        <th className="py-2 px-3 font-semibold">
                                          Yosh
                                        </th>
                                        <th className="py-2 px-3 font-semibold">
                                          Narxi
                                        </th>
                                        <th className="py-2 px-3 font-semibold">
                                          Kunlari va vaqti
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E7DCDD] text-[#1E1315]">
                                      {item.clubItems.map((c, cIdx) => (
                                        <tr key={`${item.id}-club-${cIdx}`}>
                                          <td className="py-2 px-3 font-medium">
                                            {c.name}
                                          </td>
                                          <td className="py-2 px-3 text-[#5F4A4D]">
                                            {getCategoryName(c.category)}
                                          </td>
                                          <td className="py-2 px-3 tabular-nums">
                                            {c.ageRange}
                                          </td>
                                          <td className="py-2 px-3 tabular-nums font-medium">
                                            {c.price}
                                          </td>
                                          <td className="py-2 px-3 tabular-nums text-[#5F4A4D]">
                                            {c.days} · {c.time}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            ) : item.clubs.length > 0 ? (
                              <div className="text-xs text-[#5F4A4D]">
                                <span className="font-semibold text-[#1E1315]">
                                  To'garaklar:{' '}
                                </span>
                                <span>{item.clubs.join(' · ')}</span>
                              </div>
                            ) : null}

                            {/* Approval, Admin Note & Delete Controls */}
                            <div className="pt-3 border-t border-[#E7DCDD] space-y-3">
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="text"
                                  aria-label={`${item.name} uchun administrator izohi`}
                                  value={noteValue}
                                  maxLength={CENTER_CONSTRAINTS.adminNote.maxLength}
                                  onChange={(e) =>
                                    setAdminNotes((prev) => ({
                                      ...prev,
                                      [item.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Administrator izohi (ixtiyoriy)..."
                                  className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-[#FAF8F8] border border-[#E7DCDD] rounded-lg focus:outline-none focus:bg-white focus:border-[#A91D3A]"
                                />
                                <button
                                  type="button"
                                  disabled={isBusy || !noteChanged}
                                  onClick={() => handleSaveNote(item)}
                                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#5B0E20] bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#A91D3A] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                >
                                  <MessageSquare
                                    className="w-3.5 h-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>Izohni saqlash</span>
                                </button>
                              </div>

                              <div className="flex flex-wrap items-center gap-2.5">
                                {item.status !== 'approved' && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      handleDecision(item, 'approved')
                                    }
                                    className="px-4 py-2 text-xs font-semibold text-white bg-[#166534] hover:bg-[#14532D] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                                  >
                                    Tasdiqlash
                                  </button>
                                )}
                                {item.status !== 'rejected' && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      handleDecision(item, 'rejected')
                                    }
                                    className="px-4 py-2 text-xs font-semibold text-white bg-[#A91D3A] hover:bg-[#8A142D] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                                  >
                                    Rad etish
                                  </button>
                                )}
                                {item.status !== 'pending' && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      handleDecision(item, 'pending')
                                    }
                                    className="px-4 py-2 text-xs font-medium text-[#5B0E20] bg-[#FAF8F8] border border-[#E7DCDD] hover:border-[#A91D3A] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                                  >
                                    Kutilmoqdaga qaytarish
                                  </button>
                                )}

                                <div className="ml-auto flex items-center gap-2">
                                  {isConfirmingDelete ? (
                                    <>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleDelete(item)}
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
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        setConfirmDeleteId(item.id)
                                      }
                                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#5F4A4D] hover:text-[#A91D3A] transition-colors whitespace-nowrap cursor-pointer"
                                    >
                                      <Trash2
                                        className="w-3.5 h-3.5"
                                        aria-hidden="true"
                                      />
                                      <span>O'chirish</span>
                                    </button>
                                  )}
                                </div>
                              </div>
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
      </section>
    </div>
  );
}
