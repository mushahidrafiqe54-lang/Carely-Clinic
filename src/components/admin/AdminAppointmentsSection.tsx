import { useMemo, useState, type FormEvent } from 'react';
import {
  CalendarDays,
  List,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useClinicData } from '../../context/ClinicDataContext';
import type { AppointmentRecord } from '../../types';

const STATUS_BADGE: Record<AppointmentRecord['status'], string> = {
  Pending: 'bg-amber-100 text-amber-800',
  Confirmed: 'bg-[#E3ECE5] text-[#1D3729]',
  Completed: 'bg-[#EDF3EE] text-[#2B4E3B]',
  Cancelled: 'bg-red-100 text-red-700',
};

export function AdminAppointmentsSection() {
  const {
    appointments,
    doctors,
    services,
    timeSlots,
    addAdminAppointment,
    updateAppointmentStatus,
    rescheduleAppointment,
    deleteAppointment,
  } = useClinicData();

  const [statusFilter, setStatusFilter] = useState<'All' | AppointmentRecord['status']>('All');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('table');
  const [viewing, setViewing] = useState<AppointmentRecord | null>(null);
  const [rescheduling, setRescheduling] = useState<AppointmentRecord | null>(null);
  const [resDate, setResDate] = useState('');
  const [resTime, setResTime] = useState('');
  const [addOpen, setAddOpen] = useState(false);

  // Add form state
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newDoctorId, setNewDoctorId] = useState(doctors[0]?.id ?? '');
  const [newServiceId, setNewServiceId] = useState(services[0]?.id ?? '');
  const [newDate, setNewDate] = useState(new Date().toISOString().slice(0, 10));
  const [newTime, setNewTime] = useState('10:00 AM');
  const [newNotes, setNewNotes] = useState('');

  const flatSlots = useMemo(() => timeSlots.flatMap((g) => g.slots), [timeSlots]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((a) => {
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.patientName.toLowerCase().includes(q) ||
        a.phoneNumber.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q)
      );
    });
  }, [appointments, statusFilter, search]);

  const groupedByDate = useMemo(() => {
    const map = new Map<string, AppointmentRecord[]>();
    filtered.forEach((a) => {
      const list = map.get(a.date) ?? [];
      list.push(a);
      map.set(a.date, list);
    });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  const getDoctorName = (id: string) =>
    doctors.find((d) => d.id === id)?.name ?? 'Clinic Physician';
  const getServiceTitle = (id: string) =>
    services.find((s) => s.id === id)?.title ?? 'Consultation';

  const handleOpenReschedule = (apt: AppointmentRecord) => {
    setRescheduling(apt);
    setResDate(apt.date);
    setResTime(apt.time);
  };

  const handleConfirmReschedule = (e: FormEvent) => {
    e.preventDefault();
    if (!rescheduling || !resDate || !resTime) return;
    rescheduleAppointment(rescheduling.id, resDate, resTime);
    setRescheduling(null);
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    addAdminAppointment({
      patientName: newName.trim(),
      phoneNumber: newPhone.trim(),
      doctorId: newDoctorId || doctors[0]?.id || '',
      serviceId: newServiceId || services[0]?.id || '',
      date: newDate,
      time: newTime,
      notes: newNotes.trim() || undefined,
      status: 'Confirmed',
    });
    setNewName('');
    setNewPhone('');
    setNewNotes('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1813]">
            Appointments Management
          </h1>
          <p className="text-[13.5px] text-[#526158]">
            Confirm, reschedule, complete, or cancel patient bookings submitted from the website.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'table' ? 'calendar' : 'table')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13px] font-semibold cursor-pointer"
          >
            {viewMode === 'table' ? <CalendarDays className="w-4 h-4" /> : <List className="w-4 h-4" />}
            <span>{viewMode === 'table' ? 'View Calendar' : 'Table View'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#DCE3DD] hover:bg-[#EDF3EE] text-[#1D3729] text-[13px] font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Booking</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white rounded-2xl border border-[#DCE3DD] p-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold cursor-pointer transition-colors ${
                statusFilter === tab
                  ? 'bg-[#1D3729] text-white'
                  : 'text-[#526158] hover:bg-[#EDF3EE] hover:text-[#1D3729]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[#6F8877] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient or phone..."
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#F6F7F4] border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13px]"
          />
        </div>
      </div>

      {viewMode === 'table' ? (
        <div className="bg-white rounded-2xl border border-[#DCE3DD] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13.5px]">
              <thead className="bg-[#EDF3EE] text-[#526158] text-[12px] uppercase tracking-[0.03em]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Patient Name</th>
                  <th className="px-4 py-3.5 font-semibold">Phone</th>
                  <th className="px-4 py-3.5 font-semibold">Service / Doctor</th>
                  <th className="px-4 py-3.5 font-semibold">Date &amp; Time</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF3F0]">
                {filtered.map((apt) => (
                  <tr key={apt.id} className="hover:bg-[#F6F7F4]">
                    <td className="px-5 py-3.5 font-semibold text-[#0F1813] whitespace-nowrap">
                      {apt.patientName}
                    </td>
                    <td className="px-4 py-3.5 text-[#526158] tabular-nums whitespace-nowrap">
                      {apt.phoneNumber}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-medium text-[#0F1813]">{getServiceTitle(apt.serviceId)}</p>
                      <p className="text-[12px] text-[#6F8877]">{getDoctorName(apt.doctorId)}</p>
                    </td>
                    <td className="px-4 py-3.5 text-[#526158] tabular-nums whitespace-nowrap">
                      {apt.date}, {apt.time}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-[11.5px] font-semibold ${
                          STATUS_BADGE[apt.status]
                        }`}
                      >
                        {apt.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {apt.status === 'Pending' && (
                          <button
                            type="button"
                            onClick={() => updateAppointmentStatus(apt.id, 'Confirmed')}
                            className="px-2.5 py-1.5 rounded-lg bg-[#1D3729] hover:bg-[#14271D] text-white text-[12px] font-semibold cursor-pointer"
                          >
                            Confirm
                          </button>
                        )}
                        {apt.status === 'Confirmed' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleOpenReschedule(apt)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#EDF3EE] hover:bg-[#D5E3D8] text-[#1D3729] text-[12px] font-semibold cursor-pointer"
                            >
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() => updateAppointmentStatus(apt.id, 'Completed')}
                              className="px-2.5 py-1.5 rounded-lg bg-[#2B4E3B] hover:bg-[#1D3729] text-white text-[12px] font-semibold cursor-pointer"
                            >
                              Complete
                            </button>
                          </>
                        )}
                        {(apt.status === 'Pending' || apt.status === 'Confirmed') && (
                          <button
                            type="button"
                            onClick={() => updateAppointmentStatus(apt.id, 'Cancelled')}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[12px] font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setViewing(apt)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#1D3729] hover:bg-[#14271D] text-white text-[12px] font-semibold cursor-pointer"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteAppointment(apt.id)}
                          aria-label="Delete appointment"
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-[#526158]">
                      No appointments match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByDate.map(([dateKey, items]) => (
            <div key={dateKey} className="bg-white rounded-2xl border border-[#DCE3DD] p-5 shadow-xs">
              <h3 className="text-[15px] font-bold text-[#1D3729] mb-3 tabular-nums">
                {dateKey} ({items.length} booking{items.length > 1 ? 's' : ''})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {items.map((apt) => (
                  <div
                    key={apt.id}
                    className="rounded-xl border border-[#DCE3DD] bg-[#F6F7F4] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-bold text-[#0F1813] tabular-nums">
                        {apt.time}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_BADGE[apt.status]}`}>
                        {apt.status}
                      </span>
                    </div>
                    <p className="text-[14px] font-semibold text-[#0F1813]">{apt.patientName}</p>
                    <p className="text-[12px] text-[#526158]">{getServiceTitle(apt.serviceId)} · {getDoctorName(apt.doctorId)}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Detail Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setViewing(null)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[18px] font-bold text-[#0F1813]">Appointment Details</h3>
              <button type="button" onClick={() => setViewing(null)} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-[14px]">
              <p><span className="font-semibold">Booking ID:</span> {viewing.id}</p>
              <p><span className="font-semibold">Patient:</span> {viewing.patientName}</p>
              <p><span className="font-semibold">Phone:</span> {viewing.phoneNumber}</p>
              <p><span className="font-semibold">Doctor:</span> {getDoctorName(viewing.doctorId)}</p>
              <p><span className="font-semibold">Service:</span> {getServiceTitle(viewing.serviceId)}</p>
              <p><span className="font-semibold">Date &amp; Time:</span> {viewing.date} at {viewing.time}</p>
              <p><span className="font-semibold">Status:</span> {viewing.status}</p>
              {viewing.notes && <p><span className="font-semibold">Notes:</span> {viewing.notes}</p>}
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduling && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setRescheduling(null)}>
          <form
            onSubmit={handleConfirmReschedule}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-[18px] font-bold text-[#0F1813]">
              Reschedule: {rescheduling.patientName}
            </h3>
            <label className="block">
              <span className="block text-[12px] font-semibold mb-1">New Date</span>
              <input type="date" value={resDate} onChange={(e) => setResDate(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none" required />
            </label>
            <label className="block">
              <span className="block text-[12px] font-semibold mb-1">New Time</span>
              <select value={resTime} onChange={(e) => setResTime(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none">
                {flatSlots.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRescheduling(null)} className="px-4 py-2 rounded-xl border border-[#DCE3DD] text-[13px] font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13px] font-semibold cursor-pointer">Save Time</button>
            </div>
          </form>
        </div>
      )}

      {/* Add Booking Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4" onClick={() => setAddOpen(false)}>
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#0F1813]">Add New Appointment</h3>
              <button type="button" onClick={() => setAddOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Patient Name" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" required />
            <input type="text" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="Phone Number" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" required />
            <select value={newServiceId} onChange={(e) => setNewServiceId(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]">
              {services.map((s) => (
                <option key={s.id} value={s.id}>{s.title}</option>
              ))}
            </select>
            <select value={newDoctorId} onChange={(e) => setNewDoctorId(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]">
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" required />
              <select value={newTime} onChange={(e) => setNewTime(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]">
                {flatSlots.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>
            <textarea rows={2} value={newNotes} onChange={(e) => setNewNotes(e.target.value)} placeholder="Optional visit notes..." className="w-full px-3 py-2 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 rounded-xl border border-[#DCE3DD] text-[13px] font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13px] font-semibold cursor-pointer">Create Booking</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
