import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  AVAILABLE_TIME_SLOTS,
  BLOG_ARTICLES,
  CLINIC_CONTACT,
  CLINIC_FACILITIES,
  CLINIC_BUILDING_IMAGE,
  CLINIC_SPACES,
  CLINIC_VIDEOS,
  DOCTORS,
  INITIAL_REVIEWS,
  INJECTIONS,
  MEDICAL_STAFF,
  MEDICINE_TABLETS,
  NURSES,
  SERVICES,
  SYRUP_BOTTLES,
} from '../data/clinicData';
import { supabase } from '../lib/supabase/client';
import {
  fetchPrivateRecordsFromSupabase,
  fetchPublicWebsiteDataFromSupabase,
  insertAppointmentToSupabase,
  insertOrderToSupabase,
  insertReviewToSupabase,
  syncAppointmentUpdateToSupabase,
  syncBlogArticleToSupabase,
  syncClinicSpaceToSupabase,
  syncContactToSupabase,
  syncDeleteByIdToSupabase,
  syncDeletePatientLoginToSupabase,
  syncDoctorToSupabase,
  syncHomeContentToSupabase,
  syncInjectionToSupabase,
  syncOrderUpdateToSupabase,
  syncServiceToSupabase,
  syncStaffToSupabase,
  syncSyrupToSupabase,
  syncTabletToSupabase,
  syncToggleHiddenToSupabase,
  syncVideoToSupabase,
} from '../lib/supabase/clinicSync';
import type {
  AppointmentRecord,
  BlogArticle,
  ClinicContactInfo,
  ClinicHoliday,
  ClinicSpace,
  ClinicVideo,
  Doctor,
  HomeContent,
  InjectionItem,
  MedicalService,
  MedicineItem,
  MedicineOrderRecord,
  PatientLoginRecord,
  PatientReview,
  StaffMember,
  SyrupBottleItem,
} from '../types';

const APPOINTMENTS_KEY = 'carely_appointments_v1';
const REVIEWS_KEY = 'carely_reviews_v1';
const ORDERS_KEY = 'carely_medicine_orders_v1';
const CUSTOM_VIDEOS_KEY = 'carely_custom_videos_v1';
const PATIENT_LOGINS_KEY = 'carely_patient_logins_v1';
const CMS_KEY = 'carely_clinic_cms_v1';
const LEGACY_ADMIN_AUTH_KEY = 'carely_admin_auth_v1';

// SHA-256 digests for authorized clinic admin credentials (lowercase email & exact password)
const ALLOWED_ADMIN_EMAIL_HASH =
  'c48e7577d8153705e70765bbef49d66626d08b77402883b52fcfb84dedca2693';
const ALLOWED_ADMIN_PASSWORD_HASH =
  'c39cc1353f778a14406913f04ba4738fe18d8f5247439230b578e49d90cb85a0';

function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const k = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (hh + s1 + ch + k[i] + w[i]) >>> 0;
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + maj) >>> 0;
      hh = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    h[0] = (h[0] + a) >>> 0;
    h[1] = (h[1] + b) >>> 0;
    h[2] = (h[2] + c) >>> 0;
    h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0;
    h[5] = (h[5] + f) >>> 0;
    h[6] = (h[6] + g) >>> 0;
    h[7] = (h[7] + hh) >>> 0;
  }

  return Array.from(h)
    .map((word) => word.toString(16).padStart(8, '0'))
    .join('');
}

const DEFAULT_HOME_CONTENT: HomeContent = {
  tagline: 'Better Care. Brighter Tomorrows.',
  headlineTop: 'Healthcare',
  headlineAccent: 'Made',
  headlineBottom: 'Human',
  subtext:
    'Accessible. Affordable. Personalized healthcare for you and your loved ones.',
  happyPatientsCount: '20k+',
  yearsOfCare: '14+',
  nextAvailableTime: 'Today 2:30 PM',
  introTitle: 'Modern medicine shaped around calm, unhurried care.',
  introDescription:
    'We created our clinic so visiting a doctor feels reassuring from the moment you step inside. With experienced specialists, same-day in-house blood diagnostics, serene sunlit waiting lounges, and seamless online consultations, your family’s health is always in attentive hands.',
};

const DEFAULT_CONTACT_INFO: ClinicContactInfo = {
  ...CLINIC_CONTACT,
  mapEmbedCode: `<iframe src="https://maps.google.com/maps?q=Gulberg+III+Lahore&output=embed"></iframe>`,
  holidays: [
    { id: 'hol-1', date: '2026-12-25', reason: 'Public Holiday (On-Call Emergency Only)' },
    { id: 'hol-2', date: '2027-01-01', reason: "New Year's Day — Evening Clinic Open" },
  ],
};

const DEFAULT_TIME_SLOTS = AVAILABLE_TIME_SLOTS.map((g) => ({
  group: g.group,
  slots: [...g.slots],
}));

function buildSeedAppointments(): AppointmentRecord[] {
  const today = new Date();
  const fmt = (offsetDays: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offsetDays);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
  };
  return [
    {
      id: 'CRL-48120',
      patientName: 'Ahmed Khan',
      phoneNumber: '0301-1234567',
      doctorId: 'dr-sara-khan',
      serviceId: 'heart-checkup',
      date: fmt(0),
      time: '10:00 AM',
      notes: 'Routine blood pressure and ECG follow-up',
      createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
      status: 'Pending',
    },
    {
      id: 'CRL-48121',
      patientName: 'Fatima Zahra',
      phoneNumber: '0302-7654321',
      doctorId: 'dr-bilal-hussain',
      serviceId: 'general-checkup',
      date: fmt(0),
      time: '11:00 AM',
      notes: 'Annual preventive checkup and CBC panel',
      createdAt: new Date(Date.now() - 3600 * 1000 * 8).toISOString(),
      status: 'Confirmed',
    },
    {
      id: 'CRL-48122',
      patientName: 'Ali Raza',
      phoneNumber: '0303-9876543',
      doctorId: 'dr-omar-siddiqui',
      serviceId: 'child-healthcare',
      date: fmt(1),
      time: '02:00 PM',
      notes: 'Seasonal flu check & vaccination schedule',
      createdAt: new Date(Date.now() - 3600 * 1000 * 15).toISOString(),
      status: 'Pending',
    },
    {
      id: 'CRL-48123',
      patientName: 'Sana Malik',
      phoneNumber: '0321-4455667',
      doctorId: 'dr-ayesha-malik',
      serviceId: 'skin-treatment',
      date: fmt(-1),
      time: '04:00 PM',
      notes: 'Follow-up for eczema skincare regimen',
      createdAt: new Date(Date.now() - 3600 * 1000 * 36).toISOString(),
      status: 'Completed',
    },
  ];
}

interface StoredCms {
  homeContent?: HomeContent;
  services?: MedicalService[];
  medicineTablets?: MedicineItem[];
  syrupBottles?: SyrupBottleItem[];
  injections?: InjectionItem[];
  doctors?: Doctor[];
  nurses?: StaffMember[];
  medicalStaff?: StaffMember[];
  clinicSpaces?: ClinicSpace[];
  blogArticles?: BlogArticle[];
  contact?: ClinicContactInfo;
  timeSlots?: { group: string; slots: string[] }[];
  baseVideos?: ClinicVideo[];
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export interface AdminUser {
  name: string;
  email: string;
  role: string;
}

interface ClinicDataContextValue {
  // Auth
  adminUser: AdminUser | null;
  loginAdmin: (email: string, password: string) => { ok: boolean; error?: string };
  logoutAdmin: () => void;

  // Data
  homeContent: HomeContent;
  services: MedicalService[];
  medicineTablets: MedicineItem[];
  syrupBottles: SyrupBottleItem[];
  injections: InjectionItem[];
  doctors: Doctor[];
  nurses: StaffMember[];
  medicalStaff: StaffMember[];
  clinicSpaces: ClinicSpace[];
  clinicFacilities: { title: string; detail: string }[];
  blogArticles: BlogArticle[];
  reviews: PatientReview[];
  appointments: AppointmentRecord[];
  orders: MedicineOrderRecord[];
  patientLogins: PatientLoginRecord[];
  videos: ClinicVideo[];
  contact: ClinicContactInfo;
  timeSlots: { group: string; slots: string[] }[];

  // Home
  updateHomeContent: (patch: Partial<HomeContent>) => void;

  // Appointments
  bookAppointment: (
    payload: Omit<AppointmentRecord, 'id' | 'createdAt' | 'status'>
  ) => AppointmentRecord;
  addAdminAppointment: (
    payload: Omit<AppointmentRecord, 'id' | 'createdAt'>
  ) => AppointmentRecord;
  updateAppointmentStatus: (id: string, status: AppointmentRecord['status']) => void;
  rescheduleAppointment: (id: string, date: string, time: string) => void;
  deleteAppointment: (id: string) => void;

  // Reviews
  addReview: (payload: Omit<PatientReview, 'id' | 'date' | 'initials'>) => void;
  toggleReviewHidden: (id: string) => void;
  deleteReview: (id: string) => void;

  // Services
  upsertService: (service: MedicalService) => void;
  toggleServiceHidden: (id: string) => void;
  deleteService: (id: string) => void;

  // Medicines / Syrups / Injections
  upsertTablet: (item: MedicineItem) => void;
  toggleTabletHidden: (id: string) => void;
  deleteTablet: (id: string) => void;
  upsertSyrup: (item: SyrupBottleItem) => void;
  toggleSyrupHidden: (id: string) => void;
  deleteSyrup: (id: string) => void;
  upsertInjection: (item: InjectionItem) => void;
  toggleInjectionHidden: (id: string) => void;
  deleteInjection: (id: string) => void;

  // Orders
  addOrder: (order: MedicineOrderRecord) => void;
  updateOrderStatus: (id: string, status: MedicineOrderRecord['status']) => void;
  deleteOrder: (id: string) => void;

  // Patient Logins
  recordPatientLogin: (payload: {
    id?: string;
    email: string;
    fullName?: string;
    phone?: string;
    status: PatientLoginRecord['status'];
    incrementCount?: boolean;
  }) => void;
  deletePatientLogin: (id: string) => void;

  // Doctors / Nurses / Staff
  upsertDoctor: (doc: Doctor) => void;
  deleteDoctor: (id: string) => void;
  upsertNurse: (member: StaffMember) => void;
  deleteNurse: (id: string) => void;
  upsertMedicalStaff: (member: StaffMember) => void;
  deleteMedicalStaff: (id: string) => void;

  // Clinic Spaces & Timings & Holidays
  upsertClinicSpace: (space: ClinicSpace) => void;
  toggleClinicSpaceHidden: (id: string) => void;
  deleteClinicSpace: (id: string) => void;
  updateTimeSlots: (groups: { group: string; slots: string[] }[]) => void;
  addHoliday: (holiday: Omit<ClinicHoliday, 'id'>) => void;
  deleteHoliday: (id: string) => void;

  // Blog
  upsertBlogArticle: (article: BlogArticle) => void;
  toggleBlogHidden: (id: string) => void;
  deleteBlogArticle: (id: string) => void;

  // Videos
  addVideo: (video: ClinicVideo) => void;
  upsertVideo: (video: ClinicVideo) => void;
  toggleVideoHidden: (id: string) => void;
  deleteVideo: (id: string) => void;

  // Contact
  updateContact: (patch: Partial<ClinicContactInfo>) => void;

  // Reset helper
  resetAllDemoData: () => void;
}

const ClinicDataContext = createContext<ClinicDataContextValue | null>(null);

export function ClinicDataProvider({ children }: { children: ReactNode }) {
  const initialCms = useMemo(() => loadJson<StoredCms>(CMS_KEY, {}), []);

  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  // Purge any legacy client-stored admin session so old demo credentials cannot auto-login
  useEffect(() => {
    try {
      window.localStorage.removeItem(LEGACY_ADMIN_AUTH_KEY);
      window.sessionStorage.removeItem(LEGACY_ADMIN_AUTH_KEY);
    } catch {
      // ignore
    }
  }, []);

  const [homeContent, setHomeContent] = useState<HomeContent>(
    initialCms.homeContent ?? DEFAULT_HOME_CONTENT
  );
  const [services, setServices] = useState<MedicalService[]>(
    initialCms.services?.length ? initialCms.services : SERVICES
  );
  const [medicineTablets, setMedicineTablets] = useState<MedicineItem[]>(
    initialCms.medicineTablets?.length ? initialCms.medicineTablets : MEDICINE_TABLETS
  );
  const [syrupBottles, setSyrupBottles] = useState<SyrupBottleItem[]>(
    initialCms.syrupBottles?.length ? initialCms.syrupBottles : SYRUP_BOTTLES
  );
  const [injections, setInjections] = useState<InjectionItem[]>(
    initialCms.injections?.length ? initialCms.injections : INJECTIONS
  );
  const [doctors, setDoctors] = useState<Doctor[]>(() => {
    const list = initialCms.doctors?.length ? initialCms.doctors : DOCTORS;
    return list.map((d) =>
      d.image === '/assets/aistudio/Distinguished_Man_in_Navy_Waistcoat_031aea52.png'
        ? { ...d, image: '/assets/aistudio/Confident_Doctor_Portrait_Cutout_51da681c.png' }
        : d
    );
  });
  const [nurses, setNurses] = useState<StaffMember[]>(
    initialCms.nurses?.length ? initialCms.nurses : NURSES
  );
  const [medicalStaff, setMedicalStaff] = useState<StaffMember[]>(
    initialCms.medicalStaff?.length ? initialCms.medicalStaff : MEDICAL_STAFF
  );
  const [clinicSpaces, setClinicSpaces] = useState<ClinicSpace[]>(() => {
    const spaces = initialCms.clinicSpaces?.length
      ? initialCms.clinicSpaces
      : CLINIC_SPACES;
    return spaces.map((s) =>
      s.image === '/src/assets/images/clinic_building_exterior_1798022757096.jpg'
        ? { ...s, image: CLINIC_BUILDING_IMAGE }
        : s
    );
  });
  const [blogArticles, setBlogArticles] = useState<BlogArticle[]>(
    initialCms.blogArticles?.length ? initialCms.blogArticles : BLOG_ARTICLES
  );
  const [contact, setContact] = useState<ClinicContactInfo>(
    initialCms.contact ?? DEFAULT_CONTACT_INFO
  );
  const [timeSlots, setTimeSlots] = useState<{ group: string; slots: string[] }[]>(
    initialCms.timeSlots?.length ? initialCms.timeSlots : DEFAULT_TIME_SLOTS
  );
  const [baseVideos, setBaseVideos] = useState<ClinicVideo[]>(() => {
    const list = initialCms.baseVideos?.length ? initialCms.baseVideos : CLINIC_VIDEOS;
    return list.map((v) => ({
      ...v,
      thumbnail:
        v.thumbnail === '/src/assets/images/clinic_building_exterior_1798022757096.jpg'
          ? CLINIC_BUILDING_IMAGE
          : v.thumbnail,
      slides: v.slides?.map((slide) =>
        slide.image === '/src/assets/images/clinic_building_exterior_1798022757096.jpg'
          ? { ...slide, image: CLINIC_BUILDING_IMAGE }
          : slide
      ),
    }));
  });
  const [customVideos, setCustomVideos] = useState<ClinicVideo[]>(() =>
    loadJson<ClinicVideo[]>(CUSTOM_VIDEOS_KEY, [])
  );

  const [appointments, setAppointments] = useState<AppointmentRecord[]>(() => {
    const existing = loadJson<AppointmentRecord[] | null>(APPOINTMENTS_KEY, null);
    if (existing && existing.length > 0) return existing;
    return buildSeedAppointments();
  });

  const [reviews, setReviews] = useState<PatientReview[]>(() =>
    loadJson<PatientReview[]>(REVIEWS_KEY, INITIAL_REVIEWS)
  );

  const [orders, setOrders] = useState<MedicineOrderRecord[]>(() =>
    loadJson<MedicineOrderRecord[]>(ORDERS_KEY, [])
  );

  const [patientLogins, setPatientLogins] = useState<PatientLoginRecord[]>(() =>
    loadJson<PatientLoginRecord[]>(PATIENT_LOGINS_KEY, [])
  );

  // Persist CMS data
  useEffect(() => {
    const payload: StoredCms = {
      homeContent,
      services,
      medicineTablets,
      syrupBottles,
      injections,
      doctors,
      nurses,
      medicalStaff,
      clinicSpaces,
      blogArticles,
      contact,
      timeSlots,
      baseVideos,
    };
    saveJson(CMS_KEY, payload);
  }, [
    homeContent,
    services,
    medicineTablets,
    syrupBottles,
    injections,
    doctors,
    nurses,
    medicalStaff,
    clinicSpaces,
    blogArticles,
    contact,
    timeSlots,
    baseVideos,
  ]);

  useEffect(() => {
    saveJson(APPOINTMENTS_KEY, appointments);
  }, [appointments]);

  useEffect(() => {
    saveJson(REVIEWS_KEY, reviews);
  }, [reviews]);

  useEffect(() => {
    saveJson(ORDERS_KEY, orders);
  }, [orders]);

  useEffect(() => {
    saveJson(PATIENT_LOGINS_KEY, patientLogins);
  }, [patientLogins]);

  useEffect(() => {
    const persistable = customVideos.filter(
      (v) =>
        v.sourceType === 'youtube' ||
        (v.sourceType === 'local' && v.localUrl?.startsWith('data:'))
    );
    saveJson(CUSTOM_VIDEOS_KEY, persistable);
  }, [customVideos]);

  const videos = useMemo(
    () => [...customVideos, ...baseVideos],
    [customVideos, baseVideos]
  );

  // Hydrate catalog & private records from Supabase when schema tables are provisioned
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const mergeById = <T extends { id: string }>(remote: T[], local: T[]): T[] => {
      const seen = new Set(remote.map((item) => item.id));
      const localOnly = local.filter((item) => !seen.has(item.id));
      return [...remote, ...localOnly];
    };

    const hydrate = async () => {
      const pub = await fetchPublicWebsiteDataFromSupabase();
      if (active && pub) {
        if (pub.homeContent) setHomeContent(pub.homeContent);
        if (pub.contact) setContact(pub.contact);
        if (pub.timeSlots?.length) setTimeSlots(pub.timeSlots);
        if (pub.doctors?.length) {
          setDoctors(
            pub.doctors.map((d) =>
              d.image === '/assets/aistudio/Distinguished_Man_in_Navy_Waistcoat_031aea52.png'
                ? { ...d, image: '/assets/aistudio/Confident_Doctor_Portrait_Cutout_51da681c.png' }
                : d
            )
          );
        }
        if (pub.nurses?.length) setNurses(pub.nurses);
        if (pub.medicalStaff?.length) setMedicalStaff(pub.medicalStaff);
        if (pub.services?.length) setServices(pub.services);
        if (pub.medicineTablets?.length) setMedicineTablets(pub.medicineTablets);
        if (pub.syrupBottles?.length) setSyrupBottles(pub.syrupBottles);
        if (pub.injections?.length) setInjections(pub.injections);
        if (pub.clinicSpaces?.length) setClinicSpaces(pub.clinicSpaces);
        if (pub.blogArticles?.length) setBlogArticles(pub.blogArticles);
        if (pub.reviews?.length) {
          setReviews((prev) => mergeById(pub.reviews!, prev));
        }
        if (pub.videos?.length) {
          const custom = pub.videos.filter(
            (v) => v.isUserAdded || v.sourceType !== 'reel'
          );
          const base = pub.videos.filter(
            (v) => !v.isUserAdded && v.sourceType === 'reel'
          );
          if (base.length) setBaseVideos(base);
          if (custom.length) setCustomVideos(custom);
        }
      }

      const priv = await fetchPrivateRecordsFromSupabase();
      if (active && priv) {
        if (priv.appointments?.length) {
          setAppointments((prev) => mergeById(priv.appointments!, prev));
        }
        if (priv.orders?.length) {
          setOrders((prev) => mergeById(priv.orders!, prev));
        }
        if (priv.patientLogins?.length) {
          setPatientLogins((prev) => {
            const seenEmails = new Set(
              priv.patientLogins!.map((p) => p.email.toLowerCase())
            );
            const localOnly = prev.filter(
              (p) => !seenEmails.has(p.email.toLowerCase())
            );
            return [...priv.patientLogins!, ...localOnly];
          });
        }
      }

      const localOrders = loadJson<MedicineOrderRecord[]>(ORDERS_KEY, []);
      if (active && localOrders.length > 0) {
        const remoteOrderIds = new Set(priv?.orders?.map((o) => o.id) ?? []);
        for (const order of localOrders) {
          if (!remoteOrderIds.has(order.id)) {
            void insertOrderToSupabase(order);
          }
        }
      }
    };

    void hydrate();

    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      void hydrate();
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Auth handlers — strictly permits only the configured clinic admin email & password
  const loginAdmin = (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!password) {
      return { ok: false, error: 'Please enter your password.' };
    }

    const emailMatches = sha256Hex(normalizedEmail) === ALLOWED_ADMIN_EMAIL_HASH;
    const passwordMatches = sha256Hex(password) === ALLOWED_ADMIN_PASSWORD_HASH;

    if (!emailMatches || !passwordMatches) {
      return {
        ok: false,
        error: 'Invalid email or password. Access denied.',
      };
    }

    const user: AdminUser = {
      name: 'Admin',
      email: 'Abdullahwev6@gmail.com',
      role: 'Super Admin',
    };
    setAdminUser(user);
    return { ok: true };
  };

  const logoutAdmin = () => {
    setAdminUser(null);
  };

  const recordPatientLogin = useCallback(
    ({
      id,
      email,
      fullName,
      phone,
      status,
      incrementCount = true,
    }: {
      id?: string;
      email: string;
      fullName?: string;
      phone?: string;
      status: PatientLoginRecord['status'];
      incrementCount?: boolean;
    }) => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail) return;
      const now = new Date().toISOString();
      const derivedName =
        fullName?.trim() ||
        normalizedEmail.split('@')[0] ||
        'Patient';

      setPatientLogins((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.email.toLowerCase() === normalizedEmail
        );
        if (existingIndex >= 0) {
          const existing = prev[existingIndex];
          const updated: PatientLoginRecord = {
            ...existing,
            id: id || existing.id,
            fullName: fullName?.trim() || existing.fullName,
            phone: phone?.trim() || existing.phone,
            status,
            loginCount: incrementCount
              ? existing.loginCount + 1
              : existing.loginCount,
            lastLoginAt: now,
          };
          const rest = prev.filter((_, idx) => idx !== existingIndex);
          return [updated, ...rest];
        }
        const created: PatientLoginRecord = {
          id: id || `pt-${Date.now()}`,
          email: email.trim(),
          fullName: derivedName,
          phone: phone?.trim() || undefined,
          status,
          loginCount: 1,
          firstSeenAt: now,
          lastLoginAt: now,
        };
        return [created, ...prev];
      });
    },
    []
  );

  // Upsert helper
  const upsertById = <T extends { id: string }>(list: T[], item: T): T[] => {
    const exists = list.some((x) => x.id === item.id);
    return exists ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list];
  };

  const value: ClinicDataContextValue = {
    adminUser,
    loginAdmin,
    logoutAdmin,

    homeContent,
    services,
    medicineTablets,
    syrupBottles,
    injections,
    doctors,
    nurses,
    medicalStaff,
    clinicSpaces,
    clinicFacilities: CLINIC_FACILITIES,
    blogArticles,
    reviews,
    appointments,
    orders,
    patientLogins,
    videos,
    contact,
    timeSlots,

    updateHomeContent: (patch) => {
      const next = { ...homeContent, ...patch };
      setHomeContent(next);
      void syncHomeContentToSupabase(next);
    },

    bookAppointment: (payload) => {
      const record: AppointmentRecord = {
        ...payload,
        id: `CRL-${Math.floor(10000 + Math.random() * 90000)}`,
        createdAt: new Date().toISOString(),
        status: 'Pending',
      };
      setAppointments((prev) => [record, ...prev]);
      void insertAppointmentToSupabase(record);
      return record;
    },
    addAdminAppointment: (payload) => {
      const record: AppointmentRecord = {
        ...payload,
        id: `CRL-${Math.floor(10000 + Math.random() * 90000)}`,
        createdAt: new Date().toISOString(),
      };
      setAppointments((prev) => [record, ...prev]);
      void insertAppointmentToSupabase(record);
      return record;
    },
    updateAppointmentStatus: (id, status) => {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
      void syncAppointmentUpdateToSupabase(id, { status });
    },
    rescheduleAppointment: (id, date, time) => {
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === id ? { ...a, date, time, status: 'Confirmed' } : a
        )
      );
      void syncAppointmentUpdateToSupabase(id, {
        appointment_date: date,
        appointment_time: time,
        status: 'Confirmed',
      });
    },
    deleteAppointment: (id) => {
      setAppointments((prev) => prev.filter((a) => a.id !== id));
      void syncDeleteByIdToSupabase('appointments', id);
    },

    addReview: (payload) => {
      const parts = payload.patientName.trim().split(/\s+/);
      const initials =
        parts
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase() || '')
          .join('') || 'PT';
      const formattedDate = new Date().toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      });
      const newReview: PatientReview = {
        ...payload,
        id: `rev-${Date.now()}`,
        initials,
        date: formattedDate,
      };
      setReviews((prev) => [newReview, ...prev]);
      void insertReviewToSupabase(newReview);
    },
    toggleReviewHidden: (id) => {
      const target = reviews.find((r) => r.id === id);
      const nextHidden = !target?.hidden;
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, hidden: !r.hidden } : r))
      );
      void syncToggleHiddenToSupabase('patient_reviews', id, nextHidden);
    },
    deleteReview: (id) => {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      void syncDeleteByIdToSupabase('patient_reviews', id);
    },

    upsertService: (service) => {
      setServices((prev) => upsertById(prev, service));
      void syncServiceToSupabase(service);
    },
    toggleServiceHidden: (id) => {
      const target = services.find((s) => s.id === id);
      const nextHidden = !target?.hidden;
      setServices((prev) =>
        prev.map((s) => (s.id === id ? { ...s, hidden: !s.hidden } : s))
      );
      void syncToggleHiddenToSupabase('services', id, nextHidden);
    },
    deleteService: (id) => {
      setServices((prev) => prev.filter((s) => s.id !== id));
      void syncDeleteByIdToSupabase('services', id);
    },

    upsertTablet: (item) => {
      setMedicineTablets((prev) => upsertById(prev, item));
      void syncTabletToSupabase(item);
    },
    toggleTabletHidden: (id) => {
      const target = medicineTablets.find((m) => m.id === id);
      const nextHidden = !target?.hidden;
      setMedicineTablets((prev) =>
        prev.map((m) => (m.id === id ? { ...m, hidden: !m.hidden } : m))
      );
      void syncToggleHiddenToSupabase('medicine_tablets', id, nextHidden);
    },
    deleteTablet: (id) => {
      setMedicineTablets((prev) => prev.filter((m) => m.id !== id));
      void syncDeleteByIdToSupabase('medicine_tablets', id);
    },

    upsertSyrup: (item) => {
      setSyrupBottles((prev) => upsertById(prev, item));
      void syncSyrupToSupabase(item);
    },
    toggleSyrupHidden: (id) => {
      const target = syrupBottles.find((s) => s.id === id);
      const nextHidden = !target?.hidden;
      setSyrupBottles((prev) =>
        prev.map((s) => (s.id === id ? { ...s, hidden: !s.hidden } : s))
      );
      void syncToggleHiddenToSupabase('syrup_bottles', id, nextHidden);
    },
    deleteSyrup: (id) => {
      setSyrupBottles((prev) => prev.filter((s) => s.id !== id));
      void syncDeleteByIdToSupabase('syrup_bottles', id);
    },

    upsertInjection: (item) => {
      setInjections((prev) => upsertById(prev, item));
      void syncInjectionToSupabase(item);
    },
    toggleInjectionHidden: (id) => {
      const target = injections.find((i) => i.id === id);
      const nextHidden = !target?.hidden;
      setInjections((prev) =>
        prev.map((i) => (i.id === id ? { ...i, hidden: !i.hidden } : i))
      );
      void syncToggleHiddenToSupabase('injections', id, nextHidden);
    },
    deleteInjection: (id) => {
      setInjections((prev) => prev.filter((i) => i.id !== id));
      void syncDeleteByIdToSupabase('injections', id);
    },

    addOrder: (order) => {
      setOrders((prev) => [order, ...prev]);
      void insertOrderToSupabase(order);
    },
    updateOrderStatus: (id, status) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status } : o))
      );
      void syncOrderUpdateToSupabase(id, { status });
    },
    deleteOrder: (id) => {
      setOrders((prev) => prev.filter((o) => o.id !== id));
      void syncDeleteByIdToSupabase('medicine_orders', id);
    },

    recordPatientLogin,
    deletePatientLogin: (id) => {
      const target = patientLogins.find((item) => item.id === id);
      setPatientLogins((prev) => prev.filter((item) => item.id !== id));
      void syncDeletePatientLoginToSupabase(target?.email ?? id);
    },

    upsertDoctor: (doc) => {
      setDoctors((prev) => upsertById(prev, doc));
      void syncDoctorToSupabase(doc);
    },
    deleteDoctor: (id) => {
      setDoctors((prev) => prev.filter((d) => d.id !== id));
      void syncDeleteByIdToSupabase('doctors', id);
    },
    upsertNurse: (member) => {
      setNurses((prev) => upsertById(prev, member));
      void syncStaffToSupabase(member, 'nurse');
    },
    deleteNurse: (id) => {
      setNurses((prev) => prev.filter((n) => n.id !== id));
      void syncDeleteByIdToSupabase('staff_members', id);
    },
    upsertMedicalStaff: (member) => {
      setMedicalStaff((prev) => upsertById(prev, member));
      void syncStaffToSupabase(member, 'medical_staff');
    },
    deleteMedicalStaff: (id) => {
      setMedicalStaff((prev) => prev.filter((m) => m.id !== id));
      void syncDeleteByIdToSupabase('staff_members', id);
    },

    upsertClinicSpace: (space) => {
      setClinicSpaces((prev) => upsertById(prev, space));
      void syncClinicSpaceToSupabase(space);
    },
    toggleClinicSpaceHidden: (id) => {
      const target = clinicSpaces.find((c) => c.id === id);
      const nextHidden = !target?.hidden;
      setClinicSpaces((prev) =>
        prev.map((c) => (c.id === id ? { ...c, hidden: !c.hidden } : c))
      );
      void syncToggleHiddenToSupabase('clinic_spaces', id, nextHidden);
    },
    deleteClinicSpace: (id) => {
      setClinicSpaces((prev) => prev.filter((c) => c.id !== id));
      void syncDeleteByIdToSupabase('clinic_spaces', id);
    },

    updateTimeSlots: (groups) => {
      setTimeSlots(groups);
      void syncContactToSupabase(contact, groups);
    },
    addHoliday: (holiday) => {
      const nextContact: ClinicContactInfo = {
        ...contact,
        holidays: [...contact.holidays, { ...holiday, id: `hol-${Date.now()}` }],
      };
      setContact(nextContact);
      void syncContactToSupabase(nextContact, timeSlots);
    },
    deleteHoliday: (id) => {
      const nextContact: ClinicContactInfo = {
        ...contact,
        holidays: contact.holidays.filter((h) => h.id !== id),
      };
      setContact(nextContact);
      void syncContactToSupabase(nextContact, timeSlots);
    },

    upsertBlogArticle: (article) => {
      setBlogArticles((prev) => upsertById(prev, article));
      void syncBlogArticleToSupabase(article);
    },
    toggleBlogHidden: (id) => {
      const target = blogArticles.find((b) => b.id === id);
      const nextHidden = !target?.hidden;
      setBlogArticles((prev) =>
        prev.map((b) => (b.id === id ? { ...b, hidden: !b.hidden } : b))
      );
      void syncToggleHiddenToSupabase('blog_articles', id, nextHidden);
    },
    deleteBlogArticle: (id) => {
      setBlogArticles((prev) => prev.filter((b) => b.id !== id));
      void syncDeleteByIdToSupabase('blog_articles', id);
    },

    addVideo: (video) => {
      if (video.isUserAdded || video.sourceType !== 'reel') {
        setCustomVideos((prev) => [video, ...prev]);
      } else {
        setBaseVideos((prev) => [video, ...prev]);
      }
      void syncVideoToSupabase(video);
    },
    upsertVideo: (video) => {
      if (customVideos.some((v) => v.id === video.id)) {
        setCustomVideos((prev) => prev.map((v) => (v.id === video.id ? video : v)));
      } else if (baseVideos.some((v) => v.id === video.id)) {
        setBaseVideos((prev) => prev.map((v) => (v.id === video.id ? video : v)));
      } else {
        setCustomVideos((prev) => [video, ...prev]);
      }
      void syncVideoToSupabase(video);
    },
    toggleVideoHidden: (id) => {
      const target = videos.find((v) => v.id === id);
      const nextHidden = !target?.hidden;
      setCustomVideos((prev) =>
        prev.map((v) => (v.id === id ? { ...v, hidden: !v.hidden } : v))
      );
      setBaseVideos((prev) =>
        prev.map((v) => (v.id === id ? { ...v, hidden: !v.hidden } : v))
      );
      void syncToggleHiddenToSupabase('clinic_videos', id, nextHidden);
    },
    deleteVideo: (id) => {
      setCustomVideos((prev) => prev.filter((v) => v.id !== id));
      setBaseVideos((prev) => prev.filter((v) => v.id !== id));
      void syncDeleteByIdToSupabase('clinic_videos', id);
    },

    updateContact: (patch) => {
      const next: ClinicContactInfo = { ...contact, ...patch };
      if (patch.phoneDisplay !== undefined) {
        const digits = patch.phoneDisplay.replace(/[^\d+]/g, '');
        next.phoneHref = `tel:${digits}`;
      }
      setContact(next);
      void syncContactToSupabase(next, timeSlots);
    },

    resetAllDemoData: () => {
      setHomeContent(DEFAULT_HOME_CONTENT);
      setServices(SERVICES);
      setMedicineTablets(MEDICINE_TABLETS);
      setSyrupBottles(SYRUP_BOTTLES);
      setInjections(INJECTIONS);
      setDoctors(DOCTORS);
      setNurses(NURSES);
      setMedicalStaff(MEDICAL_STAFF);
      setClinicSpaces(CLINIC_SPACES);
      setBlogArticles(BLOG_ARTICLES);
      setContact(DEFAULT_CONTACT_INFO);
      setTimeSlots(DEFAULT_TIME_SLOTS);
      setBaseVideos(CLINIC_VIDEOS);
      setCustomVideos([]);
      setReviews(INITIAL_REVIEWS);
      setAppointments(buildSeedAppointments());
      setOrders([]);
    },
  };

  return (
    <ClinicDataContext.Provider value={value}>
      {children}
    </ClinicDataContext.Provider>
  );
}

export function useClinicData(): ClinicDataContextValue {
  const ctx = useContext(ClinicDataContext);
  if (!ctx) {
    throw new Error('useClinicData must be used inside ClinicDataProvider');
  }
  return ctx;
}
