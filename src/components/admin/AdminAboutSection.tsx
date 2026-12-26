import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useClinicData } from '../../context/ClinicDataContext';
import { SafeImage } from '../SafeImage';
import type { Doctor, StaffMember } from '../../types';

export function AdminAboutSection() {
  const {
    doctors,
    nurses,
    medicalStaff,
    upsertDoctor,
    deleteDoctor,
    upsertNurse,
    deleteNurse,
    upsertMedicalStaff,
    deleteMedicalStaff,
  } = useClinicData();

  const [tab, setTab] = useState<'profile' | 'doctors' | 'nurses' | 'staff'>('profile');
  const leadDoctor = doctors.find((d) => d.isLead) ?? doctors[0];

  const [fullName, setFullName] = useState(leadDoctor?.name ?? 'Dr. Saleem Tabani');
  const [specialty, setSpecialty] = useState(leadDoctor?.specialty ?? 'Cardiology & Internal Medicine');
  const [qualifications, setQualifications] = useState(
    leadDoctor?.qualifications.join(', ') ?? 'MBBS, FCPS'
  );
  const [experience, setExperience] = useState(String(leadDoctor?.experienceYears ?? 14));
  const [fee, setFee] = useState(leadDoctor?.fee ?? 'PKR 3,000');
  const [availability, setAvailability] = useState(leadDoctor?.availability ?? '');
  const [intro, setIntro] = useState(leadDoctor?.intro ?? '');
  const [photo, setPhoto] = useState(leadDoctor?.image ?? '');
  const [savedMsg, setSavedMsg] = useState(false);

  // Add team member modal
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newQual, setNewQual] = useState('');
  const [newExp, setNewExp] = useState('6');
  const [newDetail, setNewDetail] = useState('');

  const handlePhotoUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!leadDoctor) return;
    upsertDoctor({
      ...leadDoctor,
      name: fullName.trim() || leadDoctor.name,
      specialty: specialty.trim() || leadDoctor.specialty,
      qualifications: qualifications
        .split(',')
        .map((q) => q.trim())
        .filter(Boolean),
      experienceYears: Math.max(1, Number(experience) || leadDoctor.experienceYears),
      fee: fee.trim() || leadDoctor.fee,
      availability: availability.trim() || leadDoctor.availability,
      intro: intro.trim() || leadDoctor.intro,
      image: photo || leadDoctor.image,
    });
    setSavedMsg(true);
    window.setTimeout(() => setSavedMsg(false), 2400);
  };

  const handleAddMember = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newRole.trim()) return;
    const initials = newName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');

    if (tab === 'doctors') {
      const doc: Doctor = {
        id: `dr-${Date.now()}`,
        name: newName.trim(),
        role: newRole.trim(),
        specialty: newDetail.trim() || 'Specialist Physician',
        experienceYears: Math.max(1, Number(newExp) || 5),
        qualifications: newQual
          .split(',')
          .map((q) => q.trim())
          .filter(Boolean),
        education: ['Medical Specialist Fellowship'],
        languages: ['English', 'Urdu'],
        intro: `${newName.trim()} provides compassionate specialist care at Dr. Saleem Tabani Clinic.`,
        philosophy: 'Clear answers and calm, patient-first care.',
        image: '/src/assets/images/hero_doctor_patient_1798022758605.jpg',
        availability: 'Mon – Sat · 10:00 AM – 06:00 PM',
        fee: 'PKR 2,500',
        initials: initials || 'DR',
        serviceIds: ['general-checkup'],
      };
      upsertDoctor(doc);
    } else {
      const member: StaffMember = {
        id: `${tab}-${Date.now()}`,
        name: newName.trim(),
        role: newRole.trim(),
        department: newDetail.trim() || 'Outpatient Care',
        qualification: newQual.trim() || 'Certified Professional',
        experienceYears: Math.max(1, Number(newExp) || 4),
        shift: 'Mon – Sat · 09:00 AM – 05:00 PM',
        bio: `${newName.trim()} supports calm, reliable care across Dr. Saleem Tabani Clinic.`,
        initials: initials || 'ST',
      };
      if (tab === 'nurses') upsertNurse(member);
      else upsertMedicalStaff(member);
    }

    setNewName('');
    setNewRole('');
    setNewQual('');
    setNewDetail('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1813]">
            About &amp; Doctor Profile
          </h1>
          <p className="text-[13.5px] text-[#526158]">
            Update Dr. Saleem Tabani&apos;s profile photo, bio, qualifications, nurses, and medical staff.
          </p>
        </div>
        {tab !== 'profile' && (
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add {tab === 'doctors' ? 'Doctor' : tab === 'nurses' ? 'Nurse' : 'Staff Member'}</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 bg-white rounded-2xl border border-[#DCE3DD] p-1.5 sm:p-2">
        {[
          { id: 'profile' as const, label: 'Doctor Profile' },
          { id: 'doctors' as const, label: `Doctors (${doctors.length})` },
          { id: 'nurses' as const, label: `Nurses (${nurses.length})` },
          { id: 'staff' as const, label: `Medical Staff (${medicalStaff.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3 sm:px-4 py-2 rounded-xl text-[12.5px] sm:text-[13px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
              tab === item.id ? 'bg-[#1D3729] text-white' : 'text-[#526158] hover:bg-[#EDF3EE] hover:text-[#1D3729]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Lead Doctor Profile Card */}
      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-2xl border border-[#DCE3DD] p-4 sm:p-6 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-start"
        >
          <div className="lg:col-span-4 flex flex-col items-center">
            <div className="w-full max-w-[260px] aspect-[4/4.5] rounded-2xl overflow-hidden bg-gradient-to-b from-[#EDF3EE] to-[#D5E3D8] border border-[#DCE3DD] flex items-end justify-center p-2">
              <SafeImage
                src={photo}
                alt={fullName}
                className="w-full h-full object-contain object-bottom"
                fallbackTitle={fullName}
              />
            </div>
            <label className="mt-4 w-full max-w-[260px] h-11 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />
              <span>Upload Photo</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
              />
            </label>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-[12.5px] font-semibold text-[#2E4035] mb-1">Full Name</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[14px]"
                />
              </label>
              <label className="block">
                <span className="block text-[12.5px] font-semibold text-[#2E4035] mb-1">Specialization</span>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[14px]"
                />
              </label>
              <label className="block">
                <span className="block text-[12.5px] font-semibold text-[#2E4035] mb-1">Qualifications</span>
                <input
                  type="text"
                  value={qualifications}
                  onChange={(e) => setQualifications(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[14px]"
                />
              </label>
              <label className="block">
                <span className="block text-[12.5px] font-semibold text-[#2E4035] mb-1">Experience (Years)</span>
                <input
                  type="number"
                  min={1}
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[14px]"
                />
              </label>
              <label className="block">
                <span className="block text-[12.5px] font-semibold text-[#2E4035] mb-1">Consultation Fee</span>
                <input
                  type="text"
                  value={fee}
                  onChange={(e) => setFee(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[14px]"
                />
              </label>
              <label className="block">
                <span className="block text-[12.5px] font-semibold text-[#2E4035] mb-1">Availability</span>
                <input
                  type="text"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[14px]"
                />
              </label>
            </div>

            <label className="block">
              <span className="block text-[12.5px] font-semibold text-[#2E4035] mb-1">About Me</span>
              <textarea
                rows={4}
                value={intro}
                onChange={(e) => setIntro(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[14px]"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {savedMsg ? (
                <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D3729]">
                  <CheckCircle2 className="w-4 h-4" />
                  Profile updated live on website
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[14px] font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Update Profile</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Doctors / Nurses / Staff Lists */}
      {tab !== 'profile' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tab === 'doctors' &&
            doctors.map((d) => (
              <div key={d.id} className="bg-white rounded-2xl border border-[#DCE3DD] p-5 shadow-xs flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-12 h-12 rounded-full bg-[#EDF3EE] text-[#1D3729] font-bold flex items-center justify-center shrink-0">
                    {d.initials}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[15.5px] font-bold text-[#0F1813] truncate">{d.name}</h3>
                    <p className="text-[12.5px] text-[#1D3729] truncate">{d.specialty}</p>
                  </div>
                </div>
                <p className="text-[12.5px] text-[#526158]">{d.role} · {d.experienceYears} yrs</p>
                <div className="flex items-center justify-between pt-2 border-t border-[#EFF3F0] mt-auto">
                  <span className="text-[13px] font-bold text-[#0F1813]">{d.fee}</span>
                  {!d.isLead && (
                    <button
                      type="button"
                      onClick={() => deleteDoctor(d.id)}
                      className="inline-flex items-center gap-1 text-[12px] font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  )}
                </div>
              </div>
            ))}

          {(tab === 'nurses' ? nurses : tab === 'staff' ? medicalStaff : []).map((m) => (
            <div key={m.id} className="bg-white rounded-2xl border border-[#DCE3DD] p-5 shadow-xs flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-full bg-[#EDF3EE] text-[#1D3729] font-bold flex items-center justify-center shrink-0">
                  {m.initials}
                </span>
                <div className="min-w-0">
                  <h3 className="text-[15.5px] font-bold text-[#0F1813] truncate">{m.name}</h3>
                  <p className="text-[12.5px] text-[#1D3729] truncate">{m.role}</p>
                </div>
              </div>
              <p className="text-[12.5px] text-[#526158]">{m.department} · {m.qualification}</p>
              <div className="flex items-center justify-between pt-2 border-t border-[#EFF3F0] mt-auto">
                <span className="text-[12px] text-[#526158]">{m.shift}</span>
                <button
                  type="button"
                  onClick={() =>
                    tab === 'nurses' ? deleteNurse(m.id) : deleteMedicalStaff(m.id)
                  }
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-red-600 hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Member Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4" onClick={() => setAddOpen(false)}>
          <form
            onSubmit={handleAddMember}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#0F1813]">Add Team Member</h3>
              <button type="button" onClick={() => setAddOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Full Name" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" required />
            <input type="text" value={newRole} onChange={(e) => setNewRole(e.target.value)} placeholder="Role / Designation" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" required />
            <input type="text" value={newDetail} onChange={(e) => setNewDetail(e.target.value)} placeholder={tab === 'doctors' ? 'Specialty' : 'Department'} className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" value={newQual} onChange={(e) => setNewQual(e.target.value)} placeholder="Qualifications" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
              <input type="number" min={1} value={newExp} onChange={(e) => setNewExp(e.target.value)} placeholder="Years" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 rounded-xl border border-[#DCE3DD] text-[13px] font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13px] font-semibold cursor-pointer">Add Member</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
