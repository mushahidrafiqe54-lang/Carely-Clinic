import { useState, type FormEvent } from 'react';
import {
  Activity,
  Baby,
  Eye,
  EyeOff,
  HeartPulse,
  Microscope,
  Pencil,
  Plus,
  Sparkles,
  Stethoscope,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { useClinicData } from '../../context/ClinicDataContext';
import type { MedicalService } from '../../types';

const ICON_MAP: Record<string, typeof Stethoscope> = {
  'general-checkup': Stethoscope,
  'heart-checkup': HeartPulse,
  'child-healthcare': Baby,
  'skin-treatment': Sparkles,
  'blood-tests': Microscope,
  'online-consultation': Video,
};

export function AdminServicesSection() {
  const {
    services,
    doctors,
    upsertService,
    toggleServiceHidden,
    deleteService,
  } = useClinicData();

  const [editing, setEditing] = useState<MedicalService | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MedicalService['category']>('Primary Care');
  const [fee, setFee] = useState('PKR 2,500');
  const [duration, setDuration] = useState('30 mins');
  const [shortDesc, setShortDesc] = useState('');
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? '');

  const openAdd = () => {
    setEditing(null);
    setTitle('');
    setCategory('Primary Care');
    setFee('PKR 2,500');
    setDuration('30 mins');
    setShortDesc('');
    setDoctorId(doctors[0]?.id ?? '');
    setModalOpen(true);
  };

  const openEdit = (service: MedicalService) => {
    setEditing(service);
    setTitle(service.title);
    setCategory(service.category);
    setFee(service.fee);
    setDuration(service.duration);
    setShortDesc(service.shortDescription);
    setDoctorId(service.recommendedDoctorId);
    setModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: MedicalService = editing
      ? {
          ...editing,
          title: title.trim(),
          category,
          fee: fee.trim() || editing.fee,
          duration: duration.trim() || editing.duration,
          shortDescription: shortDesc.trim() || editing.shortDescription,
          recommendedDoctorId: doctorId || editing.recommendedDoctorId,
        }
      : {
          id: `svc-${Date.now()}`,
          number: String(services.length + 1).padStart(2, '0'),
          title: title.trim(),
          category,
          fee: fee.trim() || 'PKR 2,500',
          duration: duration.trim() || '30 mins',
          shortDescription:
            shortDesc.trim() || 'Personalized consultation at Dr. Saleem Tabani Clinic.',
          fullDescription:
            shortDesc.trim() || 'Personalized consultation at Dr. Saleem Tabani Clinic.',
          included: ['Specialist consultation', 'Vitals & history review', 'Written care plan'],
          recommendedDoctorId: doctorId || doctors[0]?.id || '',
        };
    upsertService(item);
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1813]">
            Services Management
          </h1>
          <p className="text-[13.5px] text-[#526158]">
            Add, edit, or hide clinic services shown on the Home &amp; Services pages.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {/* Cards matching website palette */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {services.map((service) => {
          const Icon = ICON_MAP[service.id] ?? Activity;
          return (
            <div
              key={service.id}
              className={`bg-white rounded-2xl border p-5 flex flex-col items-center text-center shadow-xs transition-opacity ${
                service.hidden ? 'border-amber-200 opacity-65' : 'border-[#DCE3DD]'
              }`}
            >
              <span className="w-14 h-14 rounded-2xl bg-[#EDF3EE] text-[#1D3729] flex items-center justify-center mb-3.5">
                <Icon className="w-7 h-7" strokeWidth={1.7} />
              </span>
              <h3 className="text-[16px] font-bold text-[#0F1813] leading-snug">
                {service.title}
              </h3>
              <p className="text-[12px] font-semibold text-[#1D3729] mt-1">
                {service.category} · {service.fee}
              </p>
              <p className="text-[12px] text-[#526158] mt-1.5 line-clamp-2 flex-1">
                {service.shortDescription}
              </p>
              {service.hidden && (
                <span className="mt-2 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                  Hidden on website
                </span>
              )}
              <div className="grid grid-cols-2 gap-2 w-full mt-4">
                <button
                  type="button"
                  onClick={() => openEdit(service)}
                  className="inline-flex items-center justify-center gap-1 h-9 rounded-lg bg-[#1D3729] hover:bg-[#14271D] text-white text-[12.5px] font-semibold cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleServiceHidden(service.id)}
                  className={`inline-flex items-center justify-center gap-1 h-9 rounded-lg text-[12.5px] font-semibold cursor-pointer ${
                    service.hidden
                      ? 'bg-[#E3ECE5] hover:bg-[#D5E3D8] text-[#1D3729]'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  {service.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{service.hidden ? 'Show' : 'Hide'}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => deleteService(service.id)}
                className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-medium text-red-600 hover:underline cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Delete</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Service Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4" onClick={() => setModalOpen(false)}>
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#0F1813]">
                {editing ? 'Edit Service' : 'Add New Service'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Service Name" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select value={category} onChange={(e) => setCategory(e.target.value as MedicalService['category'])} className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]">
                <option value="Primary Care">Primary Care</option>
                <option value="Specialty">Specialty</option>
                <option value="Diagnostics">Diagnostics</option>
                <option value="Digital">Digital</option>
              </select>
              <input type="text" value={fee} onChange={(e) => setFee(e.target.value)} placeholder="Fee (e.g. PKR 2,500)" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="Duration (e.g. 30 mins)" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
              <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]">
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <textarea rows={3} value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} placeholder="Short description..." className="w-full px-3 py-2 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-[#DCE3DD] text-[13px] font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13px] font-semibold cursor-pointer">Save Service</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
