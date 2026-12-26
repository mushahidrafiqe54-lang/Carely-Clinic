import { useState, type ReactNode } from 'react';
import {
  Bell,
  Building2,
  CalendarCheck,
  ChevronDown,
  ExternalLink,
  FileText,
  HeartPulse,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Phone,
  Pill,
  Star,
  Stethoscope,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useClinicData } from '../../context/ClinicDataContext';
import type { AdminSectionId, PageId } from '../../types';

interface AdminLayoutProps {
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
  onOpenWebsitePage: (page: PageId) => void;
  children: ReactNode;
}

export const ADMIN_NAV_ITEMS: {
  id: AdminSectionId;
  label: string;
  websitePage: PageId;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Home (Dashboard)', websitePage: 'home', icon: Home },
  { id: 'services', label: 'Services', websitePage: 'services', icon: Stethoscope },
  { id: 'medicines', label: 'Medicines', websitePage: 'medicines', icon: Pill },
  { id: 'videos', label: 'Videos', websitePage: 'videos', icon: Video },
  { id: 'about', label: 'About', websitePage: 'about', icon: Users },
  { id: 'clinic', label: 'Clinic', websitePage: 'clinic', icon: Building2 },
  { id: 'reviews', label: 'Reviews', websitePage: 'reviews', icon: Star },
  { id: 'blog', label: 'Blog', websitePage: 'blog', icon: FileText },
  { id: 'contact', label: 'Contact', websitePage: 'contact', icon: Phone },
  { id: 'appointments', label: 'Appointments', websitePage: 'appointments', icon: CalendarCheck },
  { id: 'logins', label: 'Patient Logins', websitePage: 'login', icon: LogIn },
];

export function AdminLayout({
  activeSection,
  onSelectSection,
  onOpenWebsitePage,
  children,
}: AdminLayoutProps) {
  const { adminUser, logoutAdmin, appointments, orders, patientLogins } = useClinicData();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const pendingAppointments = appointments.filter((a) => a.status === 'Pending');
  const pendingOrders = orders.filter((o) => o.status === 'Order Placed');
  const totalAlerts = pendingAppointments.length + pendingOrders.length;

  const currentItem =
    ADMIN_NAV_ITEMS.find((i) => i.id === activeSection) ?? ADMIN_NAV_ITEMS[0];

  const handleNavClick = (id: AdminSectionId) => {
    onSelectSection(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F6F7F4] text-[#0F1813] overflow-x-clip">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Deep Forest Pine Left Sidebar (matching website hero/footer theme) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[252px] shrink-0 bg-gradient-to-b from-[#1D3729] via-[#172C21] to-[#0F2017] text-white flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Clinic Brand */}
        <div className="h-[74px] px-5 flex items-center justify-between border-b border-white/10">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-3 text-left cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-white text-[#1D3729] flex items-center justify-center shrink-0 shadow-sm">
              <HeartPulse className="w-5 h-5" strokeWidth={2} />
            </span>
            <span className="leading-tight">
              <span className="block text-[14px] font-bold tracking-[-0.01em] whitespace-nowrap">
                Dr. Saleem Tabani
              </span>
              <span className="block text-[11px] font-medium text-[#B7CEC0]">
                Medical Care Admin
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 text-white cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links — Exact same pages as website */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeSection;
            const badgeCount =
              item.id === 'appointments'
                ? pendingAppointments.length
                : item.id === 'medicines'
                ? pendingOrders.length
                : item.id === 'logins'
                ? patientLogins.length
                : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#2B4E3B] text-white font-semibold shadow-[0_8px_18px_-8px_rgba(0,0,0,0.45)] border border-[#8FA897]/25'
                    : 'text-[#D7E3DC] hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {badgeCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                      isActive
                        ? 'bg-white text-[#1D3729]'
                        : 'bg-[#E3ECE5] text-[#1D3729]'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-white/10 space-y-1">
          <button
            type="button"
            onClick={() => onOpenWebsitePage(currentItem.websitePage)}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-[#D7E3DC] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            <span>Open Live Page</span>
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-[#FFD3D3] hover:bg-red-500/20 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean White Top Header */}
        <header className="sticky top-0 z-30 h-[74px] bg-white border-b border-[#DCE3DD] px-4 sm:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-xl bg-[#EDF3EE] text-[#1D3729] flex items-center justify-center cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#6F8877] truncate">
                Website Page Manager
              </p>
              <h2 className="text-[18px] font-bold text-[#0F1813] leading-tight truncate">
                {currentItem.label}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenWebsitePage(currentItem.websitePage)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EDF3EE] hover:bg-[#D5E3D8] text-[#1D3729] text-[12.5px] font-semibold transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Website</span>
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative w-10 h-10 rounded-xl bg-[#F6F7F4] hover:bg-[#EDF3EE] text-[#1D3729] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4.5 h-4.5" />
                {totalAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1D3729] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {totalAlerts}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="fixed inset-x-4 top-[78px] sm:inset-x-auto sm:top-full sm:absolute sm:right-0 sm:mt-2 sm:w-80 bg-white rounded-2xl shadow-xl border border-[#DCE3DD] overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-[#EBF0EC] flex items-center justify-between">
                    <p className="text-[13.5px] font-bold text-[#0F1813]">
                      Clinic Alerts
                    </p>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[12px] text-[#526158] hover:text-[#0F1813] cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-[#EFF3F0]">
                    {pendingAppointments.length === 0 && pendingOrders.length === 0 && (
                      <p className="p-4 text-[13px] text-[#526158] text-center">
                        No pending requests right now.
                      </p>
                    )}
                    {pendingAppointments.slice(0, 4).map((apt) => (
                      <button
                        key={apt.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          handleNavClick('appointments');
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F6F7F4] cursor-pointer"
                      >
                        <p className="text-[13px] font-semibold text-[#0F1813]">
                          Pending Appointment: {apt.patientName}
                        </p>
                        <p className="text-[12px] text-[#526158] tabular-nums">
                          {apt.date} · {apt.time}
                        </p>
                      </button>
                    ))}
                    {pendingOrders.slice(0, 3).map((ord) => (
                      <button
                        key={ord.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          handleNavClick('medicines');
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-[#F6F7F4] cursor-pointer"
                      >
                        <p className="text-[13px] font-semibold text-[#0F1813]">
                          New Order: {ord.productName}
                        </p>
                        <p className="text-[12px] text-[#526158]">
                          {ord.customerName} · Qty {ord.quantity}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Admin Avatar */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-[#DCE3DD]">
              <span className="w-9 h-9 rounded-full bg-[#1D3729] text-white text-[13px] font-bold flex items-center justify-center shrink-0">
                ST
              </span>
              <div className="hidden md:block leading-tight">
                <p className="text-[13px] font-bold text-[#0F1813]">
                  {adminUser?.name ?? 'Admin'}
                </p>
                <p className="text-[11px] text-[#6F8877]">
                  {adminUser?.role ?? 'Super Admin'}
                </p>
              </div>
              <ChevronDown className="hidden md:block w-3.5 h-3.5 text-[#6F8877]" />
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
