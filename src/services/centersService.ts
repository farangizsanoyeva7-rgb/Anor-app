import { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  CATEGORIES,
  CategoryId,
  ClubDetail,
  LearningCenter,
  LearningFormat,
  REGIONS,
  RegionId,
  getRegionName,
  normalizeRegionId,
} from '../data/anorData';
import { OperationType, auth, db, handleFirestoreError } from '../firebase';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type InquiryStatus = 'new' | 'in_review' | 'answered';

export interface OwnerProfile {
  uid: string;
  fullName: string;
  phone: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export const LEARNING_FORMATS: LearningFormat[] = [
  'Oflayn',
  'Onlayn',
  'Oflayn va onlayn',
];

export function normalizeLearningFormat(raw: unknown): LearningFormat {
  if (typeof raw === 'string') {
    const matched = LEARNING_FORMATS.find((f) => f === raw);
    if (matched) return matched;
  }
  return 'Oflayn';
}

export interface CenterSubmission {
  id: string;
  name: string;
  category: CategoryId;
  categories: CategoryId[];
  clubs: string[];
  clubItems: ClubDetail[];
  schedule: string;
  format: LearningFormat;
  regionId: RegionId;
  district: string;
  address: string;
  phone: string;
  description: string;
  logoDataUrl: string;
  photoDataUrl: string;
  photos: string[];
  status: ApprovalStatus;
  ownerUid: string;
  ownerName: string;
  adminNote: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface NewCenterInput {
  ownerName: string;
  ownerPhone: string;
  name: string;
  categories: CategoryId[];
  clubs: string[];
  clubItems?: ClubDetail[];
  schedule: string;
  format?: LearningFormat;
  regionId: RegionId;
  district: string;
  address: string;
  phone: string;
  description: string;
  logoDataUrl?: string;
  photos: string[];
}

export interface AdminCenterInput {
  name: string;
  regionId: RegionId;
  district: string;
  address: string;
  phone: string;
  description: string;
  logoDataUrl: string;
  photos: string[];
  schedule: string;
  format?: LearningFormat;
  ownerName: string;
  clubItems: ClubDetail[];
  adminNote?: string;
}

export interface CenterInquiry {
  id: string;
  centerId: string;
  centerName: string;
  centerOwnerUid: string;
  applicantName: string;
  applicantPhone: string;
  program: string;
  status: InquiryStatus;
  senderUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface NewInquiryInput {
  centerId: string;
  centerName: string;
  centerOwnerUid: string;
  applicantName: string;
  applicantPhone: string;
  program: string;
}

// Synchronized verbatim with firebase-blueprint.json
export const OWNER_CONSTRAINTS = {
  fullName: { minLength: 2, maxLength: 100 },
  phone: { minLength: 9, maxLength: 25, pattern: /^[+0-9\s\-()]{9,25}$/ },
} as const;

export const CLUB_ITEM_CONSTRAINTS = {
  name: { minLength: 2, maxLength: 80 },
  ageRange: { minLength: 2, maxLength: 40 },
  price: { minLength: 2, maxLength: 60 },
  days: { minLength: 2, maxLength: 60 },
  time: { minLength: 2, maxLength: 40 },
} as const;

export const CENTER_CONSTRAINTS = {
  name: { minLength: 2, maxLength: 120 },
  categories: { minItems: 1, maxItems: 7 },
  clubs: { minItems: 1, maxItems: 12, itemMinLength: 2, itemMaxLength: 80 },
  schedule: { minLength: 3, maxLength: 160 },
  district: { minLength: 2, maxLength: 80 },
  address: { minLength: 5, maxLength: 200 },
  phone: { minLength: 9, maxLength: 25, pattern: /^[+0-9\s\-()]{9,25}$/ },
  description: { minLength: 15, maxLength: 1200 },
  logoDataUrl: { maxLength: 180000 },
  photoDataUrl: { minLength: 10, maxLength: 180000 },
  photos: { minItems: 1, maxItems: 4 },
  adminNote: { maxLength: 400 },
} as const;

export const INQUIRY_CONSTRAINTS = {
  centerName: { minLength: 2, maxLength: 120 },
  applicantName: { minLength: 2, maxLength: 100 },
  applicantPhone: { minLength: 9, maxLength: 25, pattern: /^[+0-9\s\-()]{9,25}$/ },
  program: { minLength: 2, maxLength: 120 },
} as const;

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'Yangi',
  in_review: 'Ko‘rib chiqilmoqda',
  answered: 'Javob berildi',
};

export function validateOwnerProfileInput(
  fullName: string,
  phone: string
): string | null {
  const cleanName = fullName.trim();
  const cleanPhone = phone.trim();

  if (
    cleanName.length < OWNER_CONSTRAINTS.fullName.minLength ||
    cleanName.length > OWNER_CONSTRAINTS.fullName.maxLength
  ) {
    return `Markaz egasining ism-familiyasi ${OWNER_CONSTRAINTS.fullName.minLength} dan ${OWNER_CONSTRAINTS.fullName.maxLength} ta belgiga qadar bo'lishi kerak.`;
  }

  if (
    cleanPhone.length < OWNER_CONSTRAINTS.phone.minLength ||
    cleanPhone.length > OWNER_CONSTRAINTS.phone.maxLength ||
    !OWNER_CONSTRAINTS.phone.pattern.test(cleanPhone)
  ) {
    return "Iltimos, markaz egasining amaldagi telefon raqamini kiriting (masalan: +998 90 123 45 67).";
  }

  return null;
}

export function validateClubItems(clubItems: ClubDetail[]): string | null {
  const validCategoryIds = new Set(CATEGORIES.map((c) => c.id));
  if (
    !Array.isArray(clubItems) ||
    clubItems.length < CENTER_CONSTRAINTS.clubs.minItems ||
    clubItems.length > CENTER_CONSTRAINTS.clubs.maxItems
  ) {
    return `Iltimos, kamida ${CENTER_CONSTRAINTS.clubs.minItems} ta va eng ko'pi bilan ${CENTER_CONSTRAINTS.clubs.maxItems} ta to'garak qo'shing.`;
  }

  for (let i = 0; i < clubItems.length; i++) {
    const c = clubItems[i];
    const indexLabel = `${i + 1}-to'garak`;
    const cName = (c.name ?? '').trim();
    const cAge = (c.ageRange ?? '').trim();
    const cPrice = (c.price ?? '').trim();
    const cDays = (c.days ?? '').trim();
    const cTime = (c.time ?? '').trim();

    if (
      cName.length < CLUB_ITEM_CONSTRAINTS.name.minLength ||
      cName.length > CLUB_ITEM_CONSTRAINTS.name.maxLength
    ) {
      return `${indexLabel} nomi ${CLUB_ITEM_CONSTRAINTS.name.minLength} dan ${CLUB_ITEM_CONSTRAINTS.name.maxLength} ta belgiga qadar bo'lishi kerak.`;
    }
    if (!validCategoryIds.has(c.category)) {
      return `${indexLabel} uchun yo'nalishni tanlang.`;
    }
    if (
      cAge.length < CLUB_ITEM_CONSTRAINTS.ageRange.minLength ||
      cAge.length > CLUB_ITEM_CONSTRAINTS.ageRange.maxLength
    ) {
      return `${indexLabel} uchun yosh chegarasini kiriting (masalan: 8–14 yosh).`;
    }
    if (
      cPrice.length < CLUB_ITEM_CONSTRAINTS.price.minLength ||
      cPrice.length > CLUB_ITEM_CONSTRAINTS.price.maxLength
    ) {
      return `${indexLabel} uchun narxni kiriting (masalan: 450 000 so'm / oy).`;
    }
    if (
      cDays.length < CLUB_ITEM_CONSTRAINTS.days.minLength ||
      cDays.length > CLUB_ITEM_CONSTRAINTS.days.maxLength
    ) {
      return `${indexLabel} uchun dars kunlarini kiriting (masalan: Dush, Chor, Jum).`;
    }
    if (
      cTime.length < CLUB_ITEM_CONSTRAINTS.time.minLength ||
      cTime.length > CLUB_ITEM_CONSTRAINTS.time.maxLength
    ) {
      return `${indexLabel} uchun dars vaqtini kiriting (masalan: 15:00–17:00).`;
    }
  }

  return null;
}

export function validateAdminCenterInput(input: AdminCenterInput): string | null {
  const name = input.name.trim();
  const district = input.district.trim();
  const address = input.address.trim();
  const phone = input.phone.trim();
  const schedule = input.schedule.trim();
  const description = input.description.trim();
  const ownerName = input.ownerName.trim();

  if (
    name.length < CENTER_CONSTRAINTS.name.minLength ||
    name.length > CENTER_CONSTRAINTS.name.maxLength
  ) {
    return `Markaz nomi ${CENTER_CONSTRAINTS.name.minLength} dan ${CENTER_CONSTRAINTS.name.maxLength} ta belgiga qadar bo'lishi kerak.`;
  }

  if (!REGIONS.some((r) => r.id === input.regionId)) {
    return "Iltimos, viloyat yoki shahar hududini tanlang.";
  }

  if (
    district.length < CENTER_CONSTRAINTS.district.minLength ||
    district.length > CENTER_CONSTRAINTS.district.maxLength
  ) {
    return `Tuman yoki shahar nomi kamida ${CENTER_CONSTRAINTS.district.minLength} ta belgidan iborat bo'lishi kerak.`;
  }

  if (
    address.length < CENTER_CONSTRAINTS.address.minLength ||
    address.length > CENTER_CONSTRAINTS.address.maxLength
  ) {
    return `To'liq manzil kamida ${CENTER_CONSTRAINTS.address.minLength} ta belgidan iborat bo'lishi kerak.`;
  }

  if (
    phone.length < CENTER_CONSTRAINTS.phone.minLength ||
    phone.length > CENTER_CONSTRAINTS.phone.maxLength ||
    !CENTER_CONSTRAINTS.phone.pattern.test(phone)
  ) {
    return "Iltimos, amaldagi telefon raqamini kiriting (masalan: +998 90 123 45 67).";
  }

  if (
    ownerName.length < OWNER_CONSTRAINTS.fullName.minLength ||
    ownerName.length > OWNER_CONSTRAINTS.fullName.maxLength
  ) {
    return `Mas'ul shaxs ism-familiyasi ${OWNER_CONSTRAINTS.fullName.minLength} dan ${OWNER_CONSTRAINTS.fullName.maxLength} ta belgiga qadar bo'lishi kerak.`;
  }

  if (
    schedule.length < CENTER_CONSTRAINTS.schedule.minLength ||
    schedule.length > CENTER_CONSTRAINTS.schedule.maxLength
  ) {
    return "Iltimos, markazning umumiy ish vaqtini kiriting (masalan: Dush–Shan, 09:00–20:00).";
  }

  if (input.format && !LEARNING_FORMATS.includes(input.format)) {
    return "Iltimos, ta'lim shaklini to'g'ri tanlang.";
  }

  if (
    description.length < CENTER_CONSTRAINTS.description.minLength ||
    description.length > CENTER_CONSTRAINTS.description.maxLength
  ) {
    return `Markaz tavsifi kamida ${CENTER_CONSTRAINTS.description.minLength} ta belgidan iborat bo'lishi kerak.`;
  }

  const clubsErr = validateClubItems(input.clubItems);
  if (clubsErr) return clubsErr;

  if (
    input.logoDataUrl &&
    input.logoDataUrl.length > CENTER_CONSTRAINTS.logoDataUrl.maxLength
  ) {
    return "Yuklangan logotip hajmi belgilangan chegaradan katta.";
  }

  if (
    !Array.isArray(input.photos) ||
    input.photos.length < CENTER_CONSTRAINTS.photos.minItems ||
    input.photos.length > CENTER_CONSTRAINTS.photos.maxItems
  ) {
    return `Iltimos, markaz uchun ${CENTER_CONSTRAINTS.photos.minItems} tadan ${CENTER_CONSTRAINTS.photos.maxItems} tagacha rasm yuklang (yoki logo rasmini asosiy rasm sifatida tanlang).`;
  }

  if (
    input.photos.some(
      (p) =>
        p.length < CENTER_CONSTRAINTS.photoDataUrl.minLength ||
        p.length > CENTER_CONSTRAINTS.photoDataUrl.maxLength
    )
  ) {
    return "Yuklangan rasmlardan birining hajmi belgilangan chegaradan katta.";
  }

  return null;
}

export function validateCenterInput(input: NewCenterInput): string | null {
  const ownerErr = validateOwnerProfileInput(input.ownerName, input.ownerPhone);
  if (ownerErr) return ownerErr;

  const name = input.name.trim();
  const district = input.district.trim();
  const address = input.address.trim();
  const phone = input.phone.trim();
  const schedule = input.schedule.trim();
  const description = input.description.trim();

  if (
    name.length < CENTER_CONSTRAINTS.name.minLength ||
    name.length > CENTER_CONSTRAINTS.name.maxLength
  ) {
    return `Markaz nomi ${CENTER_CONSTRAINTS.name.minLength} dan ${CENTER_CONSTRAINTS.name.maxLength} ta belgiga qadar bo'lishi kerak.`;
  }

  const validCategoryIds = new Set(CATEGORIES.map((c) => c.id));
  if (
    !Array.isArray(input.categories) ||
    input.categories.length < CENTER_CONSTRAINTS.categories.minItems ||
    input.categories.length > CENTER_CONSTRAINTS.categories.maxItems ||
    input.categories.some((cat) => !validCategoryIds.has(cat))
  ) {
    return "Iltimos, kamida bitta ta'lim yo'nalishini tanlang.";
  }

  const cleanedClubs = input.clubs.map((c) => c.trim()).filter(Boolean);
  if (
    cleanedClubs.length < CENTER_CONSTRAINTS.clubs.minItems ||
    cleanedClubs.length > CENTER_CONSTRAINTS.clubs.maxItems
  ) {
    return `Iltimos, ${CENTER_CONSTRAINTS.clubs.minItems} tadan ${CENTER_CONSTRAINTS.clubs.maxItems} tagacha to'garak nomini kiriting.`;
  }
  if (
    cleanedClubs.some(
      (c) =>
        c.length < CENTER_CONSTRAINTS.clubs.itemMinLength ||
        c.length > CENTER_CONSTRAINTS.clubs.itemMaxLength
    )
  ) {
    return `Har bir to'garak nomi ${CENTER_CONSTRAINTS.clubs.itemMinLength} dan ${CENTER_CONSTRAINTS.clubs.itemMaxLength} ta belgiga qadar bo'lishi kerak.`;
  }

  if (
    schedule.length < CENTER_CONSTRAINTS.schedule.minLength ||
    schedule.length > CENTER_CONSTRAINTS.schedule.maxLength
  ) {
    return "Iltimos, dars jadvali va ish vaqtini kiriting (masalan: Dush–Shan, 09:00–19:00).";
  }

  if (input.format && !LEARNING_FORMATS.includes(input.format)) {
    return "Iltimos, ta'lim shaklini to'g'ri tanlang.";
  }

  if (!REGIONS.some((r) => r.id === input.regionId)) {
    return "Iltimos, viloyat yoki shahar hududini tanlang.";
  }

  if (
    district.length < CENTER_CONSTRAINTS.district.minLength ||
    district.length > CENTER_CONSTRAINTS.district.maxLength
  ) {
    return `Tuman yoki shahar nomi kamida ${CENTER_CONSTRAINTS.district.minLength} ta belgidan iborat bo'lishi kerak.`;
  }

  if (
    address.length < CENTER_CONSTRAINTS.address.minLength ||
    address.length > CENTER_CONSTRAINTS.address.maxLength
  ) {
    return `To'liq manzil kamida ${CENTER_CONSTRAINTS.address.minLength} ta belgidan iborat bo'lishi kerak.`;
  }

  if (
    phone.length < CENTER_CONSTRAINTS.phone.minLength ||
    phone.length > CENTER_CONSTRAINTS.phone.maxLength ||
    !CENTER_CONSTRAINTS.phone.pattern.test(phone)
  ) {
    return "Iltimos, markazning amaldagi telefon raqamini kiriting (masalan: +998 90 123 45 67).";
  }

  if (
    description.length < CENTER_CONSTRAINTS.description.minLength ||
    description.length > CENTER_CONSTRAINTS.description.maxLength
  ) {
    return `Markaz tavsifi kamida ${CENTER_CONSTRAINTS.description.minLength} ta belgidan iborat bo'lishi kerak.`;
  }

  if (
    !Array.isArray(input.photos) ||
    input.photos.length < CENTER_CONSTRAINTS.photos.minItems ||
    input.photos.length > CENTER_CONSTRAINTS.photos.maxItems
  ) {
    return `Iltimos, ${CENTER_CONSTRAINTS.photos.minItems} tadan ${CENTER_CONSTRAINTS.photos.maxItems} tagacha rasm yuklang.`;
  }

  if (
    input.photos.some(
      (p) =>
        p.length < CENTER_CONSTRAINTS.photoDataUrl.minLength ||
        p.length > CENTER_CONSTRAINTS.photoDataUrl.maxLength
    )
  ) {
    return "Yuklangan rasmlardan birining hajmi belgilangan chegaradan katta.";
  }

  return null;
}

export function submissionToLearningCenter(sub: CenterSubmission): LearningCenter {
  const clubCategories = sub.clubItems.map((c) => c.category);
  const categories = Array.from(
    new Set(
      [...sub.categories, ...clubCategories].filter(Boolean)
    )
  );
  const primaryCategories: CategoryId[] =
    categories.length > 0 ? (categories as CategoryId[]) : [sub.category];
  const photos = sub.photos.length > 0 ? sub.photos : [sub.photoDataUrl];
  const fallbackCategoryName =
    CATEGORIES.find((c) => c.id === sub.category)?.name ?? sub.category;

  const programs =
    sub.clubItems.length > 0
      ? sub.clubItems.map((c) => c.name)
      : sub.clubs.length > 0
        ? sub.clubs
        : [fallbackCategoryName];

  const ageGroupSummary =
    sub.clubItems.length > 0
      ? Array.from(new Set(sub.clubItems.map((c) => c.ageRange)))
          .slice(0, 2)
          .join(', ')
      : 'Barcha yoshlar';

  const resolvedRegionId = normalizeRegionId(sub.regionId);
  const cleanDistrict = sub.district.trim();

  return {
    id: sub.id,
    ownerUid: sub.ownerUid || undefined,
    name: sub.name,
    category: primaryCategories[0],
    categories: primaryCategories,
    regionId: resolvedRegionId,
    city: cleanDistrict || getRegionName(resolvedRegionId),
    district: cleanDistrict || undefined,
    address: sub.address,
    ageGroup: ageGroupSummary,
    ageBrackets: ['children', 'teens', 'adults'],
    format: normalizeLearningFormat(sub.format),
    schedule: sub.schedule || 'Markaz bilan kelishilgan holda',
    programs,
    clubItems: sub.clubItems.length > 0 ? sub.clubItems : undefined,
    description: sub.description,
    phone: sub.phone,
    telegram: 'Telefon orqali',
    logo: sub.logoDataUrl || undefined,
    image: photos[0] || sub.photoDataUrl || sub.logoDataUrl,
    photos,
    isSample: false,
  };
}

function parseClubItems(raw: unknown): ClubDetail[] {
  if (!Array.isArray(raw)) return [];
  const validCategories = new Set(CATEGORIES.map((c) => c.id));
  const result: ClubDetail[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const cName = String(obj.name ?? '').trim();
    const rawCat = String(obj.category ?? 'it') as CategoryId;
    const category: CategoryId = validCategories.has(rawCat) ? rawCat : 'it';
    const ageRange = String(obj.ageRange ?? '').trim();
    const price = String(obj.price ?? '').trim();
    const days = String(obj.days ?? '').trim();
    const time = String(obj.time ?? '').trim();

    if (cName && ageRange && price && days && time) {
      result.push({ name: cName, category, ageRange, price, days, time });
    }
  }
  return result;
}

function parseDoc(id: string, data: Record<string, unknown>): CenterSubmission {
  const category = (data.category as CategoryId) ?? 'it';
  const rawCategories = Array.isArray(data.categories)
    ? (data.categories.filter((c): c is CategoryId => typeof c === 'string') as CategoryId[])
    : [];
  const categories = rawCategories.length > 0 ? rawCategories : [category];

  const rawClubs = Array.isArray(data.clubs)
    ? data.clubs.filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
    : [];
  const clubItems = parseClubItems(data.clubItems);

  const logoDataUrl = typeof data.logoDataUrl === 'string' ? data.logoDataUrl : '';
  const coverPhoto = String(data.photoDataUrl ?? '');
  const rawPhotos = Array.isArray(data.photos)
    ? data.photos.filter((p): p is string => typeof p === 'string' && p.length > 0)
    : [];
  const photos = rawPhotos.length > 0 ? rawPhotos : coverPhoto ? [coverPhoto] : [];

  return {
    id,
    name: String(data.name ?? ''),
    category,
    categories,
    clubs: rawClubs,
    clubItems,
    schedule: String(data.schedule ?? ''),
    format: normalizeLearningFormat(data.format),
    regionId: normalizeRegionId(data.regionId),
    district: String(data.district ?? '').trim(),
    address: String(data.address ?? ''),
    phone: String(data.phone ?? ''),
    description: String(data.description ?? ''),
    logoDataUrl,
    photoDataUrl: coverPhoto || photos[0] || '',
    photos,
    status: (data.status as ApprovalStatus) ?? 'pending',
    ownerUid: String(data.ownerUid ?? ''),
    ownerName: String(data.ownerName ?? ''),
    adminNote: String(data.adminNote ?? ''),
    createdAt: (data.createdAt as Timestamp | null) ?? null,
    updatedAt: (data.updatedAt as Timestamp | null) ?? null,
  };
}

function sortByCreatedAtDesc(items: CenterSubmission[]): CenterSubmission[] {
  return [...items].sort((a, b) => {
    const aMs = a.createdAt ? a.createdAt.toMillis() : 0;
    const bMs = b.createdAt ? b.createdAt.toMillis() : 0;
    return bMs - aMs;
  });
}

export async function saveOwnerProfile(
  user: User,
  fullName: string,
  phone: string
): Promise<void> {
  const err = validateOwnerProfileInput(fullName, phone);
  if (err) {
    throw new Error(err);
  }

  const path = `owners/${user.uid}`;
  const docRef = doc(db, 'owners', user.uid);

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      await updateDoc(docRef, {
        fullName: fullName.trim(),
        phone: phone.trim(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        fullName: fullName.trim(),
        phone: phone.trim(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeOwnerProfile(
  uid: string,
  onData: (profile: OwnerProfile | null) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `owners/${uid}`;
  return onSnapshot(
    doc(db, 'owners', uid),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const data = snap.data();
      onData({
        uid: snap.id,
        fullName: String(data.fullName ?? ''),
        phone: String(data.phone ?? ''),
        createdAt: (data.createdAt as Timestamp | null) ?? null,
        updatedAt: (data.updatedAt as Timestamp | null) ?? null,
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function submitCenter(
  input: NewCenterInput,
  user: User
): Promise<string> {
  const validationError = validateCenterInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  await saveOwnerProfile(user, input.ownerName, input.ownerPhone);

  const centerId = `ctr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const docPath = `centers/${centerId}`;
  const uniqueCategories = Array.from(new Set(input.categories));
  const cleanedClubs = input.clubs.map((c) => c.trim()).filter(Boolean);
  const photos = input.photos.slice(0, CENTER_CONSTRAINTS.photos.maxItems);

  try {
    await setDoc(doc(db, 'centers', centerId), {
      name: input.name.trim(),
      category: uniqueCategories[0],
      categories: uniqueCategories,
      clubs: cleanedClubs,
      clubItems: input.clubItems ?? [],
      schedule: input.schedule.trim(),
      format: normalizeLearningFormat(input.format),
      regionId: input.regionId,
      district: input.district.trim(),
      address: input.address.trim(),
      phone: input.phone.trim(),
      description: input.description.trim(),
      logoDataUrl: input.logoDataUrl ?? '',
      photoDataUrl: photos[0],
      photos,
      status: 'pending',
      ownerUid: user.uid,
      ownerName: input.ownerName.trim(),
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return centerId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateOwnerCenter(
  centerId: string,
  existingStatus: ApprovalStatus,
  input: NewCenterInput,
  user: User
): Promise<void> {
  const validationError = validateCenterInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  await saveOwnerProfile(user, input.ownerName, input.ownerPhone);

  const docPath = `centers/${centerId}`;
  const uniqueCategories = Array.from(new Set(input.categories));
  const cleanedClubs = input.clubs.map((c) => c.trim()).filter(Boolean);
  const photos = input.photos.slice(0, CENTER_CONSTRAINTS.photos.maxItems);
  const nextStatus: ApprovalStatus =
    existingStatus === 'approved' ? 'approved' : 'pending';

  try {
    await updateDoc(doc(db, 'centers', centerId), {
      name: input.name.trim(),
      category: uniqueCategories[0],
      categories: uniqueCategories,
      clubs: cleanedClubs,
      clubItems: input.clubItems ?? [],
      schedule: input.schedule.trim(),
      format: normalizeLearningFormat(input.format),
      regionId: input.regionId,
      district: input.district.trim(),
      address: input.address.trim(),
      phone: input.phone.trim(),
      description: input.description.trim(),
      logoDataUrl: input.logoDataUrl ?? '',
      photoDataUrl: photos[0],
      photos,
      ownerName: input.ownerName.trim(),
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

function normalizeClubItems(items: ClubDetail[]): ClubDetail[] {
  return items.map((c) => ({
    name: c.name.trim(),
    category: c.category,
    ageRange: c.ageRange.trim(),
    price: c.price.trim(),
    days: c.days.trim(),
    time: c.time.trim(),
  }));
}

export async function adminCreateCenter(
  input: AdminCenterInput,
  adminUser: User
): Promise<string> {
  const validationError = validateAdminCenterInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const normalizedClubs = normalizeClubItems(input.clubItems);
  const uniqueCategories = Array.from(
    new Set(normalizedClubs.map((c) => c.category))
  );
  const clubNames = normalizedClubs
    .map((c) => c.name)
    .slice(0, CENTER_CONSTRAINTS.clubs.maxItems);
  const photos = input.photos.slice(0, CENTER_CONSTRAINTS.photos.maxItems);
  const centerId = `ctr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const docPath = `centers/${centerId}`;

  try {
    await setDoc(doc(db, 'centers', centerId), {
      name: input.name.trim(),
      category: uniqueCategories[0],
      categories: uniqueCategories,
      clubs: clubNames,
      clubItems: normalizedClubs,
      schedule: input.schedule.trim(),
      format: normalizeLearningFormat(input.format),
      regionId: input.regionId,
      district: input.district.trim(),
      address: input.address.trim(),
      phone: input.phone.trim(),
      description: input.description.trim(),
      logoDataUrl: input.logoDataUrl || '',
      photoDataUrl: photos[0],
      photos,
      status: 'pending',
      ownerUid: adminUser.uid,
      ownerName: input.ownerName.trim(),
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return centerId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function adminUpdateCenter(
  centerId: string,
  status: ApprovalStatus,
  adminNote: string,
  input: AdminCenterInput
): Promise<void> {
  const validationError = validateAdminCenterInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const normalizedClubs = normalizeClubItems(input.clubItems);
  const uniqueCategories = Array.from(
    new Set(normalizedClubs.map((c) => c.category))
  );
  const clubNames = normalizedClubs
    .map((c) => c.name)
    .slice(0, CENTER_CONSTRAINTS.clubs.maxItems);
  const photos = input.photos.slice(0, CENTER_CONSTRAINTS.photos.maxItems);
  const trimmedNote = adminNote
    .trim()
    .slice(0, CENTER_CONSTRAINTS.adminNote.maxLength);
  const docPath = `centers/${centerId}`;

  try {
    await updateDoc(doc(db, 'centers', centerId), {
      name: input.name.trim(),
      category: uniqueCategories[0],
      categories: uniqueCategories,
      clubs: clubNames,
      clubItems: normalizedClubs,
      schedule: input.schedule.trim(),
      format: normalizeLearningFormat(input.format),
      regionId: input.regionId,
      district: input.district.trim(),
      address: input.address.trim(),
      phone: input.phone.trim(),
      description: input.description.trim(),
      logoDataUrl: input.logoDataUrl || '',
      photoDataUrl: photos[0],
      photos,
      ownerName: input.ownerName.trim(),
      status,
      adminNote: trimmedNote,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export function subscribeApprovedCenters(
  onData: (centers: LearningCenter[]) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(
    collection(db, 'centers'),
    where('status', '==', 'approved')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const approved = sortByCreatedAtDesc(
        snapshot.docs.map((d) => parseDoc(d.id, d.data()))
      ).map(submissionToLearningCenter);
      onData(approved);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'centers');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeOwnerCenters(
  uid: string,
  onData: (submissions: CenterSubmission[]) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(collection(db, 'centers'), where('ownerUid', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const list = sortByCreatedAtDesc(
        snapshot.docs.map((d) => parseDoc(d.id, d.data()))
      );
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'centers');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeAllCentersForAdmin(
  onData: (submissions: CenterSubmission[]) => void,
  onError?: (err: Error) => void
): () => void {
  return onSnapshot(
    collection(db, 'centers'),
    (snapshot) => {
      const list = sortByCreatedAtDesc(
        snapshot.docs.map((d) => parseDoc(d.id, d.data()))
      );
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'centers');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function updateCenterApprovalStatus(
  centerId: string,
  status: ApprovalStatus,
  adminNote: string
): Promise<void> {
  const docPath = `centers/${centerId}`;
  const trimmedNote = adminNote
    .trim()
    .slice(0, CENTER_CONSTRAINTS.adminNote.maxLength);

  try {
    await updateDoc(doc(db, 'centers', centerId), {
      status,
      adminNote: trimmedNote,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function saveCenterAdminNote(
  centerId: string,
  adminNote: string
): Promise<void> {
  const docPath = `centers/${centerId}`;
  const trimmedNote = adminNote
    .trim()
    .slice(0, CENTER_CONSTRAINTS.adminNote.maxLength);

  try {
    await updateDoc(doc(db, 'centers', centerId), {
      adminNote: trimmedNote,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteCenterSubmission(centerId: string): Promise<void> {
  const docPath = `centers/${centerId}`;
  try {
    await deleteDoc(doc(db, 'centers', centerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export function validateInquiryInput(input: NewInquiryInput): string | null {
  const applicantName = input.applicantName.trim();
  const applicantPhone = input.applicantPhone.trim();
  const program = input.program.trim();
  const centerId = input.centerId.trim();
  const centerName = input.centerName.trim();
  const centerOwnerUid = input.centerOwnerUid.trim();

  if (!centerId || !centerOwnerUid || centerName.length < INQUIRY_CONSTRAINTS.centerName.minLength) {
    return 'Markaz ma’lumotlari to‘liq emas. Iltimos, sahifani yangilab qayta urinib ko‘ring.';
  }

  if (
    applicantName.length < INQUIRY_CONSTRAINTS.applicantName.minLength ||
    applicantName.length > INQUIRY_CONSTRAINTS.applicantName.maxLength
  ) {
    return `Ism va familiyangiz ${INQUIRY_CONSTRAINTS.applicantName.minLength} dan ${INQUIRY_CONSTRAINTS.applicantName.maxLength} ta belgiga qadar bo‘lishi kerak.`;
  }

  if (
    applicantPhone.length < INQUIRY_CONSTRAINTS.applicantPhone.minLength ||
    applicantPhone.length > INQUIRY_CONSTRAINTS.applicantPhone.maxLength ||
    !INQUIRY_CONSTRAINTS.applicantPhone.pattern.test(applicantPhone)
  ) {
    return 'Iltimos, bog‘lanish uchun amaldagi telefon raqamini kiriting (masalan: +998 90 123 45 67).';
  }

  if (
    program.length < INQUIRY_CONSTRAINTS.program.minLength ||
    program.length > INQUIRY_CONSTRAINTS.program.maxLength
  ) {
    return 'Iltimos, yo‘nalish yoki to‘garakni tanlang.';
  }

  return null;
}

function normalizeInquiryStatus(raw: unknown): InquiryStatus {
  if (raw === 'in_review' || raw === 'answered' || raw === 'new') {
    return raw;
  }
  return 'new';
}

export function parseInquiryDoc(
  id: string,
  data: Record<string, unknown>
): CenterInquiry {
  return {
    id,
    centerId: String(data.centerId ?? ''),
    centerName: String(data.centerName ?? ''),
    centerOwnerUid: String(data.centerOwnerUid ?? ''),
    applicantName: String(data.applicantName ?? ''),
    applicantPhone: String(data.applicantPhone ?? ''),
    program: String(data.program ?? ''),
    status: normalizeInquiryStatus(data.status),
    senderUid: String(data.senderUid ?? ''),
    createdAt: (data.createdAt as Timestamp | null) ?? null,
    updatedAt: (data.updatedAt as Timestamp | null) ?? null,
  };
}

export function sortInquiriesByCreatedAtDesc(
  items: CenterInquiry[]
): CenterInquiry[] {
  return [...items].sort((a, b) => {
    const aMs = a.createdAt ? a.createdAt.toMillis() : 0;
    const bMs = b.createdAt ? b.createdAt.toMillis() : 0;
    return bMs - aMs;
  });
}

export async function submitCenterInquiry(
  input: NewInquiryInput
): Promise<string> {
  const validationError = validateInquiryInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const inquiryId = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const docPath = `inquiries/${inquiryId}`;
  const currentUser = auth.currentUser;
  const senderUid =
    currentUser && currentUser.emailVerified ? currentUser.uid : '';

  try {
    await setDoc(doc(db, 'inquiries', inquiryId), {
      centerId: input.centerId.trim(),
      centerName: input.centerName.trim().slice(0, INQUIRY_CONSTRAINTS.centerName.maxLength),
      centerOwnerUid: input.centerOwnerUid.trim(),
      applicantName: input.applicantName.trim(),
      applicantPhone: input.applicantPhone.trim(),
      program: input.program.trim().slice(0, INQUIRY_CONSTRAINTS.program.maxLength),
      status: 'new',
      senderUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return inquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export function subscribeOwnerInquiries(
  uid: string,
  onData: (inquiries: CenterInquiry[]) => void,
  onError?: (err: Error) => void
): () => void {
  const q = query(
    collection(db, 'inquiries'),
    where('centerOwnerUid', '==', uid)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = sortInquiriesByCreatedAtDesc(
        snapshot.docs.map((d) => parseInquiryDoc(d.id, d.data()))
      );
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'inquiries');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function updateInquiryStatus(
  inquiryId: string,
  status: InquiryStatus
): Promise<void> {
  const docPath = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}
