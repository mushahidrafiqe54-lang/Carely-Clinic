import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FilePlus2,
  ImagePlus,
  Pill,
  Plus,
  RotateCcw,
  Save,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useClinicData } from '../../context/ClinicDataContext';
import type { AdminSectionId } from '../../types';

interface AdminDashboardProps {
  onNavigateSection: (section: AdminSectionId) => void;
}

const STATUS_BADGE: Record<string, string> = {
  Pending: 'bg-amber-100 text-amber-800',
  Confirmed: 'bg-[#E3ECE5] text-[#1D3729]',
  Completed: 'bg-[#EDF3EE] text-[#2B4E3B]',
  Cancelled: 'bg-red-100 text-red-700',
};

export function AdminDashboard({ onNavigateSection }: AdminDashboardProps) {
  const {
    appointments,
    orders,
    services,
    medicineTablets,
    syrupBottles,
    injections,
    videos,
    doctors,
    nurses,
    medicalStaff,
    clinicSpaces,
    reviews,
    blogArticles,
    patientLogins,
    homeContent,
    updateHomeContent,
    resetAllDemoData,
  } = useClinicData();

  const [homeForm, setHomeForm] = useState(homeContent);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setHomeForm(homeContent);
  }, [homeContent]);

  const todayIso = new Date().toISOString().slice(0, 10);
  const todaysCount = appointments.filter((a) => a.date === todayIso).length;
  const pendingCount = appointments.filter((a) => a.status === 'Pending').length;
  const confirmedCount = appointments.filter((a) => a.status === 'Confirmed').length;
  const totalMedicines =
    medicineTablets.length + syrupBottles.length + injections.length;

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleSaveHome = (e: FormEvent) => {
    e.preventDefault();
    updateHomeContent(homeForm);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <div className="space-y-6">
      {/* Top Welcome Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-bold tracking-[-0.025em] text-[#0F1813]">
            Dashboard
          </h1>
          <p className="text-[14px] text-[#526158]">
            Welcome back, Admin! Everything you edit here updates the live website immediately.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-white border border-[#DCE3DD] text-[12px] sm:text-[13px] font-semibold text-[#1D3729] self-start sm:self-auto shadow-xs">
          <Calendar className="w-4 h-4 text-[#1D3729] shrink-0" />
          <span>{formattedDate}</span>
        </div>
      </div>

      {/* 4 KPI Summary Cards — Website Forest Pine & Sage Palette */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#DCE3DD] p-5 flex items-center gap-4 shadow-xs">
          <span className="w-12 h-12 rounded-full bg-[#1D3729] text-white flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </span>
          <div>
            <p className="text-[12.5px] font-medium text-[#526158]">Today&apos;s Appointments</p>
            <p className="text-[26px] font-bold text-[#0F1813] leading-tight tabular-nums">
              {todaysCount}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE3DD] p-5 flex items-center gap-4 shadow-xs">
          <span className="w-12 h-12 rounded-full bg-[#2B4E3B] text-white flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </span>
          <div>
            <p className="text-[12.5px] font-medium text-[#526158]">Pending Requests</p>
            <p className="text-[26px] font-bold text-[#0F1813] leading-tight tabular-nums">
              {pendingCount}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE3DD] p-5 flex items-center gap-4 shadow-xs">
          <span className="w-12 h-12 rounded-full bg-[#E3ECE5] text-[#1D3729] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </span>
          <div>
            <p className="text-[12.5px] font-medium text-[#526158]">Confirmed Visits</p>
            <p className="text-[26px] font-bold text-[#0F1813] leading-tight tabular-nums">
              {confirmedCount}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE3DD] p-5 flex items-center gap-4 shadow-xs">
          <span className="w-12 h-12 rounded-full bg-[#8FA897] text-[#1D3729] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </span>
          <div>
            <p className="text-[12.5px] font-medium text-[#526158]">Medicine Orders</p>
            <p className="text-[26px] font-bold text-[#0F1813] leading-tight tabular-nums">
              {orders.length}
            </p>
          </div>
        </div>
      </div>

      {/* Main Split: Recent Appointments + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#DCE3DD] overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-[#EBF0EC] flex items-center justify-between gap-4">
            <h3 className="text-[16px] font-bold text-[#0F1813]">
              Recent Appointments
            </h3>
            <button
              type="button"
              onClick={() => onNavigateSection('appointments')}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#1D3729] hover:underline cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13.5px]">
              <thead className="bg-[#EDF3EE] text-[#526158] text-[12px] uppercase tracking-[0.03em]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Patient Name</th>
                  <th className="px-4 py-3 font-semibold">Phone</th>
                  <th className="px-4 py-3 font-semibold">Date &amp; Time</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F0]">
                {appointments.slice(0, 5).map((apt) => (
                  <tr key={apt.id} className="hover:bg-[#F6F7F4]">
                    <td className="px-5 py-3.5 font-semibold text-[#0F1813] whitespace-nowrap">
                      {apt.patientName}
                    </td>
                    <td className="px-4 py-3.5 text-[#526158] tabular-nums whitespace-nowrap">
                      {apt.phoneNumber}
                    </td>
                    <td className="px-4 py-3.5 text-[#526158] tabular-nums whitespace-nowrap">
                      {apt.date} · {apt.time}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-[11.5px] font-semibold ${
                          STATUS_BADGE[apt.status] ?? 'bg-[#EDF3EE] text-[#1D3729]'
                        }`}
                      >
                        {apt.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onNavigateSection('appointments')}
                        className="text-[12.5px] font-semibold text-[#1D3729] hover:underline cursor-pointer"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
                {appointments.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-[#526158]">
                      No appointments yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#DCE3DD] p-5 shadow-xs flex flex-col">
          <h3 className="text-[16px] font-bold text-[#0F1813] mb-4">
            Quick Actions
          </h3>
          <div className="space-y-2.5 flex-1">
            {[
              { label: 'Add Service', icon: Stethoscope, target: 'services' as AdminSectionId },
              { label: 'Manage Medicines', icon: Pill, target: 'medicines' as AdminSectionId },
              { label: 'Add Blog Post', icon: FilePlus2, target: 'blog' as AdminSectionId },
              { label: 'Update Clinic & Gallery', icon: ImagePlus, target: 'clinic' as AdminSectionId },
              { label: 'Manage Videos', icon: Plus, target: 'videos' as AdminSectionId },
              { label: 'View Patient Logins', icon: Users, target: 'logins' as AdminSectionId },
            ].map(({ label, icon: Icon, target }) => (
              <button
                key={label}
                type="button"
                onClick={() => onNavigateSection(target)}
                className="w-full h-11 px-4 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Website Pages Summary Grid */}
      <div className="bg-white rounded-2xl border border-[#DCE3DD] p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-[16px] font-bold text-[#0F1813]">
            All Website Pages Overview
          </h3>
          <button
            type="button"
            onClick={resetAllDemoData}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCE3DD] text-[12px] font-semibold text-[#526158] hover:bg-[#EDF3EE] hover:text-[#1D3729] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>

        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: 'Services', count: `${services.length} items`, target: 'services' as AdminSectionId },
            { label: 'Medicines', count: `${totalMedicines} items`, target: 'medicines' as AdminSectionId },
            { label: 'Videos', count: `${videos.length} videos`, target: 'videos' as AdminSectionId },
            { label: 'About Team', count: `${doctors.length + nurses.length + medicalStaff.length} staff`, target: 'about' as AdminSectionId },
            { label: 'Clinic Spaces', count: `${clinicSpaces.length} rooms`, target: 'clinic' as AdminSectionId },
            { label: 'Reviews', count: `${reviews.length} reviews`, target: 'reviews' as AdminSectionId },
            { label: 'Blog Articles', count: `${blogArticles.length} posts`, target: 'blog' as AdminSectionId },
            { label: 'Appointments', count: `${appointments.length} total`, target: 'appointments' as AdminSectionId },
            { label: 'Contact Info', count: 'Live synced', target: 'contact' as AdminSectionId },
            { label: 'Medicine Orders', count: `${orders.length} orders`, target: 'medicines' as AdminSectionId },
            { label: 'Patient Logins', count: `${patientLogins.length} emails`, target: 'logins' as AdminSectionId },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigateSection(item.target)}
              className="text-left p-3.5 rounded-xl bg-[#F6F7F4] hover:bg-[#E3ECE5] border border-[#DCE3DD] transition-colors cursor-pointer"
            >
              <p className="text-[13.5px] font-bold text-[#0F1813]">{item.label}</p>
              <p className="text-[12px] font-medium text-[#1D3729] mt-0.5 tabular-nums">
                {item.count}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Home Page Hero & Intro Editor */}
      <form
        onSubmit={handleSaveHome}
        className="bg-white rounded-2xl border border-[#DCE3DD] p-5 sm:p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-[16px] font-bold text-[#0F1813]">
              Home Page Content
            </h3>
            <p className="text-[13px] text-[#526158]">
              Update the hero headline, clinic stats, and welcome section shown on the Home page.
            </p>
          </div>
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E3ECE5] text-[#1D3729] text-[12px] font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Saved to live website
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <label className="block">
            <span className="block text-[12px] font-semibold text-[#2E4035] mb-1">Tagline</span>
            <input
              type="text"
              value={homeForm.tagline}
              onChange={(e) => setHomeForm({ ...homeForm, tagline: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]"
            />
          </label>
          <label className="block">
            <span className="block text-[12px] font-semibold text-[#2E4035] mb-1">Happy Patients Stat</span>
            <input
              type="text"
              value={homeForm.happyPatientsCount}
              onChange={(e) => setHomeForm({ ...homeForm, happyPatientsCount: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]"
            />
          </label>
          <label className="block">
            <span className="block text-[12px] font-semibold text-[#2E4035] mb-1">Next Available Badge</span>
            <input
              type="text"
              value={homeForm.nextAvailableTime}
              onChange={(e) => setHomeForm({ ...homeForm, nextAvailableTime: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]"
            />
          </label>
          <label className="block sm:col-span-2 lg:col-span-3">
            <span className="block text-[12px] font-semibold text-[#2E4035] mb-1">Hero Subtext</span>
            <input
              type="text"
              value={homeForm.subtext}
              onChange={(e) => setHomeForm({ ...homeForm, subtext: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="block text-[12px] font-semibold text-[#2E4035] mb-1">Intro Section Title</span>
            <input
              type="text"
              value={homeForm.introTitle}
              onChange={(e) => setHomeForm({ ...homeForm, introTitle: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]"
            />
          </label>
          <label className="block">
            <span className="block text-[12px] font-semibold text-[#2E4035] mb-1">Years of Care</span>
            <input
              type="text"
              value={homeForm.yearsOfCare}
              onChange={(e) => setHomeForm({ ...homeForm, yearsOfCare: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]"
            />
          </label>
          <label className="block sm:col-span-2 lg:col-span-3">
            <span className="block text-[12px] font-semibold text-[#2E4035] mb-1">Intro Paragraph</span>
            <textarea
              rows={2}
              value={homeForm.introDescription}
              onChange={(e) => setHomeForm({ ...homeForm, introDescription: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]"
            />
          </label>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Update Home Page</span>
          </button>
        </div>
      </form>
    </div>
  );
}
