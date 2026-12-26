import { useState } from 'react';
import { ArrowRight, CheckCircle2, Maximize2, X } from 'lucide-react';
import { useClinicData } from '../context/ClinicDataContext';
import { SafeImage } from '../components/SafeImage';
import type { ClinicSpace, PageId } from '../types';

interface ClinicPageProps {
  onNavigate: (page: PageId, options?: { doctorId?: string; serviceId?: string }) => void;
}

export function ClinicPage({ onNavigate }: ClinicPageProps) {
  const { clinicSpaces, clinicFacilities: CLINIC_FACILITIES } = useClinicData();
  const CLINIC_SPACES = clinicSpaces.filter((c) => !c.hidden);
  const [selectedSpace, setSelectedSpace] = useState<ClinicSpace | null>(null);

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Header */}
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="text-[13px] font-semibold text-[#6F8877] mb-2.5">
            Our Clinic
          </p>
          <h1 className="text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#0F1813] text-balance mb-4">
            A calm healing space built with <span className="text-[#8FA897]">modern</span> care
          </h1>
          <p className="text-[16px] leading-[1.65] text-[#526158]">
            Take a look around Dr. Saleem Tabani Clinic — from our sunlit reception and quiet waiting lounge to our digital cardiology and diagnostic suites.
          </p>
        </div>

        {/* Spaces Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {CLINIC_SPACES.map((space, index) => (
            <article
              key={space.id}
              className={`group flex flex-col bg-white rounded-[30px] border border-[#E2E8E3] overflow-hidden soft-elevated ${
                index === 0 ? 'md:col-span-2 lg:flex-row' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => setSelectedSpace(space)}
                className={`relative overflow-hidden bg-[#E3ECE5] text-left cursor-pointer ${
                  index === 0
                    ? 'lg:w-[58%] aspect-[16/10] lg:aspect-auto lg:min-h-[360px]'
                    : 'aspect-[4/3]'
                }`}
                aria-label={`Enlarge ${space.title}`}
              >
                <SafeImage
                  src={space.image}
                  alt={space.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  fallbackTitle={space.title}
                />
                <span className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 w-9 h-9 rounded-full bg-white/90 text-[#1D3729] flex items-center justify-center opacity-90 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity shadow-sm">
                  <Maximize2 className="w-4 h-4" />
                </span>
              </button>

              <div
                className={`p-5 sm:p-8 flex flex-col justify-center ${
                  index === 0 ? 'lg:w-[42%]' : ''
                }`}
              >
                <p className="text-[12.5px] font-semibold text-[#6F8877] mb-2">
                  {space.zone}
                </p>
                <h2 className="text-[21px] sm:text-[24px] font-bold tracking-[-0.025em] text-[#0F1813] mb-3">
                  {space.title}
                </h2>
                <p className="text-[15px] leading-[1.65] text-[#526158] mb-5">
                  {space.description}
                </p>
                <ul className="space-y-2">
                  {space.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-[14px] text-[#2F4136]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#1D3729] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        {/* Clinic Facilities Grid */}
        <section className="rounded-[30px] sm:rounded-[34px] bg-[#EDF3EE] border border-[#DCE3DD] p-5 sm:p-10 lg:p-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10">
            <div>
              <p className="text-[13px] font-semibold text-[#6F8877] mb-2">
                Clinic Facilities
              </p>
              <h2 className="text-[clamp(1.6rem,3vw,2.4rem)] font-bold tracking-[-0.03em] text-[#0F1813]">
                Thoughtful comfort & reliable clinical infrastructure
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('appointments')}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[14px] font-semibold transition-colors cursor-pointer md:self-auto whitespace-nowrap"
            >
              <span>Schedule a Visit</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CLINIC_FACILITIES.map((facility, idx) => (
              <div
                key={facility.title}
                className="bg-white rounded-[24px] p-6 border border-[#E2E8E3]"
              >
                <span className="block text-[12px] font-semibold text-[#8FA897] tabular-nums mb-3">
                  0{idx + 1}
                </span>
                <h3 className="text-[16px] font-bold text-[#0F1813] mb-2">
                  {facility.title}
                </h3>
                <p className="text-[13.5px] leading-[1.6] text-[#526158]">
                  {facility.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Lightbox Modal */}
      {selectedSpace && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1813]/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedSpace.title}
          onClick={() => setSelectedSpace(null)}
        >
          <div
            className="bg-[#FBFDF9] rounded-[28px] max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-[#E3ECE5] aspect-[16/10]">
              <SafeImage
                src={selectedSpace.image}
                alt={selectedSpace.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedSpace(null)}
                className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 w-10 h-10 rounded-full bg-white/95 text-[#1D3729] flex items-center justify-center shadow-md cursor-pointer"
                aria-label="Close image preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[12px] font-semibold text-[#6F8877]">
                  {selectedSpace.zone}
                </p>
                <h3 className="text-[20px] font-bold text-[#0F1813]">
                  {selectedSpace.title}
                </h3>
                <p className="text-[14px] text-[#526158] mt-1 max-w-2xl">
                  {selectedSpace.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
