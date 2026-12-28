import { useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { ArrowRight, LogIn, Mail, MapPin, Menu, Phone, ShieldCheck, User as UserIcon, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineIndicator } from './OfflineIndicator';
import { ClinicAIAssistant } from './ClinicAIAssistant';
import { useClinicData } from '../context/ClinicDataContext';
import type { PageId } from '../types';

interface LayoutProps {
  activePage: PageId;
  authUser?: User | null;
  onNavigate: (page: PageId, options?: { doctorId?: string; serviceId?: string }) => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'medicines', label: 'Medicines' },
  { id: 'videos', label: 'Videos' },
  { id: 'about', label: 'About' },
  { id: 'clinic', label: 'Clinic' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'blog', label: 'Blog' },
  { id: 'ai', label: 'Ask AI' },
  { id: 'contact', label: 'Contact' },
];

export function Layout({ activePage, authUser, onNavigate, children }: LayoutProps) {
  const { contact } = useClinicData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLink = (page: PageId) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F4] text-[#0F1813] overflow-x-clip">
      {/* Header */}
      <header
        className={`sticky top-0 z-40 transition-colors duration-200 ${
          scrolled
            ? 'bg-[#F6F7F4]/92 backdrop-blur-md border-b border-[#DCE3DD]'
            : 'bg-[#F6F7F4]/90 backdrop-blur-sm border-b border-transparent'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 xl:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4 xl:gap-6">
          {/* Zone 1: Brand logo & wordmark */}
          <button
            type="button"
            onClick={() => handleLink('home')}
            className="flex items-center gap-2 sm:gap-2.5 cursor-pointer whitespace-nowrap shrink-0 min-w-0 group"
            aria-label="Dr. Saleem Tabani Clinic Home"
          >
            <BrandMark className="w-9 h-9 sm:w-11 sm:h-11 xl:w-12 xl:h-12 transition-transform duration-200 group-hover:scale-105 shrink-0" />
            <span className="text-[15px] min-[400px]:text-[16px] sm:text-[18px] xl:text-[19px] font-bold tracking-[-0.025em] text-[#0F1813] truncate max-w-[128px] min-[400px]:max-w-[160px] sm:max-w-none">
              Dr. Saleem Tabani
            </span>
          </button>

          {/* Zone 2: Clean single-line navigation links (xl+ so 1024px–1279px never overflows) */}
          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-2.5 2xl:gap-3.5"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLink(item.id)}
                  className={`relative py-2 text-[13px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'font-semibold text-[#0F1813]'
                      : 'font-medium text-[#526158] hover:text-[#1D3729]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-1/2 -translate-x-1/2 -bottom-0.5 w-1.5 h-1.5 rounded-full bg-[#1D3729]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Login + Install App + Book Visit Buttons (xl+) */}
          <div className="hidden xl:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleLink('login')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-[#DCE3DD] bg-white hover:border-[#1D3729] hover:bg-[#EDF3EE] text-[#1D3729] text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {authUser ? <UserIcon className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              <span>{authUser ? 'Account' : 'Login'}</span>
            </button>
            <PWAInstallButton variant="icon" enableLaunchBanner className="w-10 h-10" />
            <button
              type="button"
              onClick={() => handleLink('appointments')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#1D3729]/20 bg-[#E3ECE5] hover:bg-[#1D3729] text-[#1D3729] hover:text-white text-[13px] font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Book Visit</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile & Tablet menu bar (< xl) */}
          <div className="flex xl:hidden items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleLink('login')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#DCE3DD] bg-white text-[#1D3729] text-[12.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {authUser ? <UserIcon className="w-3.5 h-3.5" /> : <LogIn className="w-3.5 h-3.5" />}
              <span>{authUser ? 'Account' : 'Login'}</span>
            </button>
            <PWAInstallButton variant="icon" className="w-9 h-9 sm:w-10 sm:h-10" />
            <button
              type="button"
              onClick={() => handleLink('appointments')}
              className="inline-flex items-center gap-1 px-3 py-2 sm:px-3.5 rounded-full bg-[#1D3729] text-white text-[12.5px] sm:text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Book</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#E9EFEA] text-[#1D3729] flex items-center justify-center cursor-pointer shrink-0"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet navigation drawer */}
        {mobileOpen && (
          <div className="xl:hidden border-t border-[#DCE3DD] bg-[#FBFDF9] px-4 sm:px-6 py-4 sm:py-5 shadow-lg max-h-[calc(100dvh-4rem)] overflow-y-auto">
            <nav aria-label="Mobile navigation" className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleLink(item.id)}
                    className={`w-full text-left px-4 py-2.5 sm:py-3 rounded-xl text-[15px] transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#E3ECE5] text-[#1D3729] font-semibold'
                        : 'text-[#526158] hover:bg-[#EDF2EE] font-medium'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <div className="mt-4 pt-3 border-t border-[#DCE3DD] flex flex-col sm:flex-row gap-2.5">
              <PWAInstallButton variant="block" className="sm:flex-1" />
              <button
                type="button"
                onClick={() => handleLink('login')}
                className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-[#DCE3DD] bg-white text-[#1D3729] text-[14.5px] font-semibold cursor-pointer"
              >
                {authUser ? <UserIcon className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                <span>{authUser ? 'Account' : 'Login'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleLink('appointments')}
                className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#1D3729] text-white text-[14.5px] font-semibold cursor-pointer"
              >
                <span>Book Appointment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main page content */}
      <main className="flex-1 min-w-0">{children}</main>

      {/* Quiet Serene Footer */}
      <footer className="mt-14 sm:mt-20 border-t border-[#DCE3DD] bg-[#EFF3EF]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-9 lg:gap-8">
            <div className="sm:col-span-2 lg:col-span-4">
              <button
                type="button"
                onClick={() => handleLink('home')}
                className="flex items-center gap-2.5 mb-4 cursor-pointer"
              >
                <BrandMark className="w-11 h-11 sm:w-12 sm:h-12 shrink-0" />
                <span className="text-[18px] sm:text-[19px] font-bold tracking-[-0.025em] text-[#0F1813]">
                  Dr. Saleem Tabani
                </span>
              </button>
              <p className="text-[14px] leading-relaxed text-[#526158] max-w-xs mb-5">
                Accessible, compassionate, and personalized family healthcare — designed to feel calm and human at every visit.
              </p>
              <p className="font-script text-[26px] text-[#7D9786] leading-none mb-5">
                Healthier, happier you
              </p>
              <PWAInstallButton variant="pill" />
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-[13px] font-semibold text-[#0F1813] mb-4">
                Pages
              </h3>
              <ul className="space-y-2.5 text-[14px] text-[#526158]">
                <li>
                  <button type="button" onClick={() => handleLink('home')} className="hover:text-[#1D3729] cursor-pointer">
                    Home
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('about')} className="hover:text-[#1D3729] cursor-pointer">
                    About Doctor
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('services')} className="hover:text-[#1D3729] cursor-pointer">
                    Our Services
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('clinic')} className="hover:text-[#1D3729] cursor-pointer">
                    Our Clinic
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('login')} className="hover:text-[#1D3729] cursor-pointer">
                    {authUser ? 'Patient Account' : 'Patient Login'}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleLink('admin')}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#1D3729] hover:text-[#117A3D] cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Admin Panel</span>
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-[13px] font-semibold text-[#0F1813] mb-4">
                Patient Care
              </h3>
              <ul className="space-y-2.5 text-[14px] text-[#526158]">
                <li>
                  <button type="button" onClick={() => handleLink('appointments')} className="hover:text-[#1D3729] cursor-pointer">
                    Book Appointment
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('medicines')} className="hover:text-[#1D3729] cursor-pointer text-left">
                    Medicines, Syrups &amp; Injections
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('videos')} className="hover:text-[#1D3729] cursor-pointer">
                    Clinic Videos
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('reviews')} className="hover:text-[#1D3729] cursor-pointer">
                    Patient Reviews
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('blog')} className="hover:text-[#1D3729] cursor-pointer">
                    Health Blog
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('ai')} className="hover:text-[#1D3729] cursor-pointer">
                    Ask AI Assistant
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleLink('contact')} className="hover:text-[#1D3729] cursor-pointer">
                    Contact Us
                  </button>
                </li>
              </ul>
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <h3 className="text-[13px] font-semibold text-[#0F1813] mb-4">
                Visit Dr. Saleem Tabani Clinic
              </h3>
              <ul className="space-y-3 text-[14px] text-[#526158]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#1D3729] shrink-0 mt-0.5" />
                  <span>{contact.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#1D3729] shrink-0" />
                  <a href={contact.phoneHref} className="hover:text-[#1D3729] tabular-nums">
                    {contact.phoneDisplay}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#1D3729] shrink-0" />
                  <a href={`mailto:${contact.email}`} className="hover:text-[#1D3729] break-all">
                    {contact.email}
                  </a>
                </li>
              </ul>
              <div className="mt-5 pt-4 border-t border-[#DCE3DD] text-[13px] text-[#526158] flex flex-col gap-1 tabular-nums">
                {contact.hours.slice(0, 2).map((h) => (
                  <span key={h.day}>
                    {h.day}: {h.time}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 sm:mt-12 pt-6 border-t border-[#DCE3DD] flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-[12.5px] sm:text-[13px] text-[#6F7D74] text-center sm:text-left">
            <p>© {new Date().getFullYear()} Dr. Saleem Tabani Clinic. All rights reserved.</p>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
              <span>Patient Privacy First</span>
              <span aria-hidden="true">·</span>
              <span>Testimonials Shared With Permission</span>
            </div>
          </div>
        </div>
      </footer>
      <ClinicAIAssistant activePage={activePage} onNavigate={onNavigate} />
      <OfflineIndicator />
    </div>
  );
}
