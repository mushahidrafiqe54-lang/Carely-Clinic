import { ArrowRight } from 'lucide-react';
import { VideoSection } from '../components/VideoSection';
import type { PageId } from '../types';

interface VideosPageProps {
  onNavigate: (page: PageId, options?: { doctorId?: string; serviceId?: string }) => void;
}

export function VideosPage({ onNavigate }: VideosPageProps) {
  return (
    <div className="py-10 sm:py-14 lg:py-16">
      <VideoSection mode="full" />

      {/* Bottom CTA Banner */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 mt-12 sm:mt-14 lg:mt-20">
        <div className="rounded-[30px] sm:rounded-[34px] bg-[#1D3729] text-white px-5 py-9 sm:px-12 sm:py-14 relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#2B4E3B]/70"
          />
          <div
            aria-hidden="true"
            className="absolute -left-16 -bottom-24 w-60 h-60 rounded-full bg-[#8FA897]/20"
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
            <div className="max-w-xl">
              <p className="font-script text-[26px] text-[#B7CEC0] leading-none mb-2.5">
                See our care in person
              </p>
              <h2 className="text-[clamp(1.6rem,3vw,2.45rem)] font-bold leading-[1.12] tracking-[-0.03em] text-balance mb-3">
                Have a question after watching our clinic guides?
              </h2>
              <p className="text-[14.5px] sm:text-[15px] leading-relaxed text-[#D7E3DC]">
                Book an in-clinic checkup or a private online video consultation directly with Dr. Saleem Tabani.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('appointments')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-white hover:bg-[#EDF2EE] text-[#1D3729] text-[14.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Book Appointment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('medicines')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-white/25 hover:bg-white/10 text-white text-[14.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Browse Medicines</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
