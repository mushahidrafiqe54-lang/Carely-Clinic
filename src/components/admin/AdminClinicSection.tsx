import { useState, type FormEvent } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useClinicData } from '../../context/ClinicDataContext';
import { SafeImage } from '../SafeImage';
import type { ClinicSpace } from '../../types';

export function AdminClinicSection() {
  const {
    contact,
    updateContact,
    timeSlots,
    updateTimeSlots,
    addHoliday,
    deleteHoliday,
    clinicSpaces,
    upsertClinicSpace,
    toggleClinicSpaceHidden,
    deleteClinicSpace,
  } = useClinicData();

  const [tab, setTab] = useState<'timings' | 'gallery'>('timings');
  const [hoursDraft, setHoursDraft] = useState(contact.hours);
  const [newSlotGroup, setNewSlotGroup] = useState('Morning');
  const [newSlotTime, setNewSlotTime] = useState('');
  const [holidayDate, setHolidayDate] = useState('');
  const [holidayReason, setHolidayReason] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  // Gallery upload modal
  const [addSpaceOpen, setAddSpaceOpen] = useState(false);
  const [spaceTitle, setSpaceTitle] = useState('');
  const [spaceZone, setSpaceZone] = useState('');
  const [spaceDesc, setSpaceDesc] = useState('');
  const [spaceImg, setSpaceImg] = useState('');

  const handleSaveHours = () => {
    updateContact({ hours: hoursDraft });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleAddSlot = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newSlotTime.trim().toUpperCase();
    if (!cleaned) return;
    const next = timeSlots.map((g) =>
      g.group === newSlotGroup && !g.slots.includes(cleaned)
        ? { ...g, slots: [...g.slots, cleaned] }
        : g
    );
    updateTimeSlots(next);
    setNewSlotTime('');
  };

  const handleRemoveSlot = (groupName: string, slot: string) => {
    const next = timeSlots.map((g) =>
      g.group === groupName
        ? { ...g, slots: g.slots.filter((s) => s !== slot) }
        : g
    );
    updateTimeSlots(next);
  };

  const handleAddHoliday = (e: FormEvent) => {
    e.preventDefault();
    if (!holidayDate || !holidayReason.trim()) return;
    addHoliday({ date: holidayDate, reason: holidayReason.trim() });
    setHolidayDate('');
    setHolidayReason('');
  };

  const handleImagePick = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setSpaceImg(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddSpace = (e: FormEvent) => {
    e.preventDefault();
    if (!spaceTitle.trim()) return;
    const item: ClinicSpace = {
      id: `space-${Date.now()}`,
      title: spaceTitle.trim(),
      zone: spaceZone.trim() || 'Clinic Area',
      description:
        spaceDesc.trim() || 'Modern, sunlit patient care environment at Dr. Saleem Tabani Clinic.',
      image: spaceImg || '/src/assets/images/clinic_reception_lobby_1798022757882.jpg',
      highlights: ['Clean & welcoming environment', 'Modern patient comfort'],
    };
    upsertClinicSpace(item);
    setSpaceTitle('');
    setSpaceZone('');
    setSpaceDesc('');
    setSpaceImg('');
    setAddSpaceOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1813]">
            Clinic Timings &amp; Gallery
          </h1>
          <p className="text-[13.5px] text-[#526158]">
            Configure working hours, appointment slots, holidays, and clinic room photos.
          </p>
        </div>
        {tab === 'gallery' && (
          <button
            type="button"
            onClick={() => setAddSpaceOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold cursor-pointer self-start sm:self-auto"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Images</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-white rounded-2xl border border-[#DCE3DD] p-2 w-full sm:w-fit">
        <button
          type="button"
          onClick={() => setTab('timings')}
          className={`flex-1 sm:flex-none text-center px-3.5 sm:px-4 py-2 rounded-xl text-[12.5px] sm:text-[13px] font-semibold cursor-pointer whitespace-nowrap ${
            tab === 'timings' ? 'bg-[#1D3729] text-white' : 'text-[#526158] hover:bg-[#EDF3EE] hover:text-[#1D3729]'
          }`}
        >
          Clinic Timings &amp; Slots
        </button>
        <button
          type="button"
          onClick={() => setTab('gallery')}
          className={`flex-1 sm:flex-none text-center px-3.5 sm:px-4 py-2 rounded-xl text-[12.5px] sm:text-[13px] font-semibold cursor-pointer whitespace-nowrap ${
            tab === 'gallery' ? 'bg-[#1D3729] text-white' : 'text-[#526158] hover:bg-[#EDF3EE] hover:text-[#1D3729]'
          }`}
        >
          Clinic Gallery ({clinicSpaces.length})
        </button>
      </div>

      {tab === 'timings' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Working Hours */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-[#DCE3DD] p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#0F1813] flex items-center gap-2">
                  <Clock className="w-4.5 h-4.5 text-[#1D3729]" />
                  Working Hours
                </h3>
                {savedNotice && (
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1D3729]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                  </span>
                )}
              </div>
              <div className="space-y-3">
                {hoursDraft.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                    <input
                      type="text"
                      value={row.day}
                      onChange={(e) => {
                        const next = [...hoursDraft];
                        next[idx] = { ...row, day: e.target.value };
                        setHoursDraft(next);
                      }}
                      className="sm:col-span-5 h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13px] font-semibold"
                    />
                    <input
                      type="text"
                      value={row.time}
                      onChange={(e) => {
                        const next = [...hoursDraft];
                        next[idx] = { ...row, time: e.target.value };
                        setHoursDraft(next);
                      }}
                      className="sm:col-span-7 h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13px]"
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSaveHours}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Hours</span>
              </button>
            </div>

            {/* Appointment Slots */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-[#DCE3DD] p-5 shadow-xs space-y-4">
              <h3 className="text-[16px] font-bold text-[#0F1813]">
                Appointment Slots
              </h3>
              <div className="space-y-3">
                {timeSlots.map((group) => (
                  <div key={group.group}>
                    <p className="text-[12px] font-semibold text-[#526158] mb-2">{group.group}</p>
                    <div className="flex flex-wrap gap-2">
                      {group.slots.map((slot) => (
                        <span
                          key={slot}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E3ECE5] text-[#1D3729] text-[12.5px] font-bold tabular-nums"
                        >
                          {slot}
                          <button
                            type="button"
                            onClick={() => handleRemoveSlot(group.group, slot)}
                            className="hover:text-red-700 cursor-pointer"
                            aria-label={`Remove ${slot}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddSlot} className="flex flex-wrap gap-2 pt-2 border-t border-[#EFF3F0]">
                <select
                  value={newSlotGroup}
                  onChange={(e) => setNewSlotGroup(e.target.value)}
                  className="h-9 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13px]"
                >
                  {timeSlots.map((g) => (
                    <option key={g.group} value={g.group}>{g.group}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newSlotTime}
                  onChange={(e) => setNewSlotTime(e.target.value)}
                  placeholder="e.g. 08:30 PM"
                  className="flex-1 min-w-[130px] h-9 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13px]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-4 h-9 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13px] font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Slot
                </button>
              </form>
            </div>
          </div>

          {/* Holidays Card */}
          <div className="bg-white rounded-2xl border border-[#DCE3DD] p-5 shadow-xs space-y-4">
            <h3 className="text-[16px] font-bold text-[#0F1813] flex items-center gap-2">
              <Calendar className="w-4.5 h-4.5 text-[#1D3729]" />
              Clinic Holidays
            </h3>
            <div className="divide-y divide-[#EFF3F0]">
              {contact.holidays.map((hol) => (
                <div key={hol.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-[13.5px] text-[#1D3729] tabular-nums mr-3">
                      {hol.date}
                    </span>
                    <span className="text-[13.5px] text-[#526158]">{hol.reason}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteHoliday(hol.id)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                    aria-label="Delete holiday"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddHoliday} className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 pt-2">
              <input
                type="date"
                value={holidayDate}
                onChange={(e) => setHolidayDate(e.target.value)}
                className="w-full sm:w-auto h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13px]"
                required
              />
              <input
                type="text"
                value={holidayReason}
                onChange={(e) => setHolidayReason(e.target.value)}
                placeholder="Holiday reason / note"
                className="w-full min-w-0 sm:flex-1 sm:min-w-[200px] h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13px]"
                required
              />
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 h-10 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13px] font-semibold cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" /> Add Holiday
              </button>
            </form>
          </div>
        </div>
      )}

      {tab === 'gallery' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {clinicSpaces.map((space) => (
            <div
              key={space.id}
              className={`bg-white rounded-2xl border p-3.5 shadow-xs flex flex-col ${
                space.hidden ? 'border-amber-200 opacity-65' : 'border-[#DCE3DD]'
              }`}
            >
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#EDF3EE] mb-3">
                <SafeImage
                  src={space.image}
                  alt={space.title}
                  className="w-full h-full object-cover"
                  fallbackTitle={space.title}
                />
              </div>
              <p className="text-[11.5px] font-semibold text-[#1D3729]">{space.zone}</p>
              <h3 className="text-[14.5px] font-bold text-[#0F1813] mt-0.5">{space.title}</h3>
              <div className="grid grid-cols-2 gap-2 mt-3 pt-2 border-t border-[#EFF3F0]">
                <button
                  type="button"
                  onClick={() => toggleClinicSpaceHidden(space.id)}
                  className="inline-flex items-center justify-center gap-1 h-8 rounded-lg bg-[#EDF3EE] hover:bg-[#D5E3D8] text-[#1D3729] text-[12px] font-semibold cursor-pointer"
                >
                  {space.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {space.hidden ? 'Show' : 'Hide'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteClinicSpace(space.id)}
                  className="inline-flex items-center justify-center gap-1 h-8 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[12px] font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}

          {/* Big + Card */}
          <button
            type="button"
            onClick={() => setAddSpaceOpen(true)}
            className="min-h-[240px] rounded-2xl border-2 border-dashed border-[#8FA897] bg-[#F6F7F4] hover:bg-[#EDF3EE] text-[#1D3729] flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-9 h-9" />
            <span className="text-[13.5px] font-bold">Add Clinic Photo</span>
          </button>
        </div>
      )}

      {addSpaceOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setAddSpaceOpen(false)}>
          <form
            onSubmit={handleAddSpace}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#0F1813]">Add Clinic Space Photo</h3>
              <button type="button" onClick={() => setAddSpaceOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <input type="text" value={spaceTitle} onChange={(e) => setSpaceTitle(e.target.value)} placeholder="Space Title (e.g. Lab Room)" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" required />
            <input type="text" value={spaceZone} onChange={(e) => setSpaceZone(e.target.value)} placeholder="Zone (e.g. Diagnostics)" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
            <textarea rows={2} value={spaceDesc} onChange={(e) => setSpaceDesc(e.target.value)} placeholder="Short description..." className="w-full px-3 py-2 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
            <label className="block">
              <span className="block text-[12px] font-semibold mb-1">Upload Room Photo</span>
              <input type="file" accept="image/*" onChange={(e) => handleImagePick(e.target.files?.[0])} className="w-full text-[12.5px]" />
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setAddSpaceOpen(false)} className="px-4 py-2 rounded-xl border border-[#DCE3DD] text-[13px] font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13px] font-semibold cursor-pointer">Add Photo</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
