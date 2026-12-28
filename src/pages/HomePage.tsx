import { useState, type FormEvent } from 'react';
import {
  Activity,
  ArrowRight,
  Bot,
  Calendar,
  CalendarCheck,
  Headphones,
  HeartPulse,
  Microscope,
  Play,
  Send,
  ShieldCheck,
  Stethoscope,
  Baby,
  Sparkles,
  Video,
  Star,
  Users,
} from 'lucide-react';
import {
  CHILD_CARE_IMAGE,
  CLINIC_BUILDING_IMAGE,
  DR_SARA_IMAGE,
  HERO_IMAGE,
} from '../data/clinicData';
import { useClinicData } from '../context/ClinicDataContext';
import { useClinicAI } from '../context/ClinicAIContext';
import { SafeImage } from '../components/SafeImage';
import { VideoSection } from '../components/VideoSection';
import type { PageId, PatientReview } from '../types';

interface HomePageProps {
  reviews: PatientReview[];
  onNavigate: (page: PageId, options?: { doctorId?: string; serviceId?: string }) => void;
}

const SERVICE_ICONS: Record<string, typeof Stethoscope> = {
  'general-checkup': Stethoscope,
  'heart-checkup': HeartPulse,
  'skin-treatment': Sparkles,
  'child-healthcare': Baby,
  'blood-tests': Microscope,
  'online-consultation': Video,
};

export function HomePage({ reviews, onNavigate }: HomePageProps) {
  const { homeContent, services, doctors } = useClinicData();
  const { sendMessage } = useClinicAI();
  const [activeServiceId, setActiveServiceId] = useState<string | null>(null);
  const [quickQuestion, setQuickQuestion] = useState('');
  const visibleServices = services.filter((s) => !s.hidden);
  const leadDoctor = doctors.find((d) => d.isLead) ?? doctors[0];

  const handleQuickAsk = (e: FormEvent) => {
    e.preventDefault();
    const q = quickQuestion.trim();
    if (!q) {
      onNavigate('ai');
      return;
    }
    setQuickQuestion('');
    onNavigate('ai');
    void sendMessage(q);
  };

  const featuredReviews = reviews.slice(0, 3);
  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '4.9';

  return (
    <div className="overflow-x-clip">
      {/* ===== HERO SECTION (Carely reference layout) ===== */}
      <section className="relative pt-6 pb-16 lg:pt-8 lg:pb-24">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 xl:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-6 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-5 xl:col-span-5 relative z-10 flex flex-col">
              <p className="text-[13.5px] sm:text-[14px] font-medium text-[#64736A] mb-3.5 sm:mb-4 tracking-[-0.01em]">
                {homeContent.tagline}
              </p>

              <h1 className="text-[clamp(2.25rem,5.2vw,4.5rem)] font-bold leading-[1.03] sm:leading-[1.01] tracking-[-0.04em] text-[#0F1813] text-balance mb-4 sm:mb-5">
                {homeContent.headlineTop}
                <br />
                <span className="text-[#8FA897]">{homeContent.headlineAccent}</span>{' '}
                <span>{homeContent.headlineBottom}</span>
              </h1>

              <p className="text-[15.5px] sm:text-[17px] leading-[1.6] text-[#526158] max-w-full sm:max-w-[400px] mb-7 sm:mb-8">
                {homeContent.subtext}
              </p>

              {/* CTA Pair */}
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 mb-8 sm:mb-9">
                <button
                  type="button"
                  onClick={() => onNavigate('appointments')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[14.5px] font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shadow-[0_12px_28px_-10px_rgba(29,55,41,0.5)]"
                >
                  <span>Book an Appointment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('videos')}
                  className="w-full sm:w-auto inline-flex items-center justify-center sm:justify-start gap-3 pl-2.5 pr-6 py-2 rounded-full bg-white/75 hover:bg-white border border-[#DCE3DD] text-[#0F1813] text-[14.5px] font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap"
                >
                  <span className="w-9 h-9 rounded-full bg-[#E3ECE5] flex items-center justify-center text-[#1D3729] shrink-0">
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  </span>
                  <span>Watch Our Video</span>
                </button>
              </div>

              {/* Happy Patients Social Proof */}
              <div className="flex items-center gap-4 mb-8">
                <div className="flex -space-x-3">
                  <SafeImage
                    src={DR_SARA_IMAGE}
                    alt="Patient community"
                    className="w-10 h-10 rounded-full object-cover object-top ring-2 ring-[#F6F7F4]"
                  />
                  <SafeImage
                    src={CHILD_CARE_IMAGE}
                    alt="Family care"
                    className="w-10 h-10 rounded-full object-cover object-top ring-2 ring-[#F6F7F4]"
                  />
                  <SafeImage
                    src={HERO_IMAGE}
                    alt="Doctor consultation care"
                    className="w-10 h-10 rounded-full object-cover object-top ring-2 ring-[#F6F7F4]"
                  />
                </div>
                <div>
                  <p className="text-[21px] font-bold leading-none text-[#0F1813] tabular-nums">
                    {homeContent.happyPatientsCount}
                  </p>
                  <p className="text-[13px] text-[#5F6F65] mt-1">
                    Happy Patients
                  </p>
                </div>
              </div>

              {/* 4-item Trust Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 max-w-[520px]">
                {[
                  { icon: Users, line1: 'Trusted', line2: 'Professionals', page: 'about' as PageId },
                  { icon: Headphones, line1: '24/7', line2: 'Support', page: 'contact' as PageId },
                  { icon: ShieldCheck, line1: 'Secure', line2: '& Private', page: 'clinic' as PageId },
                  { icon: Calendar, line1: 'Easy', line2: 'Scheduling', page: 'appointments' as PageId },
                ].map(({ icon: Icon, line1, line2, page }) => (
                  <button
                    key={line1}
                    type="button"
                    onClick={() => onNavigate(page)}
                    className="group flex items-center gap-2 sm:gap-2.5 p-2 sm:-ml-2 rounded-2xl border border-transparent text-left transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:border-[#DCE5DE] hover:shadow-[0_12px_26px_-14px_rgba(29,55,41,0.28)] cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-full bg-[#E8EFE9] text-[#1D3729] flex items-center justify-center shrink-0 transition-all duration-200 group-hover:bg-[#1D3729] group-hover:text-white group-hover:scale-105">
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[11.5px] leading-[1.25] font-medium text-[#4D5D53] transition-colors duration-200 group-hover:text-[#0F1813] group-hover:font-semibold">
                      {line1}
                      <br />
                      {line2}
                    </span>
                  </button>
                ))}
              </div>

              {/* Signature handwritten flourish */}
              <div className="hidden sm:flex items-end gap-3 mt-9 select-none">
                <span className="font-script text-[28px] leading-[0.95] text-[#8EA696] -rotate-6 inline-block">
                  Healthier
                  <br />
                  Happier You
                </span>
                <svg
                  viewBox="0 0 260 44"
                  fill="none"
                  className="w-56 h-10 text-[#A8BCB0]"
                  aria-hidden="true"
                >
                  <path
                    d="M4 36C45 34 74 22 98 15C118 9 135 20 124 30C115 39 102 27 116 14C135 -4 185 18 256 38"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* Right Visual Composition Column */}
            <div className="lg:col-span-7 xl:col-span-7 relative">
              {/* Soft organic sage blob backdrop behind left edge of photo */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute -left-8 top-1/2 -translate-y-1/3 w-40 h-64 rounded-full bg-[#E7EEE8] -z-10"
              />

              <div className="relative py-4 md:pl-8 lg:pl-10">
                {/* Main Rounded Doctor Portrait Photo */}
                <div className="relative hero-image-shape overflow-hidden bg-gradient-to-b from-[#EEF3EF] via-[#E3ECE5] to-[#D6E3D9] aspect-[4/3.55] flex items-end justify-center pt-5 px-4 shadow-[0_26px_60px_-24px_rgba(21,39,29,0.22)]">
                  <SafeImage
                    src={leadDoctor?.image ?? '/assets/aistudio/Distinguished_Man_in_Navy_Waistcoat_031aea52.png'}
                    alt={leadDoctor?.name ?? 'Dr. Saleem Tabani'}
                    className="w-full h-full object-contain object-bottom drop-shadow-[0_14px_24px_rgba(21,39,29,0.16)]"
                    fallbackTitle={leadDoctor?.name ?? 'Dr. Saleem Tabani'}
                  />
                </div>

                {/* Box 1: Top-Right Next Available */}
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('appointments', {
                      doctorId: 'dr-sara-khan',
                      serviceId: 'heart-checkup',
                    })
                  }
                  className="hidden sm:flex items-center gap-4 text-left bg-white/95 backdrop-blur-md rounded-[22px] px-5 py-4 shadow-[0_20px_46px_-18px_rgba(21,39,29,0.22)] border border-[#E6ECE7] absolute top-8 right-2 lg:right-0 xl:-right-3 transition-transform duration-200 hover:-translate-y-1 cursor-pointer"
                >
                  <span className="w-12 h-12 rounded-2xl bg-[#E3ECE5] text-[#1D3729] flex items-center justify-center shrink-0">
                    <CalendarCheck className="w-5 h-5" />
                  </span>
                  <div className="pr-1">
                    <p className="text-[12.5px] font-semibold text-[#526158] leading-tight">
                      Next Available
                    </p>
                    <p className="text-[17px] font-bold text-[#1D3729] leading-tight mt-1 tabular-nums whitespace-nowrap">
                      {homeContent.nextAvailableTime}
                    </p>
                    <p className="text-[12.5px] text-[#6F7D74] mt-0.5 whitespace-nowrap">
                      {leadDoctor?.name ?? 'Dr. Saleem Tabani'}
                    </p>
                  </div>
                </button>

                {/* Box 2: Bottom-Left Rating & Reviews */}
                <button
                  type="button"
                  onClick={() => onNavigate('reviews')}
                  className="hidden sm:flex flex-col items-center justify-center text-center bg-white/95 backdrop-blur-md rounded-[22px] px-6 py-5 shadow-[0_20px_46px_-18px_rgba(21,39,29,0.22)] border border-[#E6ECE7] absolute bottom-8 left-2 min-w-[172px] transition-transform duration-200 hover:-translate-y-1 cursor-pointer"
                >
                  <div className="flex items-center gap-1 mb-2.5" aria-label="5 out of 5 stars">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className="w-4 h-4 fill-[#1D3729] text-[#1D3729]"
                      />
                    ))}
                  </div>
                  <p className="text-[22px] font-bold leading-none text-[#0F1813] tabular-nums">
                    {averageRating}/5
                  </p>
                  <p className="text-[12.5px] text-[#6F7D74] mt-1.5 tabular-nums whitespace-nowrap">
                    1,234 Reviews
                  </p>
                </button>

                {/* Mobile Compact Pair of the Same 2 Boxes */}
                <div className="grid grid-cols-2 gap-3 mt-4 sm:hidden">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('appointments', {
                        doctorId: 'dr-sara-khan',
                        serviceId: 'heart-checkup',
                      })
                    }
                    className="flex items-center gap-2.5 text-left bg-white rounded-[20px] p-3.5 border border-[#E2E8E3] shadow-sm cursor-pointer"
                  >
                    <span className="w-9 h-9 rounded-xl bg-[#E3ECE5] text-[#1D3729] flex items-center justify-center shrink-0">
                      <CalendarCheck className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#526158] leading-tight">
                        Next Available
                      </p>
                      <p className="text-[13px] font-bold text-[#1D3729] leading-tight mt-0.5 tabular-nums truncate">
                        Today 2:30 PM
                      </p>
                      <p className="text-[11px] text-[#6F7D74] truncate">
                        Dr. Saleem Tabani
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('reviews')}
                    className="flex flex-col items-center justify-center text-center bg-white rounded-[20px] p-3.5 border border-[#E2E8E3] shadow-sm cursor-pointer"
                  >
                    <div className="flex items-center gap-0.5 mb-1.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className="w-3 h-3 fill-[#1D3729] text-[#1D3729]" />
                      ))}
                    </div>
                    <p className="text-[16px] font-bold leading-none text-[#0F1813] tabular-nums">
                      {averageRating}/5
                    </p>
                    <p className="text-[11px] text-[#6F7D74] mt-1 tabular-nums">
                      1,234 Reviews
                    </p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CLINIC INTRODUCTION SECTION ===== */}
      <section className="py-16 lg:py-24 border-t border-[#DCE3DD] bg-[#FBFDF9]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <div className="relative rounded-[30px] overflow-hidden bg-[#E3ECE5] aspect-[16/10] soft-elevated">
                <SafeImage
                  src={CLINIC_BUILDING_IMAGE}
                  alt="Dr. Saleem Tabani Clinic exterior building surrounded by greenery"
                  className="w-full h-full object-cover"
                  fallbackTitle="Dr. Saleem Tabani Clinic"
                />
              </div>
            </div>
            <div className="lg:col-span-6">
              <p className="text-[13px] font-semibold text-[#6F8877] mb-3">
                Welcome to Dr. Saleem Tabani Clinic
              </p>
              <h2 className="text-[clamp(1.9rem,3.4vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0F1813] text-balance mb-5">
                {homeContent.introTitle}
              </h2>
              <p className="text-[16px] leading-[1.68] text-[#526158] mb-8 max-w-xl">
                {homeContent.introDescription}
              </p>

              <div className="grid grid-cols-3 gap-3 sm:gap-6 py-5 sm:py-6 border-y border-[#DCE3DD] mb-7 sm:mb-8">
                <div>
                  <p className="text-[22px] sm:text-[30px] font-bold text-[#1D3729] tabular-nums leading-none">
                    {homeContent.yearsOfCare}
                  </p>
                  <p className="text-[11.5px] sm:text-[13px] text-[#526158] mt-1.5">Years of Care</p>
                </div>
                <div>
                  <p className="text-[22px] sm:text-[30px] font-bold text-[#1D3729] tabular-nums leading-none">
                    {doctors.length}
                  </p>
                  <p className="text-[11.5px] sm:text-[13px] text-[#526158] mt-1.5">Senior Specialists</p>
                </div>
                <div>
                  <p className="text-[22px] sm:text-[30px] font-bold text-[#1D3729] tabular-nums leading-none">
                    {averageRating}/5
                  </p>
                  <p className="text-[11.5px] sm:text-[13px] text-[#526158] mt-1.5">Patient Rating</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[14px] font-semibold transition-colors cursor-pointer"
                >
                  <span>Meet Dr. Saleem Tabani</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('clinic')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#E3ECE5] hover:bg-[#D5E3D8] text-[#1D3729] text-[14px] font-semibold transition-colors cursor-pointer"
                >
                  <span>Explore Our Clinic</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== POPULAR SERVICES SECTION ===== */}
      <section className="py-16 lg:py-24">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-[13px] font-semibold text-[#6F8877] mb-2.5">
                Popular Services
              </p>
              <h2 className="text-[clamp(1.9rem,3.4vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0F1813] text-balance max-w-xl">
                Complete everyday care under one peaceful roof
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#1D3729] hover:text-[#2A4D3A] whitespace-nowrap cursor-pointer self-start md:self-auto"
            >
              <span>View all services</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5 items-center min-h-[205px]">
            {visibleServices.map((service) => {
              const Icon = SERVICE_ICONS[service.id] ?? Activity;
              const isActive = service.id === activeServiceId;

              return (
                <div
                  key={service.id}
                  role="button"
                  tabIndex={0}
                  onMouseEnter={() => setActiveServiceId(service.id)}
                  onMouseLeave={() => setActiveServiceId(null)}
                  onFocus={() => setActiveServiceId(service.id)}
                  onBlur={() => setActiveServiceId(null)}
                  onClick={() =>
                    onNavigate('services', {
                      serviceId: service.id,
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onNavigate('services', {
                        serviceId: service.id,
                      });
                    }
                  }}
                  className={`relative rounded-[20px] px-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 select-none ${
                    isActive
                      ? 'bg-[#1D3729] text-white min-h-[192px] -translate-y-1.5 shadow-[0_22px_40px_-14px_rgba(29,55,41,0.45)] pb-12 pt-7'
                      : 'bg-white text-[#1D3729] min-h-[172px] shadow-[0_14px_34px_-20px_rgba(21,39,29,0.16)] border border-[#E6ECE7] hover:border-[#C7D6CB] py-7'
                  }`}
                >
                  <Icon
                    className={`w-11 h-11 mb-3.5 transition-colors duration-200 ${
                      isActive ? 'text-white' : 'text-[#1D3729]'
                    }`}
                    strokeWidth={1.45}
                  />
                  <h3
                    className={`text-[14px] font-semibold leading-[1.3] ${
                      isActive ? 'text-white' : 'text-[#1D3729]'
                    }`}
                  >
                    {service.title}
                  </h3>
                  {isActive && (
                    <div className="absolute inset-x-4 bottom-4 flex items-center justify-between text-[12.5px] font-medium text-white/95 pt-2.5 border-t border-white/15">
                      <span>View medicines</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== CLINIC VIDEOS SECTION ===== */}
      <section id="clinic-videos" className="py-16 lg:py-24 border-t border-[#DCE3DD] bg-[#FBFDF9]">
        <VideoSection mode="preview" onViewAll={() => onNavigate('videos')} />
      </section>

      {/* ===== PATIENT REVIEWS PREVIEW ===== */}
      <section className="py-16 lg:py-24 bg-[#EDF3EE] border-y border-[#DCE3DD]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-[13px] font-semibold text-[#6F8877] mb-2.5">
                Patient Reviews
              </p>
              <h2 className="text-[clamp(1.9rem,3.4vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0F1813] text-balance">
                Stories shared by our patients
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reviews')}
              className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#1D3729] hover:text-[#2A4D3A] whitespace-nowrap cursor-pointer self-start md:self-auto"
            >
              <span>Read all {reviews.length} reviews</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredReviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col bg-white rounded-[26px] p-7 shadow-[0_14px_34px_-22px_rgba(21,39,29,0.14)]"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= review.rating
                            ? 'fill-[#1D3729] text-[#1D3729]'
                            : 'text-[#DCE3DD]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[12px] text-[#6F7D74]">{review.date}</span>
                </div>

                <p className="text-[15px] leading-[1.65] text-[#3E4C43] flex-1 mb-6">
                  “{review.comment}”
                </p>

                <div className="flex items-center gap-3 pt-4 border-t border-[#EDF1EE]">
                  {review.avatarImage ? (
                    <SafeImage
                      src={review.avatarImage}
                      alt={review.patientName}
                      className="w-10 h-10 rounded-full object-cover object-top shrink-0"
                    />
                  ) : (
                    <span className="w-10 h-10 rounded-full bg-[#E3ECE5] text-[#1D3729] text-[13px] font-bold flex items-center justify-center shrink-0">
                      {review.initials}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-[#0F1813] truncate">
                      {review.patientName}
                    </p>
                    <p className="text-[12px] text-[#6F7D74] truncate">
                      {review.service} · {review.doctorName}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===== INTEGRATED AI Q&A SECTION ===== */}
      <section className="pt-14 lg:pt-18">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="rounded-[30px] bg-white border border-[#DCE3DD] p-6 sm:p-10 soft-elevated">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
              <div className="lg:col-span-5">
                <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#1D3729] mb-2.5">
                  <Bot className="w-4 h-4" />
                  <span>TabaniCare AI Assistant</span>
                </div>
                <h2 className="text-[clamp(1.6rem,2.8vw,2.25rem)] font-bold leading-[1.14] tracking-[-0.03em] text-[#0F1813] text-balance mb-2.5">
                  Ask Any Question, Get an Instant Answer
                </h2>
                <p className="text-[14.5px] sm:text-[15.5px] leading-relaxed text-[#526158]">
                  Ask about clinic timings, medicines, health tips, study topics, coding, or any general question in English, Urdu, or Roman Urdu.
                </p>
              </div>

              <div className="lg:col-span-7 space-y-3.5">
                <form
                  onSubmit={handleQuickAsk}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
                >
                  <input
                    type="text"
                    value={quickQuestion}
                    onChange={(e) => setQuickQuestion(e.target.value)}
                    placeholder="Ask anything — clinic fee, medicine info, or any general question..."
                    className="flex-1 min-h-[48px] rounded-full border border-[#DCE3DD] bg-[#F6F7F4] px-5 py-3 text-[14.5px] text-[#0F1813] placeholder:text-[#6F7D74] focus:bg-white focus:border-[#1D3729] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[14px] font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>Ask AI</span>
                  </button>
                </form>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    'Clinic timings & fee?',
                    'Fever & cough syrups?',
                    'How to book online consultation?',
                    'Ask a general question',
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => {
                        onNavigate('ai');
                        void sendMessage(prompt);
                      }}
                      className="px-3.5 py-1.5 rounded-full border border-[#DCE3DD] bg-[#F6F7F4] hover:bg-[#E3ECE5] hover:border-[#1D3729]/30 text-[12.5px] font-medium text-[#35463C] transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== BOTTOM CTA BANNER ===== */}
      <section className="pt-14 lg:pt-18">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="rounded-[34px] bg-[#1D3729] text-white px-7 py-12 sm:px-12 sm:py-16 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#2B4E3B]/70"
            />
            <div
              aria-hidden="true"
              className="absolute -left-16 -bottom-24 w-60 h-60 rounded-full bg-[#8FA897]/20"
            />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-xl">
                <p className="font-script text-[28px] text-[#B7CEC0] leading-none mb-3">
                  Your health comes first
                </p>
                <h2 className="text-[clamp(1.85rem,3.2vw,2.65rem)] font-bold leading-[1.12] tracking-[-0.03em] text-balance mb-3">
                  Ready to schedule your visit with Dr. Saleem Tabani?
                </h2>
                <p className="text-[15.5px] leading-relaxed text-[#D7E3DC]">
                  Book an in-clinic appointment or a private online video consultation in less than a minute.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('appointments')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-white hover:bg-[#EDF2EE] text-[#1D3729] text-[14.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Book an Appointment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-white/25 hover:bg-white/10 text-white text-[14.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Contact Clinic</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
