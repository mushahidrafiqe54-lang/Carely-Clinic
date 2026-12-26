import { useState } from 'react';
import {
  ArrowRight,
  Droplets,
  FlaskConical,
  MessageCircle,
  Pill,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Syringe,
  ThermometerSnowflake,
  Trash2,
  X,
} from 'lucide-react';
import {
  PHARMACY_INJECTIONS_IMAGE,
  PHARMACY_SYRUPS_IMAGE,
  PHARMACY_TABLETS_IMAGE,
} from '../data/clinicData';
import { useClinicData } from '../context/ClinicDataContext';
import { SafeImage } from '../components/SafeImage';
import {
  OrderMedicineModal,
  formatPricePkr,
} from '../components/OrderMedicineModal';
import type {
  InjectionItem,
  MedicineItem,
  MedicineOrderRecord,
  PageId,
  PharmacyProduct,
} from '../types';

interface MedicinesPageProps {
  onNavigate: (page: PageId, options?: { doctorId?: string; serviceId?: string }) => void;
}

const TABLET_CATEGORIES: ('All' | MedicineItem['category'])[] = [
  'All',
  'Pain & Fever',
  'Heart & BP',
  'Allergy',
  'Vitamins',
  'Stomach',
];

const INJECTION_CATEGORIES: ('All' | InjectionItem['category'])[] = [
  'All',
  'Vitamin & Energy',
  'Pain & Fever',
  'IV Infusion',
  'Emergency',
  'Antibiotic',
  'Vaccine',
];

export function MedicinesPage({ onNavigate }: MedicinesPageProps) {
  const {
    contact: CLINIC_CONTACT,
    medicineTablets,
    syrupBottles,
    injections,
    orders,
    addOrder,
    deleteOrder,
  } = useClinicData();
  const MEDICINE_TABLETS = medicineTablets.filter((m) => !m.hidden);
  const SYRUP_BOTTLES = syrupBottles.filter((s) => !s.hidden);
  const INJECTIONS = injections.filter((i) => !i.hidden);

  const [tabletCategory, setTabletCategory] = useState<'All' | MedicineItem['category']>('All');
  const [injectionCategory, setInjectionCategory] = useState<'All' | InjectionItem['category']>('All');
  const [orderProduct, setOrderProduct] = useState<PharmacyProduct | null>(null);
  const [showOrdersDrawer, setShowOrdersDrawer] = useState(false);

  const filteredTablets =
    tabletCategory === 'All'
      ? MEDICINE_TABLETS
      : MEDICINE_TABLETS.filter((m) => m.category === tabletCategory);

  const filteredInjections =
    injectionCategory === 'All'
      ? INJECTIONS
      : INJECTIONS.filter((inj) => inj.category === injectionCategory);

  const buildWhatsAppLink = (itemName: string) =>
    `https://wa.me/${CLINIC_CONTACT.whatsappNumber}?text=${encodeURIComponent(
      `Hello Dr. Saleem Tabani Clinic, I would like to ask about: ${itemName}`
    )}`;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleOrderPlaced = (newOrder: MedicineOrderRecord) => {
    addOrder(newOrder);
  };

  const handleRemoveOrder = (id: string) => {
    deleteOrder(id);
  };

  return (
    <div className="py-12 lg:py-16">
      {/* ===== PAGE HEADER & SECTION JUMP CONTROLS ===== */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 mb-12 sm:mb-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8">
          <div className="max-w-2xl">
            <p className="text-[13px] font-semibold text-[#6F8877] mb-2.5">
              Clinic Pharmacy
            </p>
            <h1 className="text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#0F1813] text-balance mb-4">
              Medicines, Syrups &amp; <span className="text-[#8FA897]">Injections</span>
            </h1>
            <p className="text-[15.5px] sm:text-[16px] leading-[1.65] text-[#526158]">
              Browse three clearly separated pharmacy sections — everyday tablets and capsules, liquid syrup bottles, and cold-chain verified injections administered at our clinic.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div
              className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#E8EFE9] w-full sm:w-auto"
              aria-label="Jump to pharmacy section"
            >
              <button
                type="button"
                onClick={() => scrollToSection('tablets-section')}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#1D3729] text-white text-[12.5px] sm:text-[13.5px] font-semibold whitespace-nowrap cursor-pointer"
              >
                <Pill className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>Medicine ({MEDICINE_TABLETS.length})</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('syrups-section')}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-[#4C5C52] hover:bg-white hover:text-[#1D3729] text-[12.5px] sm:text-[13.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
              >
                <FlaskConical className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>Syrups ({SYRUP_BOTTLES.length})</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('injections-section')}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-[#4C5C52] hover:bg-white hover:text-[#1D3729] text-[12.5px] sm:text-[13.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
              >
                <Syringe className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>Injections ({INJECTIONS.length})</span>
              </button>
            </div>

            {orders.length > 0 && (
              <button
                type="button"
                onClick={() => setShowOrdersDrawer(true)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white border border-[#D4E0D7] text-[#1D3729] hover:bg-[#1D3729] hover:text-white text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>My Orders ({orders.length})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* =================================================== */}
      {/* SECTION 1: MEDICINE (TABLETS & CAPSULES)            */}
      {/* =================================================== */}
      <section id="tablets-section" className="scroll-mt-24 pb-16 lg:pb-20">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="rounded-[32px] bg-white border border-[#E2E8E3] overflow-hidden soft-elevated grid grid-cols-1 lg:grid-cols-12 items-stretch mb-10">
            <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-[#E3ECE5]">
              <SafeImage
                src={PHARMACY_TABLETS_IMAGE}
                alt="Medicine tablets and capsule packs arranged neatly"
                className="w-full h-full object-cover"
                fallbackTitle="Tablets & Capsules"
              />
            </div>
            <div className="lg:col-span-7 p-5 sm:p-10 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#1D3729] text-white flex items-center justify-center shrink-0">
                  <Pill className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-[12.5px] font-semibold text-[#6F8877]">Section 01</p>
                  <h2 className="text-[clamp(1.4rem,2.8vw,2.3rem)] font-bold tracking-[-0.03em] text-[#0F1813] leading-tight">
                    Medicine (Tablets &amp; Capsules)
                  </h2>
                </div>
              </div>
              <p className="text-[15px] leading-[1.68] text-[#526158] max-w-xl mb-6">
                Temperature-controlled, verified tablets, capsules, and softgels dispensed by our licensed clinical pharmacist Fahad Riaz with clear dosage instructions.
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {TABLET_CATEGORIES.map((cat) => {
                  const active = cat === tabletCategory;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setTabletCategory(cat)}
                      className={`px-3.5 py-2 rounded-full text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#1D3729] text-white'
                          : 'bg-[#F0F5F1] text-[#4C5C52] hover:bg-[#E3ECE5] hover:text-[#1D3729]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTablets.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col bg-white rounded-[28px] border border-[#E2E8E3] overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-22px_rgba(21,39,29,0.18)]"
              >
                <div className="relative aspect-[4/3] w-full bg-[#E8EFE9] overflow-hidden">
                  <SafeImage
                    src={item.image}
                    alt={`${item.name} ${item.strength} ${item.form}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    fallbackTitle={item.name}
                  />
                  <span className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-white/92 backdrop-blur-sm text-[11.5px] font-bold text-[#1D3729] shadow-sm">
                    {item.form} · {item.prescription}
                  </span>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <p className="text-[12.5px] font-semibold text-[#6F8877] mb-1">
                    {item.category}
                  </p>
                  <h3 className="text-[19px] font-bold text-[#0F1813] mb-1">
                    {item.name}
                  </h3>
                  <p className="text-[13px] text-[#6F7D74] mb-3.5 tabular-nums">
                    {item.strength} · {item.packSize}
                  </p>

                  <p className="text-[14px] leading-[1.6] text-[#526158] flex-1 mb-5">
                    {item.usage}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-[#EDF1EE] mb-4">
                    <span className="text-[12.5px] text-[#6F7D74]">Indicative price</span>
                    <span className="text-[16px] font-bold text-[#1D3729] tabular-nums">
                      {item.price}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setOrderProduct({
                          id: item.id,
                          name: item.name,
                          kind: 'Tablet',
                          subtitle: `${item.strength} · ${item.packSize}`,
                          price: item.price,
                          image: item.image,
                          prescription: item.prescription,
                        })
                      }
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Order Now</span>
                    </button>
                    <a
                      href={buildWhatsAppLink(`${item.name} (${item.strength})`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Ask Pharmacist on WhatsApp"
                      aria-label={`Ask Pharmacist about ${item.name} on WhatsApp`}
                      className="w-10 h-10 rounded-full bg-[#F0F5F1] hover:bg-[#E0EAE2] text-[#1D3729] flex items-center justify-center transition-colors shrink-0"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================== */}
      {/* SECTION 2: SYRUP BOTTLES (شربت والی بوتلیں)          */}
      {/* =================================================== */}
      <section
        id="syrups-section"
        className="scroll-mt-20 py-16 lg:py-20 bg-[#EDF3EE] border-y border-[#DCE3DD]"
      >
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="rounded-[32px] bg-white border border-[#DCE3DD] overflow-hidden soft-elevated grid grid-cols-1 lg:grid-cols-12 items-stretch mb-10">
            <div className="lg:col-span-7 p-5 sm:p-10 flex flex-col justify-center order-2 lg:order-1">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#1D3729] text-white flex items-center justify-center shrink-0">
                  <FlaskConical className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-[12.5px] font-semibold text-[#6F8877]">Section 02</p>
                  <h2 className="text-[clamp(1.4rem,2.8vw,2.3rem)] font-bold tracking-[-0.03em] text-[#0F1813] leading-tight">
                    Syrup Bottles (Liquid Medicines)
                  </h2>
                </div>
              </div>
              <p className="text-[15px] leading-[1.68] text-[#526158] max-w-xl mb-6">
                Sealed glass and safety-cap liquid syrup bottles for cough relief, pediatric fever care, acidity, allergies, and daily nutrition — stored at optimal room temperature.
              </p>
              <div className="flex flex-wrap items-center gap-6 text-[13.5px] text-[#35463C]">
                <span className="inline-flex items-center gap-2 font-medium">
                  <Droplets className="w-4 h-4 text-[#1D3729]" />
                  Calibrated measuring caps included
                </span>
                <span className="inline-flex items-center gap-2 font-medium">
                  <ShieldAlert className="w-4 h-4 text-[#1D3729]" />
                  Child-resistant safety seals
                </span>
              </div>
            </div>
            <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-[#E3ECE5] order-1 lg:order-2">
              <SafeImage
                src={PHARMACY_SYRUPS_IMAGE}
                alt="Glass medical syrup bottles with white caps and sage green labels"
                className="w-full h-full object-cover"
                fallbackTitle="Syrup Bottles"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SYRUP_BOTTLES.map((syrup) => (
              <article
                key={syrup.id}
                className="group flex flex-col bg-white rounded-[28px] border border-[#DCE3DD] overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-22px_rgba(21,39,29,0.18)]"
              >
                <div className="relative aspect-[4/3] w-full bg-[#E3ECE5] overflow-hidden">
                  <SafeImage
                    src={syrup.image}
                    alt={`${syrup.name} ${syrup.volume} glass bottle`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    fallbackTitle={syrup.name}
                  />
                  <span className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-white/92 backdrop-blur-sm text-[12px] font-bold text-[#1D3729] tabular-nums shadow-sm">
                    {syrup.volume}
                  </span>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center justify-between gap-2 text-[12.5px] text-[#6F8877] font-semibold mb-1.5">
                    <span>{syrup.purpose}</span>
                    <span>{syrup.prescription}</span>
                  </div>

                  <h3 className="text-[19px] font-bold text-[#0F1813] mb-1">
                    {syrup.name}
                  </h3>
                  <p className="text-[13px] text-[#6F7D74] mb-3.5">
                    {syrup.ageGroup} · {syrup.flavor} flavor
                  </p>

                  <p className="text-[14px] leading-[1.6] text-[#526158] flex-1 mb-5">
                    {syrup.dosageNote}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-[#EDF1EE] mb-4">
                    <span className="text-[12.5px] text-[#6F7D74]">Bottle price</span>
                    <span className="text-[16px] font-bold text-[#1D3729] tabular-nums">
                      {syrup.price}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setOrderProduct({
                          id: syrup.id,
                          name: syrup.name,
                          kind: 'Syrup',
                          subtitle: `${syrup.volume} · ${syrup.flavor} flavor`,
                          price: syrup.price,
                          image: syrup.image,
                          prescription: syrup.prescription,
                        })
                      }
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Order Now</span>
                    </button>
                    <a
                      href={buildWhatsAppLink(`${syrup.name} (${syrup.volume})`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Ask Pharmacist on WhatsApp"
                      aria-label={`Ask Pharmacist about ${syrup.name} on WhatsApp`}
                      className="w-10 h-10 rounded-full bg-[#E3ECE5] hover:bg-[#D5E2D7] text-[#1D3729] flex items-center justify-center transition-colors shrink-0"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================== */}
      {/* SECTION 3: INJECTIONS (VIALS, AMPOULES & IV DRIPS)  */}
      {/* =================================================== */}
      <section id="injections-section" className="scroll-mt-24 py-16 lg:py-20">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="rounded-[32px] bg-white border border-[#E2E8E3] overflow-hidden soft-elevated grid grid-cols-1 lg:grid-cols-12 items-stretch mb-10">
            <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto bg-[#E3ECE5]">
              <SafeImage
                src={PHARMACY_INJECTIONS_IMAGE}
                alt="Sterile glass injection vials, ampoules, syringes, and white and green medical boxes"
                className="w-full h-full object-cover"
                fallbackTitle="Injections & Vials"
              />
            </div>
            <div className="lg:col-span-7 p-5 sm:p-10 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#1D3729] text-white flex items-center justify-center shrink-0">
                  <Syringe className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-[12.5px] font-semibold text-[#6F8877]">Section 03</p>
                  <h2 className="text-[clamp(1.4rem,2.8vw,2.3rem)] font-bold tracking-[-0.03em] text-[#0F1813] leading-tight">
                    Injections (Vials, Ampoules &amp; IV)
                  </h2>
                </div>
              </div>
              <p className="text-[15px] leading-[1.68] text-[#526158] max-w-xl mb-5">
                Sterile single-use vials, ampoules, IV infusions, and vaccines kept under verified cold-chain storage and administered solely by Dr. Saleem Tabani’s qualified nursing team.
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#35463C] mb-6">
                <span className="inline-flex items-center gap-2 font-medium">
                  <ThermometerSnowflake className="w-4 h-4 text-[#1D3729]" />
                  2–8°C Cold-chain monitored
                </span>
                <span className="inline-flex items-center gap-2 font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#1D3729]" />
                  Single-use sterile syringes
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {INJECTION_CATEGORIES.map((cat) => {
                  const active = cat === injectionCategory;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setInjectionCategory(cat)}
                      className={`px-3.5 py-2 rounded-full text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#1D3729] text-white'
                          : 'bg-[#F0F5F1] text-[#4C5C52] hover:bg-[#E3ECE5] hover:text-[#1D3729]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInjections.map((inj) => (
              <article
                key={inj.id}
                className="group flex flex-col bg-white rounded-[28px] border border-[#E2E8E3] overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-22px_rgba(21,39,29,0.18)]"
              >
                <div className="relative aspect-[4/3] w-full bg-[#E8EFE9] overflow-hidden">
                  <SafeImage
                    src={inj.image}
                    alt={`${inj.name} ${inj.route}`}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    fallbackTitle={inj.name}
                  />
                  <span className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-white/92 backdrop-blur-sm text-[11.5px] font-bold text-[#1D3729] shadow-sm">
                    {inj.prescription}
                  </span>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center justify-between gap-2 text-[12.5px] font-semibold text-[#6F8877] mb-1.5">
                    <span>{inj.category}</span>
                    <span className="text-[#4E6557]">{inj.storage}</span>
                  </div>

                  <h3 className="text-[19px] font-bold text-[#0F1813] mb-1">
                    {inj.name}
                  </h3>
                  <p className="text-[13px] text-[#6F7D74] mb-3.5 tabular-nums">
                    {inj.route} · {inj.packSize}
                  </p>

                  <p className="text-[14px] leading-[1.6] text-[#526158] flex-1 mb-5">
                    {inj.usage}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-[#EDF1EE] mb-4">
                    <span className="text-[12.5px] text-[#6F7D74]">Indicative price</span>
                    <span className="text-[16px] font-bold text-[#1D3729] tabular-nums">
                      {inj.price}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setOrderProduct({
                          id: inj.id,
                          name: inj.name,
                          kind: 'Injection',
                          subtitle: `${inj.route} · ${inj.packSize}`,
                          price: inj.price,
                          image: inj.image,
                          prescription: inj.prescription,
                        })
                      }
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Order Now</span>
                    </button>
                    <a
                      href={buildWhatsAppLink(`${inj.name} (${inj.route})`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Ask Pharmacist on WhatsApp"
                      aria-label={`Ask Pharmacist about ${inj.name} on WhatsApp`}
                      className="w-10 h-10 rounded-full bg-[#F0F5F1] hover:bg-[#E0EAE2] text-[#1D3729] flex items-center justify-center transition-colors shrink-0"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Safety Disclaimer Banner */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-4">
        <div className="rounded-[28px] bg-[#1D3729] text-white p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-[20px] font-bold mb-1.5">
              Always consult before starting new medicine or injections
            </h2>
            <p className="text-[14.5px] leading-relaxed text-[#D7E3DC]">
              Prices shown are indicative for guidance. Injections, IV drips, and prescription medicines are dispensed and administered strictly with a valid doctor’s prescription by our licensed clinic staff.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('appointments')}
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-[#EDF2EE] text-[#1D3729] text-[14px] font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <span>Book Consultation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Order Modal */}
      <OrderMedicineModal
        product={orderProduct}
        onClose={() => setOrderProduct(null)}
        onOrderPlaced={handleOrderPlaced}
      />

      {/* Saved Orders Modal */}
      {showOrdersDrawer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1813]/65 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="My medicine orders"
          onClick={() => setShowOrdersDrawer(false)}
        >
          <div
            className="bg-white rounded-[30px] max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1D3729] text-white px-6 py-5 flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5" />
                <h2 className="text-[18px] font-bold">My Orders ({orders.length})</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowOrdersDrawer(false)}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
                aria-label="Close orders list"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3.5">
              {orders.length === 0 ? (
                <p className="text-center text-[14px] text-[#6F7D74] py-8">
                  You have no saved medicine orders yet.
                </p>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-[#DCE3DD] bg-[#F7FAF8] p-4 flex items-center gap-4"
                  >
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#E3ECE5] shrink-0">
                      <SafeImage
                        src={order.productImage}
                        alt={order.productName}
                        className="w-full h-full object-cover"
                        fallbackTitle={order.productName}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11.5px] font-semibold text-[#6F8877] tabular-nums">
                        {order.id} ·{' '}
                        {Number.isNaN(Date.parse(order.createdAt))
                          ? order.createdAt
                          : new Date(order.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                      </p>
                      <p className="text-[14.5px] font-bold text-[#0F1813] truncate">
                        {order.productName}
                      </p>
                      <p className="text-[12.5px] text-[#526158] tabular-nums">
                        Qty {order.quantity} · {order.fulfillment} ·{' '}
                        <span className="font-bold text-[#1D3729]">
                          {formatPricePkr(order.totalPrice)}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveOrder(order.id)}
                      className="w-8 h-8 rounded-full bg-white border border-[#DCE3DD] hover:bg-[#FDF1F1] hover:border-[#EFCACA] text-[#6F7D74] hover:text-[#9E2A2B] flex items-center justify-center cursor-pointer shrink-0"
                      aria-label={`Remove order ${order.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
