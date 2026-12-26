import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Baby,
  Bone,
  Brain,
  Check,
  ClipboardPlus,
  Clock,
  Droplets,
  Ear,
  Eye,
  HeartHandshake,
  HeartPulse,
  Home,
  MessageCircle,
  Microscope,
  Pill,
  ScanLine,
  ShoppingBag,
  Smile,
  Sparkles,
  Star,
  Stethoscope,
  Video,
} from 'lucide-react';
import { useClinicData } from '../context/ClinicDataContext';
import { SafeImage } from '../components/SafeImage';
import { OrderMedicineModal } from '../components/OrderMedicineModal';
import type { PageId, PharmacyProduct } from '../types';

interface ServicesPageProps {
  onNavigate: (page: PageId, options?: { doctorId?: string; serviceId?: string }) => void;
  launchService?: { serviceId: string; nonce: number } | null;
}

interface ServiceTile {
  id: string;
  title: string;
  icon: typeof Stethoscope;
  group: 'main' | 'specialty';
  linkedServiceId: string;
  recommendedDoctorId: string;
  duration: string;
  fee: string;
  description: string;
  included: string[];
}

const SERVICE_TILES: ServiceTile[] = [
  // Row 1: 6 Core Clinic Services
  {
    id: 'general-checkup',
    title: 'General Checkup',
    icon: Stethoscope,
    group: 'main',
    linkedServiceId: 'general-checkup',
    recommendedDoctorId: 'dr-bilal-hussain',
    duration: '30 mins',
    fee: 'PKR 2,000',
    description:
      'Complete head-to-toe physical exams, vitals monitoring, and preventive wellness planning for adults and seniors.',
    included: [
      'Full physical & vitals assessment',
      'Blood pressure, pulse & BMI screening',
      'Chronic condition & medication review',
      'Written wellness plan & follow-up notes',
    ],
  },
  {
    id: 'heart-checkup',
    title: 'Heart Checkup',
    icon: HeartPulse,
    group: 'main',
    linkedServiceId: 'heart-checkup',
    recommendedDoctorId: 'dr-sara-khan',
    duration: '45 mins',
    fee: 'PKR 3,500',
    description:
      'Preventive and diagnostic cardiology led by Dr. Saleem Tabani with 12-lead digital resting ECG and Doppler echocardiography.',
    included: [
      '12-lead digital resting ECG',
      'Cardiologist consultation & risk scoring',
      'Lipid & blood pressure assessment',
      'Personalized diet & cardiac fitness roadmap',
    ],
  },
  {
    id: 'child-healthcare',
    title: 'Child Healthcare',
    icon: Baby,
    group: 'main',
    linkedServiceId: 'child-healthcare',
    recommendedDoctorId: 'dr-omar-siddiqui',
    duration: '30 mins',
    fee: 'PKR 2,500',
    description:
      'Gentle newborn visits, growth tracking, immunizations, and sick-child care in a calm family-friendly suite.',
    included: [
      'Height, weight & milestone charting',
      'WHO-aligned vaccination guidance',
      'Fever, cough & allergy treatment',
      'Parent nutrition & sleep consultation',
    ],
  },
  {
    id: 'skin-treatment',
    title: 'Skin Treatment',
    icon: Sparkles,
    group: 'main',
    linkedServiceId: 'skin-treatment',
    recommendedDoctorId: 'dr-ayesha-malik',
    duration: '25 mins',
    fee: 'PKR 2,800',
    description:
      'Evidence-based dermatology for acne, eczema, allergies, pigmentation, and gentle scalp or hair care.',
    included: [
      'Close dermatoscopic skin & scalp exam',
      'Allergy, acne & eczema diagnosis',
      'Custom climate-friendly skincare regimen',
      'Safe medical prescriptions & review plan',
    ],
  },
  {
    id: 'blood-tests',
    title: 'Blood Tests',
    icon: Microscope,
    group: 'main',
    linkedServiceId: 'blood-tests',
    recommendedDoctorId: 'dr-bilal-hussain',
    duration: '15 mins',
    fee: 'From PKR 950',
    description:
      'Accurate in-house pathology lab offering CBC, diabetes, thyroid, vitamin, and full lipid panels with same-day PDF reports.',
    included: [
      'CBC, HbA1c, fasting glucose & lipid profiles',
      'Thyroid (TSH, T3, T4) & Vitamin D / B12',
      'Same-day digital PDF report delivery',
      'Hygienic single-use painless collection',
    ],
  },
  {
    id: 'online-consultation',
    title: 'Online Consultation',
    icon: Video,
    group: 'main',
    linkedServiceId: 'online-consultation',
    recommendedDoctorId: 'dr-sara-khan',
    duration: '20 mins',
    fee: 'PKR 1,800',
    description:
      'Private HD video consultations with our doctors from home, complete with signed digital prescriptions.',
    included: [
      'Private encrypted video appointment',
      'Digital lab report & scan review',
      'Instant signed e-prescription PDF',
      '48-hour follow-up message support',
    ],
  },

  // Row 2: Specialty Clinics
  {
    id: 'womens-health',
    title: 'Women’s Health',
    icon: HeartHandshake,
    group: 'specialty',
    linkedServiceId: 'general-checkup',
    recommendedDoctorId: 'dr-sara-khan',
    duration: '35 mins',
    fee: 'PKR 2,800',
    description:
      'Compassionate preventive screenings, hormonal health reviews, iron & bone wellness, and tailored lifestyle support for women.',
    included: [
      'Comprehensive preventive consultation',
      'Thyroid, iron & bone health review',
      'Heart & metabolic risk guidance',
      'Private follow-up care plan',
    ],
  },
  {
    id: 'orthopedic-care',
    title: 'Orthopedic Care',
    icon: Bone,
    group: 'specialty',
    linkedServiceId: 'general-checkup',
    recommendedDoctorId: 'dr-bilal-hussain',
    duration: '30 mins',
    fee: 'PKR 2,800',
    description:
      'Diagnosis and non-surgical recovery plans for joint stiffness, knee pain, sports injuries, and posture-related back discomfort.',
    included: [
      'Joint mobility & pain assessment',
      'Posture & ergonomic guidance',
      'Imaging referral & review',
      'Structured recovery plan',
    ],
  },
  {
    id: 'eye-care',
    title: 'Eye Care',
    icon: Eye,
    group: 'specialty',
    linkedServiceId: 'general-checkup',
    recommendedDoctorId: 'dr-bilal-hussain',
    duration: '25 mins',
    fee: 'PKR 2,200',
    description:
      'Routine vision screening, digital eye-strain relief, dry eye care, and diabetic retinal monitoring referrals.',
    included: [
      'Basic visual acuity screening',
      'Dry eye & allergy relief care',
      'Digital screen fatigue guidance',
      'Specialist referral if needed',
    ],
  },
  {
    id: 'ent-care',
    title: 'ENT Care',
    icon: Ear,
    group: 'specialty',
    linkedServiceId: 'general-checkup',
    recommendedDoctorId: 'dr-omar-siddiqui',
    duration: '25 mins',
    fee: 'PKR 2,400',
    description:
      'Gentle evaluation for seasonal sinus pressure, ear infections, sore throats, allergies, and hearing checks for adults and children.',
    included: [
      'Ear, nose & throat visual exam',
      'Sinus & seasonal allergy care',
      'Pediatric ear checkups',
      'Clear recovery instructions',
    ],
  },
  {
    id: 'dental-care',
    title: 'Dental Care',
    icon: Smile,
    group: 'specialty',
    linkedServiceId: 'general-checkup',
    recommendedDoctorId: 'dr-bilal-hussain',
    duration: '30 mins',
    fee: 'PKR 2,500',
    description:
      'Preventive oral health checkups, gum care consultations, pediatric dental guidance, and tooth sensitivity planning.',
    included: [
      'Preventive oral hygiene exam',
      'Gum health & sensitivity review',
      'Children’s dental habits coaching',
      'Clear next-step treatment plan',
    ],
  },
  {
    id: 'physiotherapy',
    title: 'Physiotherapy',
    icon: Activity,
    group: 'specialty',
    linkedServiceId: 'general-checkup',
    recommendedDoctorId: 'dr-bilal-hussain',
    duration: '40 mins',
    fee: 'PKR 2,600',
    description:
      'Guided movement therapy to restore strength, reduce neck or lower-back tension, and speed up post-injury rehabilitation.',
    included: [
      'Mobility & flexibility evaluation',
      'Custom home exercise program',
      'Ergonomic desk & sleep advice',
      'Progress tracking follow-ups',
    ],
  },

  // Row 3: Diagnostics & Wellness
  {
    id: 'digital-xray',
    title: 'Digital Diagnostics',
    icon: ScanLine,
    group: 'specialty',
    linkedServiceId: 'blood-tests',
    recommendedDoctorId: 'dr-bilal-hussain',
    duration: '20 mins',
    fee: 'From PKR 1,500',
    description:
      'Low-radiation digital imaging coordination, ECG tracings, and fast doctor-reviewed diagnostic summaries.',
    included: [
      'Digital ECG & basic scans',
      'Fast report turnaround',
      'Physician-reviewed interpretation',
      'Secure digital record copy',
    ],
  },
  {
    id: 'mental-wellness',
    title: 'Mental Wellness',
    icon: Brain,
    group: 'specialty',
    linkedServiceId: 'online-consultation',
    recommendedDoctorId: 'dr-sara-khan',
    duration: '45 mins',
    fee: 'PKR 3,000',
    description:
      'Supportive, confidential conversations for stress, sleep difficulties, burnout, and emotional resilience.',
    included: [
      'Private judgment-free session',
      'Sleep & stress hygiene roadmap',
      'In-person or online video option',
      'Ongoing follow-up check-ins',
    ],
  },
  {
    id: 'diabetes-care',
    title: 'Diabetes Care',
    icon: Droplets,
    group: 'specialty',
    linkedServiceId: 'blood-tests',
    recommendedDoctorId: 'dr-bilal-hussain',
    duration: '30 mins',
    fee: 'PKR 2,500',
    description:
      'Ongoing glucose management combining HbA1c lab monitoring, nutrition planning, and heart-risk protection.',
    included: [
      'HbA1c & fasting glucose review',
      'Practical meal & activity plan',
      'Medication titration guidance',
      'Annual foot & eye check reminders',
    ],
  },
  {
    id: 'preventive-checkup',
    title: 'Preventive Checkup',
    icon: ClipboardPlus,
    group: 'main',
    linkedServiceId: 'general-checkup',
    recommendedDoctorId: 'dr-sara-khan',
    duration: '60 mins',
    fee: 'PKR 5,500',
    description:
      'All-in-one annual health package pairing a doctor consultation, heart ECG, and essential blood panels.',
    included: [
      'Full physical & heart ECG',
      'CBC, lipid, glucose & thyroid panel',
      'Same-day result review session',
      'Annual personalized health summary',
    ],
  },
];

interface ProductWithMeta extends PharmacyProduct {
  description: string;
  rating: string;
  reviews: number;
}

const SERVICE_MEDICINE_MAP: Record<string, string[]> = {
  'general-checkup': ['med-paracetamol', 'syrup-cough', 'med-omeprazole', 'inj-vitamin-b12'],
  'heart-checkup': ['med-cardio-bp', 'med-bcomplex', 'inj-saline-iv', 'med-vitamin-d3'],
  'child-healthcare': ['syrup-pediatric-fever', 'syrup-multivitamin', 'syrup-allergy', 'inj-vaccine'],
  'skin-treatment': ['med-allergy-cetirizine', 'syrup-allergy', 'med-vitamin-d3', 'med-bcomplex'],
  'blood-tests': ['syrup-iron-tonic', 'med-vitamin-d3', 'inj-vitamin-b12', 'med-bcomplex'],
  'online-consultation': ['med-paracetamol', 'med-omeprazole', 'syrup-cough', 'syrup-antacid'],
  'womens-health': ['syrup-iron-tonic', 'med-vitamin-d3', 'med-bcomplex', 'inj-vitamin-b12'],
  'orthopedic-care': ['inj-sterile-pain', 'med-paracetamol', 'med-vitamin-d3', 'inj-ampoules'],
  'eye-care': ['med-allergy-cetirizine', 'syrup-allergy', 'med-vitamin-d3', 'med-paracetamol'],
  'ent-care': ['syrup-cough', 'syrup-allergy', 'inj-antibiotic', 'med-paracetamol'],
  'dental-care': ['med-paracetamol', 'inj-sterile-pain', 'inj-antibiotic', 'syrup-antacid'],
  physiotherapy: ['inj-sterile-pain', 'med-bcomplex', 'med-vitamin-d3', 'inj-ampoules'],
  'digital-xray': ['inj-ampoules', 'inj-saline-iv', 'inj-sterile-pain', 'med-paracetamol'],
  'mental-wellness': ['med-bcomplex', 'med-vitamin-d3', 'inj-vitamin-b12', 'syrup-iron-tonic'],
  'diabetes-care': ['inj-saline-iv', 'med-cardio-bp', 'med-bcomplex', 'inj-vitamin-b12'],
  'preventive-checkup': ['med-vitamin-d3', 'syrup-multivitamin', 'inj-vaccine', 'med-bcomplex'],
};

export function ServicesPage({ onNavigate, launchService }: ServicesPageProps) {
  const {
    contact: CLINIC_CONTACT,
    doctors: DOCTORS,
    services: SERVICES,
    medicineTablets,
    syrupBottles,
    injections,
    addOrder,
  } = useClinicData();
  const [activeTab, setActiveTab] = useState<'all' | 'core'>('all');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeViewTile, setActiveViewTile] = useState<ServiceTile | null>(null);
  const [splashTile, setSplashTile] = useState<ServiceTile | null>(null);
  const [switchingCategory, setSwitchingCategory] = useState(false);
  const [orderProduct, setOrderProduct] = useState<PharmacyProduct | null>(null);

  const splashTimerRef = useRef<number | null>(null);
  const switchTimerRef = useRef<number | null>(null);
  const lastLaunchNonceRef = useRef<number | null>(null);

  // Build live pharmacy catalog synced with Admin edits/hide/delete
  const allProducts: ProductWithMeta[] = [
    ...medicineTablets
      .filter((m) => !m.hidden)
      .map((m, idx) => ({
        id: m.id,
        name: m.name,
        kind: 'Tablet' as const,
        subtitle: `${m.strength} · ${m.packSize}`,
        price: m.price,
        image: m.image,
        prescription: m.prescription,
        description: m.usage,
        rating: (4.7 + (idx % 3) * 0.1).toFixed(1),
        reviews: 120 + idx * 43,
      })),
    ...syrupBottles
      .filter((s) => !s.hidden)
      .map((s, idx) => ({
        id: s.id,
        name: s.name,
        kind: 'Syrup' as const,
        subtitle: `${s.volume} · ${s.flavor} flavor`,
        price: s.price,
        image: s.image,
        prescription: s.prescription,
        description: s.dosageNote,
        rating: (4.8 + (idx % 2) * 0.1).toFixed(1),
        reviews: 88 + idx * 37,
      })),
    ...injections
      .filter((inj) => !inj.hidden)
      .map((inj, idx) => ({
        id: inj.id,
        name: inj.name,
        kind: 'Injection' as const,
        subtitle: `${inj.route} · ${inj.packSize}`,
        price: inj.price,
        image: inj.image,
        prescription: inj.prescription,
        description: inj.usage,
        rating: (4.8 + (idx % 2) * 0.1).toFixed(1),
        reviews: 54 + idx * 29,
      })),
  ];

  const getMedicinesForService = (serviceId: string): ProductWithMeta[] => {
    const ids = SERVICE_MEDICINE_MAP[serviceId] ?? [
      'med-paracetamol',
      'syrup-cough',
      'med-omeprazole',
      'inj-vitamin-b12',
    ];
    const matched = ids
      .map((id) => allProducts.find((p) => p.id === id))
      .filter((p): p is ProductWithMeta => Boolean(p));
    return matched.length > 0 ? matched : allProducts.slice(0, 4);
  };

  // Merge static tile icons with live Admin service edits & newly added services
  const hiddenIds = new Set(SERVICES.filter((s) => s.hidden).map((s) => s.id));
  const syncedStaticTiles: ServiceTile[] = SERVICE_TILES.filter(
    (tile) => !hiddenIds.has(tile.id)
  ).map((tile) => {
    const live = SERVICES.find((s) => s.id === tile.id);
    if (!live) return tile;
    return {
      ...tile,
      title: live.title,
      fee: live.fee,
      duration: live.duration,
      description: live.shortDescription,
      recommendedDoctorId: live.recommendedDoctorId,
      included: live.included.length > 0 ? live.included : tile.included,
    };
  });

  const extraAdminTiles: ServiceTile[] = SERVICES.filter(
    (s) => !s.hidden && !SERVICE_TILES.some((t) => t.id === s.id)
  ).map((s) => ({
    id: s.id,
    title: s.title,
    icon: Stethoscope,
    group: 'main',
    linkedServiceId: s.id,
    recommendedDoctorId: s.recommendedDoctorId,
    duration: s.duration,
    fee: s.fee,
    description: s.shortDescription,
    included: s.included,
  }));

  const mergedTiles = [...extraAdminTiles, ...syncedStaticTiles];

  useEffect(() => {
    return () => {
      if (splashTimerRef.current !== null) window.clearTimeout(splashTimerRef.current);
      if (switchTimerRef.current !== null) window.clearTimeout(switchTimerRef.current);
    };
  }, []);

  const triggerServiceSplash = (tile: ServiceTile) => {
    if (splashTimerRef.current !== null) window.clearTimeout(splashTimerRef.current);
    setHoveredId(null);
    setSplashTile(tile);
    splashTimerRef.current = window.setTimeout(() => {
      setActiveViewTile(tile);
      setSplashTile(null);
      splashTimerRef.current = null;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1050);
  };

  // Support launching directly from a Home page Popular Service icon click
  useEffect(() => {
    if (!launchService || launchService.nonce === lastLaunchNonceRef.current) return;
    lastLaunchNonceRef.current = launchService.nonce;
    const match = mergedTiles.find((t) => t.id === launchService.serviceId);
    if (match) {
      triggerServiceSplash(match);
    }
  }, [launchService]);

  const handleCategoryTabSwitch = (tile: ServiceTile) => {
    if (tile.id === activeViewTile?.id) return;
    if (switchTimerRef.current !== null) window.clearTimeout(switchTimerRef.current);
    setSwitchingCategory(true);
    setActiveViewTile(tile);
    switchTimerRef.current = window.setTimeout(() => {
      setSwitchingCategory(false);
      switchTimerRef.current = null;
    }, 240);
  };

  const buildWhatsAppLink = (itemName: string) =>
    `https://wa.me/${CLINIC_CONTACT.whatsappNumber}?text=${encodeURIComponent(
      `Hello Dr. Saleem Tabani Clinic, I would like to ask about: ${itemName}`
    )}`;

  const visibleTiles =
    activeTab === 'all'
      ? mergedTiles
      : mergedTiles.filter((tile) => SERVICES.some((core) => core.id === tile.id));

  // ===== FULL-SCREEN DEEP FOREST GREEN LOADING SPLASH (matches reference video) =====
  const renderLoadingSplash = () => {
    if (!splashTile) return null;
    const SplashIcon = splashTile.icon;

    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed inset-0 z-[80] flex flex-col items-center justify-center px-6 bg-gradient-to-br from-[#0F2017] via-[#1D3729] to-[#2B513B] text-white"
      >
        {/* Subtle decorative radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute w-[420px] h-[420px] rounded-full bg-[#8FA897]/15 blur-3xl"
        />

        {/* Centered White Circle with Pulsing Sage Ring & Service Icon */}
        <div className="relative flex items-center justify-center mb-8">
          <span
            aria-hidden="true"
            className="absolute w-32 h-32 rounded-full border-2 border-[#B9D0C0]/60 splash-ring-pulse"
          />
          <span
            aria-hidden="true"
            className="w-26 h-26 rounded-full bg-[#DCE9DF]/25 flex items-center justify-center"
          >
            <span className="w-22 h-22 rounded-full bg-white text-[#1D3729] flex items-center justify-center shadow-[0_18px_45px_rgba(0,0,0,0.3)]">
              <SplashIcon className="w-10 h-10" strokeWidth={1.6} />
            </span>
          </span>
        </div>

        {/* Service Title & Subtitle */}
        <h2 className="relative text-[clamp(1.85rem,3.6vw,2.6rem)] font-bold tracking-[-0.03em] text-center mb-2">
          {splashTile.title}
        </h2>
        <p className="relative text-[12px] sm:text-[13px] font-semibold tracking-[0.2em] uppercase text-[#C7DBD0] mb-8 text-center">
          Dr. Saleem Tabani Clinic · Medicines & Care
        </p>

        {/* Smooth Horizontal Progress Bar */}
        <div className="relative w-56 sm:w-64 h-1.5 rounded-full bg-white/18 overflow-hidden">
          <div className="h-full rounded-full bg-[#CFE0D4] splash-progress-fill" />
        </div>
      </div>
    );
  };

  // ===== DEDICATED SERVICE & MEDICINES VIEW (matches reference video 00:05–00:10) =====
  if (activeViewTile) {
    const ActiveIcon = activeViewTile.icon;
    const categoryTabs = mergedTiles.filter((t) =>
      activeViewTile.group === 'main' ? t.group === 'main' : t.group === 'specialty'
    ).slice(0, 8);
    const activeMedicines = getMedicinesForService(activeViewTile.id);
    const activeDoctor = DOCTORS.find((d) => d.id === activeViewTile.recommendedDoctorId);

    return (
      <div className="min-h-[80vh] bg-[#F6F7F4] pb-16">
        {renderLoadingSplash()}

        {/* Top Back Navigation & Breadcrumb Strip */}
        <div className="bg-white border-b border-[#E3E9E4]">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveViewTile(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#1D3729] hover:text-[#2A4D3A] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Services</span>
            </button>

            <nav aria-label="Breadcrumb" className="hidden sm:block text-[13px] text-[#717F77]">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="hover:text-[#1D3729] cursor-pointer"
              >
                Home
              </button>
              <span className="mx-2">/</span>
              <button
                type="button"
                onClick={() => setActiveViewTile(null)}
                className="hover:text-[#1D3729] cursor-pointer"
              >
                Services
              </button>
              <span className="mx-2">/</span>
              <span className="font-semibold text-[#1D3729]">{activeViewTile.title}</span>
            </nav>
          </div>
        </div>

        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 pt-6 sm:pt-8">
          {/* Clean White Category Hero Card (exact video layout in Green & White) */}
          <section
            key={activeViewTile.id}
            className="service-view-fade rounded-[26px] sm:rounded-[28px] bg-white border border-[#E2E8E3] p-5 sm:p-9 shadow-[0_18px_40px_-24px_rgba(21,39,29,0.14)] mb-7 sm:mb-8"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5 max-w-3xl">
                <div className="w-14 h-14 sm:w-18 sm:h-18 rounded-[18px] sm:rounded-[22px] bg-[#E8F0EA] text-[#1D3729] flex items-center justify-center shrink-0">
                  <ActiveIcon className="w-7 h-7 sm:w-9 sm:h-9" strokeWidth={1.55} />
                </div>

                <div>
                  <p className="text-[11.5px] font-bold tracking-[0.14em] uppercase text-[#6F8877] mb-1.5">
                    Clinic Service & Pharmacy
                  </p>
                  <h1 className="text-[clamp(1.65rem,3vw,2.5rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#0F1813] mb-2">
                    {activeViewTile.title}
                  </h1>
                  <p className="text-[14.5px] sm:text-[15px] leading-[1.6] text-[#526158] mb-4 max-w-2xl">
                    {activeViewTile.description}
                  </p>

                  {/* 3 Clean Highlight Checks Row */}
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-[#35463C]">
                    {activeViewTile.included.slice(0, 3).map((item) => (
                      <span key={item} className="inline-flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-[#1D3729] shrink-0" />
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0 border-[#EDF1EE]">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[13px] text-[#526158] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#1D3729]" />
                    {activeViewTile.duration}
                  </span>
                  <span>·</span>
                  <span className="font-bold text-[#1D3729]">{activeViewTile.fee}</span>
                </div>
                {activeDoctor && (
                  <p className="text-[12.5px] text-[#6F7D74]">
                    Lead Doctor:{' '}
                    <span className="font-semibold text-[#0F1813]">{activeDoctor.name}</span>
                  </p>
                )}
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('appointments', {
                      serviceId: activeViewTile.linkedServiceId,
                      doctorId: activeViewTile.recommendedDoctorId,
                    })
                  }
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Book Consultation</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>

          {/* Horizontal Category Switcher Tabs (matches video 00:08–00:10) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-7 no-scrollbar">
            {categoryTabs.map((tab) => {
              const isSelected = tab.id === activeViewTile.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleCategoryTabSwitch(tab)}
                  className={`px-4 py-2.5 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer border ${
                    isSelected
                      ? 'bg-[#1D3729] text-white border-[#1D3729] shadow-[0_8px_18px_-8px_rgba(29,55,41,0.5)]'
                      : 'bg-white text-[#35463C] border-[#DCE3DD] hover:border-[#8FA897] hover:text-[#1D3729]'
                  }`}
                >
                  {tab.title}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onNavigate('medicines')}
              className="px-4 py-2.5 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 bg-[#E3ECE5] hover:bg-[#D4E2D7] text-[#1D3729] transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <Pill className="w-3.5 h-3.5" />
              <span>All Pharmacy</span>
            </button>
          </div>

          {/* 4-Column Medicines Grid with Real Product Photos (matches video layout in Green & White) */}
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 transition-opacity duration-200 ${
              switchingCategory ? 'opacity-40' : 'opacity-100 service-view-fade'
            }`}
          >
            {activeMedicines.map((med) => (
              <article
                key={med.id}
                className="group flex flex-col bg-white rounded-[24px] border border-[#E2E8E3] overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_38px_-20px_rgba(21,39,29,0.2)]"
              >
                {/* Studio Product Image */}
                <div className="relative aspect-[4/3] w-full bg-[#E8EFE9] overflow-hidden">
                  <SafeImage
                    src={med.image}
                    alt={`${med.name} ${med.kind}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    fallbackTitle={med.name}
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#1D3729] text-white text-[11px] font-bold shadow-sm">
                    {med.kind}
                  </span>
                </div>

                {/* Product Body */}
                <div className="p-5 flex flex-col flex-1">
                  <h2 className="text-[16px] font-bold text-[#0F1813] leading-snug mb-1">
                    {med.name}
                  </h2>
                  <p className="text-[13px] leading-[1.5] text-[#526158] mb-3 line-clamp-2 flex-1">
                    {med.description}
                  </p>

                  {/* Rating & Prescription Row */}
                  <div className="flex items-center justify-between gap-2 mb-3 text-[12px]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#1D3729] tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-[#1D3729] text-[#1D3729]" />
                      {med.rating}
                      <span className="font-normal text-[#7B8980]">({med.reviews})</span>
                    </span>
                    <span className="text-[#6F8877] font-medium">{med.prescription}</span>
                  </div>

                  {/* Price Row */}
                  <div className="mb-4 pt-3 border-t border-[#EDF1EE] flex items-baseline justify-between">
                    <span className="text-[18px] font-bold text-[#1D3729] tabular-nums">
                      {med.price}
                    </span>
                    <span className="text-[11.5px] text-[#7B8980] truncate max-w-[130px]">
                      {med.subtitle.split('·')[0].trim()}
                    </span>
                  </div>

                  {/* Dual Action Buttons matching video rhythm in clinic green & white */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={buildWhatsAppLink(`${med.name} (${med.kind})`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#E8F0EA] hover:bg-[#D8E5DB] text-[#1D3729] text-[12.5px] font-semibold transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Ask</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setOrderProduct(med)}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Order Now</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <OrderMedicineModal
          product={orderProduct}
          onClose={() => setOrderProduct(null)}
          onOrderPlaced={addOrder}
        />
      </div>
    );
  }

  // ===== MAIN MEDICAL SERVICES ICON GRID =====
  return (
    <div className="py-10 lg:py-16 bg-[#F6F7F4]">
      {renderLoadingSplash()}

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Top Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex items-center gap-2 text-[13px] text-[#717F77]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex items-center gap-1.5 font-semibold text-[#1D3729] hover:text-[#2A4D3A] cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-[#717F77]">Medical Services</li>
          </ol>
        </nav>

        {/* Centered Title + Two-Tone Green Divider */}
        <div className="text-center mb-10">
          <h1 className="text-[clamp(2rem,3.6vw,2.9rem)] font-bold tracking-[-0.03em] text-[#1D3729] mb-4">
            Medical Services
          </h1>
          <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
            <span className="h-[3px] w-16 rounded-full bg-[#1D3729]" />
            <span className="h-[3px] w-8 rounded-full bg-[#8FA897]" />
          </div>
          <p className="text-[14.5px] text-[#5F6F65] mt-4">
            Click any service icon to open its medicines, syrups, injections & doctor details
          </p>
        </div>

        {/* Centered Clinic Switcher Tabs separated by "|" */}
        <div
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-7 mb-10 sm:mb-12"
          role="tablist"
          aria-label="Filter medical services"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'all'}
            onClick={() => {
              setActiveTab('all');
              setHoveredId(null);
            }}
            className={`text-[14px] sm:text-[15.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'all'
                ? 'text-[#1D3729]'
                : 'text-[#8E9B92] hover:text-[#526158]'
            }`}
          >
            Dr. Saleem Tabani Clinic
          </button>

          <span aria-hidden="true" className="hidden min-[360px]:inline-block w-px h-4 bg-[#C9D3CB]" />

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'core'}
            onClick={() => {
              setActiveTab('core');
              setHoveredId(null);
            }}
            className={`text-[14px] sm:text-[15.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'core'
                ? 'text-[#1D3729]'
                : 'text-[#8E9B92] hover:text-[#526158]'
            }`}
          >
            Popular Core Services
          </button>
        </div>

        {/* Icon Tile Grid — White until mouse hover/focus, then Deep Forest Green */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5 items-center mb-10">
          {visibleTiles.map((tile) => {
            const Icon = tile.icon;
            const isActive = tile.id === hoveredId;

            return (
              <div
                key={tile.id}
                role="button"
                tabIndex={0}
                onMouseEnter={() => setHoveredId(tile.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(tile.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => triggerServiceSplash(tile)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerServiceSplash(tile);
                  }
                }}
                className={`group relative rounded-[20px] px-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 select-none ${
                  isActive
                    ? 'bg-[#1D3729] text-white min-h-[186px] -translate-y-1.5 shadow-[0_22px_40px_-14px_rgba(29,55,41,0.45)] pb-12 pt-7'
                    : 'bg-white text-[#1D3729] min-h-[168px] shadow-[0_14px_34px_-20px_rgba(21,39,29,0.16)] border border-[#E6ECE7] hover:border-[#C7D6CB] py-7'
                }`}
              >
                <Icon
                  className={`w-11 h-11 mb-3.5 transition-colors duration-200 ${
                    isActive ? 'text-white' : 'text-[#1D3729]'
                  }`}
                  strokeWidth={1.45}
                />

                <span
                  className={`text-[13.5px] font-semibold leading-[1.3] transition-colors duration-200 ${
                    isActive ? 'text-white' : 'text-[#1D3729]'
                  }`}
                >
                  {tile.title}
                </span>

                {isActive && (
                  <div className="absolute inset-x-4 bottom-4 flex items-center justify-between text-[12.5px] font-medium text-white/95 pt-2.5 border-t border-white/15">
                    <span>Open medicines</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
