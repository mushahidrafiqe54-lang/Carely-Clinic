import {
  ArrowRight,
  Award,
  Calendar,
  Clock,
  GraduationCap,
  HeartHandshake,
  Languages,
  Microscope,
  Stethoscope,
} from 'lucide-react';
import { useClinicData } from '../context/ClinicDataContext';
import { SafeImage } from '../components/SafeImage';
import type { PageId } from '../types';

interface AboutDoctorPageProps {
  onNavigate: (page: PageId, options?: { doctorId?: string; serviceId?: string }) => void;
}

export function AboutDoctorPage({ onNavigate }: AboutDoctorPageProps) {
  const {
    doctors: DOCTORS,
    nurses: NURSES,
    medicalStaff: MEDICAL_STAFF,
  } = useClinicData();
  const leadDoctor = DOCTORS.find((d) => d.isLead) ?? DOCTORS[0];
  const teamDoctors = DOCTORS.filter((d) => d.id !== leadDoctor.id);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="py-12 lg:py-16">
      {/* ===== PAGE HEADER & QUICK SECTION TABS ===== */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 mb-12 sm:mb-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8">
          <div className="max-w-2xl">
            <p className="text-[13px] font-semibold text-[#6F8877] mb-2.5">
              Our Care Team
            </p>
            <h1 className="text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#0F1813] text-balance mb-4">
              Doctors, Nurses & <span className="text-[#8FA897]">Medical Staff</span>
            </h1>
            <p className="text-[15.5px] sm:text-[16px] leading-[1.65] text-[#526158]">
              Dedicated physicians, compassionate nursing staff, and skilled diagnostic professionals working together under Dr. Saleem Tabani’s leadership.
            </p>
          </div>

          {/* Section Jump Controls */}
          <div
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#E8EFE9] w-full lg:w-auto self-start lg:self-auto"
            aria-label="Jump to team section"
          >
            <button
              type="button"
              onClick={() => scrollToSection('doctors-section')}
              className="flex-1 sm:flex-none text-center px-3 sm:px-4 py-2 rounded-xl bg-[#1D3729] text-white text-[12.5px] sm:text-[13.5px] font-semibold whitespace-nowrap cursor-pointer"
            >
              Doctors ({DOCTORS.length})
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('nurses-section')}
              className="flex-1 sm:flex-none text-center px-3 sm:px-4 py-2 rounded-xl text-[#4C5C52] hover:bg-white hover:text-[#1D3729] text-[12.5px] sm:text-[13.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
            >
              Nurses ({NURSES.length})
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('medical-staff-section')}
              className="flex-1 sm:flex-none text-center px-3 sm:px-4 py-2 rounded-xl text-[#4C5C52] hover:bg-white hover:text-[#1D3729] text-[12.5px] sm:text-[13.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
            >
              Medical Staff ({MEDICAL_STAFF.length})
            </button>
          </div>
        </div>
      </div>

      {/* =================================================== */}
      {/* SECTION 1: DOCTORS                                  */}
      {/* =================================================== */}
      <section id="doctors-section" className="scroll-mt-24 pb-16 lg:pb-20">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div className="flex items-center gap-3.5">
              <span className="w-12 h-12 rounded-2xl bg-[#1D3729] text-white flex items-center justify-center shrink-0">
                <Stethoscope className="w-5 h-5" />
              </span>
              <div>
                <p className="text-[12.5px] font-semibold text-[#6F8877]">Section 01</p>
                <h2 className="text-[clamp(1.75rem,3vw,2.4rem)] font-bold tracking-[-0.03em] text-[#0F1813] leading-tight">
                  Doctors
                </h2>
              </div>
            </div>
            <p className="text-[14px] text-[#526158] max-w-md">
              Board-certified physicians providing unhurried consultations, diagnosis, and long-term preventive care.
            </p>
          </div>

          {/* Lead Doctor Editorial Profile */}
          <div className="rounded-[34px] bg-white border border-[#E2E8E3] p-5 sm:p-10 lg:p-12 soft-elevated mb-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Portrait Column */}
              <div className="lg:col-span-5">
                <div className="relative rounded-[28px] overflow-hidden bg-gradient-to-b from-[#EEF3EF] via-[#E3ECE5] to-[#D6E3D9] aspect-[3/3.45] flex items-end justify-center pt-5 px-3">
                  <SafeImage
                    src={leadDoctor.image}
                    alt={`${leadDoctor.name} — ${leadDoctor.role}`}
                    className="w-full h-full object-contain object-bottom drop-shadow-[0_14px_24px_rgba(21,39,29,0.16)]"
                    fallbackTitle={leadDoctor.name}
                  />
                </div>

                <div className="mt-5 rounded-[22px] bg-[#E8EFE9] p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-[13.5px] mb-2">
                    <span className="text-[#526158] flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#1D3729] shrink-0" />
                      Clinic Schedule
                    </span>
                    <span className="font-semibold text-[#1D3729] tabular-nums">
                      {leadDoctor.fee}
                    </span>
                  </div>
                  <p className="text-[14px] font-semibold text-[#0F1813] tabular-nums">
                    {leadDoctor.availability}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('appointments', {
                        doctorId: leadDoctor.id,
                        serviceId: 'heart-checkup',
                      })
                    }
                    className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] sm:text-[14px] font-semibold transition-colors cursor-pointer"
                  >
                    <span className="truncate">Book with {leadDoctor.name}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>

              {/* Bio & Qualifications Column */}
              <div className="lg:col-span-7 flex flex-col">
                <div className="mb-6">
                  <p className="text-[13px] font-semibold text-[#6F8877] mb-1.5">
                    {leadDoctor.role}
                  </p>
                  <h3 className="text-[clamp(1.75rem,3vw,2.6rem)] font-bold tracking-[-0.03em] text-[#0F1813] mb-3">
                    {leadDoctor.name}
                  </h3>
                  <p className="text-[14px] text-[#526158]">
                    {leadDoctor.qualifications.join('  ·  ')}
                  </p>
                </div>

                {/* Experience Strip */}
                <div className="grid grid-cols-3 gap-2.5 sm:gap-4 py-4 sm:py-5 border-y border-[#E2E8E3] mb-7">
                  <div>
                    <p className="text-[20px] sm:text-[28px] font-bold text-[#1D3729] tabular-nums leading-none">
                      {leadDoctor.experienceYears}+
                    </p>
                    <p className="text-[11px] sm:text-[12.5px] text-[#526158] mt-1.5">Years Experience</p>
                  </div>
                  <div>
                    <p className="text-[20px] sm:text-[28px] font-bold text-[#1D3729] tabular-nums leading-none">
                      12k+
                    </p>
                    <p className="text-[11px] sm:text-[12.5px] text-[#526158] mt-1.5">Consultations</p>
                  </div>
                  <div>
                    <p className="text-[20px] sm:text-[28px] font-bold text-[#1D3729] tabular-nums leading-none">
                      98%
                    </p>
                    <p className="text-[11px] sm:text-[12.5px] text-[#526158] mt-1.5">Patient Satisfaction</p>
                  </div>
                </div>

                {/* Introduction */}
                <div className="mb-8">
                  <h4 className="text-[16px] font-bold text-[#0F1813] mb-2.5">
                    Doctor’s Introduction
                  </h4>
                  <p className="text-[15.5px] leading-[1.7] text-[#4C5C52] mb-5">
                    {leadDoctor.intro}
                  </p>
                  <div className="rounded-[22px] bg-[#F4F7F4] p-5">
                    <p className="font-script text-[24px] text-[#6F8877] leading-none mb-2">
                      Care Philosophy
                    </p>
                    <p className="text-[15px] italic text-[#1D3729] leading-relaxed">
                      “{leadDoctor.philosophy}”
                    </p>
                  </div>
                </div>

                {/* Education & Qualifications */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-[15px] font-bold text-[#0F1813] flex items-center gap-2 mb-3">
                      <GraduationCap className="w-4 h-4 text-[#1D3729]" />
                      Education & Qualifications
                    </h4>
                    <ul className="space-y-3">
                      {leadDoctor.education.map((edu) => (
                        <li
                          key={edu}
                          className="text-[14px] leading-relaxed text-[#526158] pb-3 border-b border-[#EDF1EE] last:border-b-0 last:pb-0"
                        >
                          {edu}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-[15px] font-bold text-[#0F1813] flex items-center gap-2 mb-3">
                      <Award className="w-4 h-4 text-[#1D3729]" />
                      Specialties & Languages
                    </h4>
                    <p className="text-[14px] text-[#526158] leading-relaxed mb-4">
                      Preventive cardiology, hypertension management, resting ECG & echocardiography interpretation, heart health, and complex internal medicine follow-ups.
                    </p>
                    <div className="flex items-center gap-2 text-[14px] text-[#0F1813] pt-3 border-t border-[#EDF1EE]">
                      <Languages className="w-4 h-4 text-[#1D3729]" />
                      <span>Speaks: {leadDoctor.languages.join(', ')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Associate Specialist Doctors Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {teamDoctors.map((doc) => (
              <article
                key={doc.id}
                className="flex flex-col bg-white rounded-[26px] border border-[#E2E8E3] overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-22px_rgba(21,39,29,0.16)]"
              >
                <div className="aspect-[4/3] bg-[#E3ECE5] overflow-hidden">
                  <SafeImage
                    src={doc.image}
                    alt={doc.name}
                    className="w-full h-full object-cover object-top"
                    fallbackTitle={doc.name}
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <p className="text-[12.5px] font-semibold text-[#6F8877] mb-1">
                    {doc.specialty} · {doc.experienceYears} yrs exp.
                  </p>
                  <h3 className="text-[20px] font-bold text-[#0F1813] mb-1">
                    {doc.name}
                  </h3>
                  <p className="text-[13px] text-[#6F7D74] mb-4">
                    {doc.qualifications.join(' · ')}
                  </p>
                  <p className="text-[14px] leading-relaxed text-[#526158] flex-1 mb-5">
                    {doc.intro}
                  </p>
                  <div className="pt-4 border-t border-[#EDF1EE] flex items-center justify-between text-[13px] text-[#526158] tabular-nums mb-4">
                    <span>{doc.availability.split(' · ')[0]}</span>
                    <span className="font-semibold text-[#0F1813]">{doc.fee}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('appointments', {
                        doctorId: doc.id,
                        serviceId: doc.serviceIds[0],
                      })
                    }
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#F0F5F1] hover:bg-[#1D3729] text-[#1D3729] hover:text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                  >
                    <span>Book Consultation</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================== */}
      {/* SECTION 2: NURSES                                   */}
      {/* =================================================== */}
      <section
        id="nurses-section"
        className="scroll-mt-20 py-16 lg:py-20 bg-[#EDF3EE] border-y border-[#DCE3DD]"
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="flex items-center gap-3.5">
              <span className="w-12 h-12 rounded-2xl bg-[#1D3729] text-white flex items-center justify-center shrink-0">
                <HeartHandshake className="w-5 h-5" />
              </span>
              <div>
                <p className="text-[12.5px] font-semibold text-[#6F8877]">Section 02</p>
                <h2 className="text-[clamp(1.75rem,3vw,2.4rem)] font-bold tracking-[-0.03em] text-[#0F1813] leading-tight">
                  Nurses
                </h2>
              </div>
            </div>
            <p className="text-[14px] text-[#526158] max-w-md">
              Registered nursing professionals ensuring gentle bedside support, safe vaccinations, and attentive monitoring.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {NURSES.map((nurse) => (
              <article
                key={nurse.id}
                className="flex flex-col bg-white rounded-[26px] border border-[#DCE3DD] p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-22px_rgba(21,39,29,0.16)]"
              >
                <div className="flex items-center gap-3.5 mb-5">
                  <span className="w-14 h-14 rounded-2xl bg-[#E3ECE5] text-[#1D3729] text-[17px] font-bold flex items-center justify-center shrink-0">
                    {nurse.initials}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[17px] font-bold text-[#0F1813] leading-snug">
                      {nurse.name}
                    </h3>
                    <p className="text-[12.5px] font-semibold text-[#6F8877] mt-0.5">
                      {nurse.qualification} · {nurse.experienceYears} yrs exp.
                    </p>
                  </div>
                </div>

                <p className="text-[14px] font-semibold text-[#1D3729] mb-1">
                  {nurse.role}
                </p>
                <p className="text-[12.5px] text-[#6F7D74] mb-4">
                  {nurse.department}
                </p>

                <p className="text-[14px] leading-[1.6] text-[#526158] flex-1 mb-5">
                  {nurse.bio}
                </p>

                <div className="pt-4 border-t border-[#EDF1EE] flex items-center gap-2 text-[12.5px] text-[#526158] tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#1D3729] shrink-0" />
                  <span>{nurse.shift}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================== */}
      {/* SECTION 3: MEDICAL STAFF                            */}
      {/* =================================================== */}
      <section id="medical-staff-section" className="scroll-mt-20 pt-16 lg:pt-20">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="flex items-center gap-3.5">
              <span className="w-12 h-12 rounded-2xl bg-[#1D3729] text-white flex items-center justify-center shrink-0">
                <Microscope className="w-5 h-5" />
              </span>
              <div>
                <p className="text-[12.5px] font-semibold text-[#6F8877]">Section 03</p>
                <h2 className="text-[clamp(1.75rem,3vw,2.4rem)] font-bold tracking-[-0.03em] text-[#0F1813] leading-tight">
                  Medical Staff
                </h2>
              </div>
            </div>
            <p className="text-[14px] text-[#526158] max-w-md">
              Skilled laboratory technologists, imaging specialists, pharmacists, and patient coordinators keeping every visit smooth.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {MEDICAL_STAFF.map((member) => (
              <article
                key={member.id}
                className="flex flex-col bg-white rounded-[26px] border border-[#E2E8E3] p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-22px_rgba(21,39,29,0.16)]"
              >
                <div className="flex items-center gap-3.5 mb-5">
                  <span className="w-14 h-14 rounded-2xl bg-[#1D3729] text-white text-[17px] font-bold flex items-center justify-center shrink-0">
                    {member.initials}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[17px] font-bold text-[#0F1813] leading-snug">
                      {member.name}
                    </h3>
                    <p className="text-[12.5px] font-semibold text-[#6F8877] mt-0.5">
                      {member.qualification} · {member.experienceYears} yrs exp.
                    </p>
                  </div>
                </div>

                <p className="text-[14px] font-semibold text-[#1D3729] mb-1">
                  {member.role}
                </p>
                <p className="text-[12.5px] text-[#6F7D74] mb-4">
                  {member.department}
                </p>

                <p className="text-[14px] leading-[1.6] text-[#526158] flex-1 mb-5">
                  {member.bio}
                </p>

                <div className="pt-4 border-t border-[#EDF1EE] flex items-center gap-2 text-[12.5px] text-[#526158] tabular-nums">
                  <Clock className="w-3.5 h-3.5 text-[#1D3729] shrink-0" />
                  <span>{member.shift}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
