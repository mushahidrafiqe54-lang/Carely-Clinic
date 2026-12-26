import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Phone,
  Trash2,
  User,
} from 'lucide-react';
import { useClinicData } from '../context/ClinicDataContext';
import { SafeImage } from '../components/SafeImage';
import type { AppointmentRecord } from '../types';

interface AppointmentPageProps {
  preselectedDoctorId?: string;
  preselectedServiceId?: string;
  appointments: AppointmentRecord[];
  onBookAppointment: (appointment: Omit<AppointmentRecord, 'id' | 'createdAt' | 'status'>) => AppointmentRecord;
  onCancelAppointment: (id: string) => void;
}

function getTomorrowIso(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatReadableDate(iso: string): string {
  if (!iso) return 'Select date';
  const [year, month, day] = iso.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function AppointmentPage({
  preselectedDoctorId,
  preselectedServiceId,
  appointments,
  onBookAppointment,
  onCancelAppointment,
}: AppointmentPageProps) {
  const {
    doctors: DOCTORS,
    services,
    timeSlots: AVAILABLE_TIME_SLOTS,
  } = useClinicData();
  const SERVICES = services.filter((s) => !s.hidden);
  const [patientName, setPatientName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [doctorId, setDoctorId] = useState(preselectedDoctorId || DOCTORS[0]?.id || '');
  const [serviceId, setServiceId] = useState(preselectedServiceId || SERVICES[0]?.id || '');
  const [date, setDate] = useState(getTomorrowIso());
  const [time, setTime] = useState('10:00 AM');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<AppointmentRecord | null>(null);

  useEffect(() => {
    if (preselectedDoctorId) setDoctorId(preselectedDoctorId);
    if (preselectedServiceId) setServiceId(preselectedServiceId);
  }, [preselectedDoctorId, preselectedServiceId]);

  const selectedDoctor = DOCTORS.find((d) => d.id === doctorId) ?? DOCTORS[0];
  const selectedService = SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = patientName.trim();
    const trimmedPhone = phoneNumber.trim();

    if (trimmedName.length < 2) {
      setError('Please enter the patient’s full name.');
      return;
    }
    if (trimmedPhone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone number so our care desk can confirm your visit.');
      return;
    }
    if (!date) {
      setError('Please select a preferred appointment date.');
      return;
    }
    if (!time) {
      setError('Please select a preferred appointment time.');
      return;
    }

    const record = onBookAppointment({
      patientName: trimmedName,
      phoneNumber: trimmedPhone,
      doctorId,
      serviceId,
      date,
      time,
      notes: notes.trim(),
    });

    setConfirmedBooking(record);
    setPatientName('');
    setPhoneNumber('');
    setNotes('');
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        {/* Header */}
        <div className="max-w-2xl mb-12">
          <p className="text-[13px] font-semibold text-[#6F8877] mb-2.5">
            Book Appointment
          </p>
          <h1 className="text-[clamp(2.2rem,4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#0F1813] text-balance mb-4">
            Schedule your <span className="text-[#8FA897]">visit</span> with ease
          </h1>
          <p className="text-[16px] leading-[1.65] text-[#526158]">
            Choose your doctor, pick a convenient date and time, and reserve your consultation in under a minute.
          </p>
        </div>

        {/* Booking Confirmation Banner */}
        {confirmedBooking && (
          <div className="mb-10 rounded-[26px] bg-[#E3ECE5] border border-[#C6D8CA] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <span className="w-11 h-11 rounded-2xl bg-[#1D3729] text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-[18px] font-bold text-[#0F1813]">
                  Appointment confirmed for {confirmedBooking.patientName}
                </h2>
                <p className="text-[14px] text-[#3E5145] mt-1 tabular-nums">
                  {DOCTORS.find((d) => d.id === confirmedBooking.doctorId)?.name} ·{' '}
                  {SERVICES.find((s) => s.id === confirmedBooking.serviceId)?.title} ·{' '}
                  {formatReadableDate(confirmedBooking.date)} at {confirmedBooking.time}
                </p>
                <p className="text-[13px] text-[#526158] mt-1">
                  Reference ID: <span className="font-semibold text-[#1D3729] tabular-nums">{confirmedBooking.id}</span> · Our team will call {confirmedBooking.phoneNumber} if needed.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setConfirmedBooking(null)}
              className="px-4 py-2 rounded-full bg-white text-[#1D3729] text-[13px] font-semibold cursor-pointer self-start md:self-auto whitespace-nowrap"
            >
              Book Another
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 xl:col-span-8 bg-white rounded-[32px] border border-[#E2E8E3] p-6 sm:p-9 soft-elevated space-y-7"
            noValidate
          >
            {/* Patient Name & Phone */}
            <div>
              <h2 className="text-[17px] font-bold text-[#0F1813] mb-4">
                1. Patient details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="patient-name"
                    className="block text-[13px] font-semibold text-[#3C4B42] mb-2"
                  >
                    Patient Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#8FA897] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="patient-name"
                      type="text"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder="e.g. Ayesha Siddiqui"
                      className="w-full rounded-2xl border border-[#DCE3DD] bg-[#F9FAF8] pl-11 pr-4 py-3 text-[14.5px] text-[#0F1813] placeholder:text-[#8E9B92] focus:border-[#1D3729] focus:bg-white transition-colors"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="patient-phone"
                    className="block text-[13px] font-semibold text-[#3C4B42] mb-2"
                  >
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#8FA897] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="patient-phone"
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+92 300 1234567"
                      className="w-full rounded-2xl border border-[#DCE3DD] bg-[#F9FAF8] pl-11 pr-4 py-3 text-[14.5px] text-[#0F1813] placeholder:text-[#8E9B92] focus:border-[#1D3729] focus:bg-white transition-colors tabular-nums"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Select Doctor & Service */}
            <div className="pt-6 border-t border-[#EDF1EE]">
              <h2 className="text-[17px] font-bold text-[#0F1813] mb-4">
                2. Select doctor & service
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                <div>
                  <label
                    htmlFor="select-doctor"
                    className="block text-[13px] font-semibold text-[#3C4B42] mb-2"
                  >
                    Select Doctor *
                  </label>
                  <select
                    id="select-doctor"
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    className="w-full rounded-2xl border border-[#DCE3DD] bg-[#F9FAF8] px-4 py-3 text-[14.5px] text-[#0F1813] focus:border-[#1D3729] focus:bg-white transition-colors"
                  >
                    {DOCTORS.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.name} — {doc.specialty}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="select-service"
                    className="block text-[13px] font-semibold text-[#3C4B42] mb-2"
                  >
                    Select Service
                  </label>
                  <select
                    id="select-service"
                    value={serviceId}
                    onChange={(e) => setServiceId(e.target.value)}
                    className="w-full rounded-2xl border border-[#DCE3DD] bg-[#F9FAF8] px-4 py-3 text-[14.5px] text-[#0F1813] focus:border-[#1D3729] focus:bg-white transition-colors"
                  >
                    {SERVICES.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.title} ({svc.fee})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Visual quick-select doctor chips */}
              <div className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                {DOCTORS.map((doc) => {
                  const active = doc.id === doctorId;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setDoctorId(doc.id)}
                      className={`flex items-center gap-2.5 p-2.5 rounded-2xl border text-left transition-all cursor-pointer min-w-0 ${
                        active
                          ? 'bg-[#E3ECE5] border-[#1D3729] text-[#0F1813]'
                          : 'bg-[#F9FAF8] border-[#E2E8E3] text-[#526158] hover:border-[#8FA897]'
                      }`}
                    >
                      <SafeImage
                        src={doc.image}
                        alt={doc.name}
                        className="w-9 h-9 rounded-full object-cover object-top shrink-0"
                      />
                      <span className="text-[12.5px] font-semibold leading-tight truncate">
                        {doc.name.replace('Dr. ', 'Dr. ')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Select Date & Time */}
            <div className="pt-6 border-t border-[#EDF1EE]">
              <h2 className="text-[17px] font-bold text-[#0F1813] mb-4">
                3. Select date & time
              </h2>

              <div className="w-full sm:max-w-xs mb-6">
                <label
                  htmlFor="select-date"
                  className="block text-[13px] font-semibold text-[#3C4B42] mb-2"
                >
                  Select Date *
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#8FA897] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="select-date"
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-2xl border border-[#DCE3DD] bg-[#F9FAF8] pl-11 pr-4 py-3 text-[14.5px] text-[#0F1813] focus:border-[#1D3729] focus:bg-white tabular-nums"
                    required
                  />
                </div>
              </div>

              <div className="space-y-4">
                {AVAILABLE_TIME_SLOTS.map((group) => (
                  <div key={group.group}>
                    <p className="text-[12.5px] font-semibold text-[#6F7D74] mb-2">
                      {group.group}
                    </p>
                    <div className="grid grid-cols-2 min-[380px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                      {group.slots.map((slot) => {
                        const selected = slot === time;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setTime(slot)}
                            className={`px-2 py-2.5 rounded-xl text-[12px] sm:text-[12.5px] font-semibold tabular-nums whitespace-nowrap transition-all cursor-pointer border ${
                              selected
                                ? 'bg-[#1D3729] border-[#1D3729] text-white'
                                : 'bg-[#F9FAF8] border-[#E2E8E3] text-[#425248] hover:border-[#8FA897]'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Optional Notes */}
            <div className="pt-6 border-t border-[#EDF1EE]">
              <label
                htmlFor="appointment-notes"
                className="block text-[13px] font-semibold text-[#3C4B42] mb-2"
              >
                Notes or Symptoms (optional)
              </label>
              <textarea
                id="appointment-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share anything helpful for your doctor before the visit..."
                className="w-full rounded-2xl border border-[#DCE3DD] bg-[#F9FAF8] px-4 py-3 text-[14.5px] text-[#0F1813] placeholder:text-[#8E9B92] focus:border-[#1D3729] focus:bg-white resize-none"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl bg-[#FDF2F2] border border-[#F0CECE] px-4 py-3 text-[13.5px] font-medium text-[#8C2D2D]"
              >
                {error}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <p className="text-[13px] text-[#6F7D74]">
                No advance payment required. Pay conveniently at the clinic.
              </p>
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[14.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-[0_12px_24px_-10px_rgba(29,55,41,0.5)]"
              >
                <span>Book Appointment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Right Live Summary Card + Saved Bookings */}
          <aside className="lg:col-span-5 xl:col-span-4 space-y-6 lg:sticky lg:top-28">
            <div className="rounded-[28px] bg-[#E3ECE5] p-6 sm:p-7">
              <div className="flex items-center gap-2.5 mb-5">
                <span className="w-9 h-9 rounded-xl bg-white text-[#1D3729] flex items-center justify-center">
                  <CalendarCheck className="w-4 h-4" />
                </span>
                <h2 className="text-[16px] font-bold text-[#0F1813]">
                  Your Appointment Summary
                </h2>
              </div>

              <div className="bg-white rounded-[22px] p-5 mb-4">
                <div className="flex items-center gap-3.5 pb-4 border-b border-[#EDF1EE] mb-4">
                  <SafeImage
                    src={selectedDoctor.image}
                    alt={selectedDoctor.name}
                    className="w-12 h-12 rounded-full object-cover object-top shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[15px] font-bold text-[#0F1813] truncate">
                      {selectedDoctor.name}
                    </p>
                    <p className="text-[12.5px] text-[#526158] truncate">
                      {selectedDoctor.specialty}
                    </p>
                  </div>
                </div>

                <dl className="space-y-3 text-[13.5px]">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#6F7D74]">Service</dt>
                    <dd className="font-semibold text-[#0F1813] text-right">
                      {selectedService.title}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#6F7D74] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" /> Date
                    </dt>
                    <dd className="font-semibold text-[#0F1813] tabular-nums">
                      {formatReadableDate(date)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#6F7D74] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> Time
                    </dt>
                    <dd className="font-semibold text-[#0F1813] tabular-nums">{time}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#EDF1EE]">
                    <dt className="text-[#526158] font-medium">Consultation Fee</dt>
                    <dd className="text-[16px] font-bold text-[#1D3729] tabular-nums">
                      {selectedService.fee}
                    </dd>
                  </div>
                </dl>
              </div>

              <p className="text-[12.5px] leading-relaxed text-[#48594E]">
                Free rescheduling anytime. Please arrive 10 minutes before your visit for a relaxed check-in.
              </p>
            </div>

            {/* Upcoming Saved Appointments */}
            <div className="rounded-[28px] bg-white border border-[#E2E8E3] p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[15px] font-bold text-[#0F1813]">
                  Your Booked Visits
                </h3>
                <span className="text-[12px] font-semibold text-[#6F8877] tabular-nums">
                  {appointments.length} saved
                </span>
              </div>

              {appointments.length === 0 ? (
                <p className="text-[13.5px] text-[#6F7D74] py-4 text-center">
                  No appointments booked yet. Complete the form to reserve your slot.
                </p>
              ) : (
                <ul className="space-y-3">
                  {appointments.map((apt) => {
                    const doc = DOCTORS.find((d) => d.id === apt.doctorId);
                    const svc = SERVICES.find((s) => s.id === apt.serviceId);
                    return (
                      <li
                        key={apt.id}
                        className="rounded-2xl bg-[#F5F8F5] p-4 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-[14px] font-bold text-[#0F1813] truncate">
                            {apt.patientName}
                          </p>
                          <p className="text-[12.5px] text-[#526158] truncate">
                            {svc?.title} · {doc?.name}
                          </p>
                          <p className="text-[12px] font-semibold text-[#1D3729] mt-1 tabular-nums">
                            {formatReadableDate(apt.date)} · {apt.time}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onCancelAppointment(apt.id)}
                          className="p-2 rounded-full text-[#7A887E] hover:bg-white hover:text-[#8C2D2D] transition-colors cursor-pointer shrink-0"
                          aria-label={`Cancel appointment for ${apt.patientName}`}
                          title="Cancel appointment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
