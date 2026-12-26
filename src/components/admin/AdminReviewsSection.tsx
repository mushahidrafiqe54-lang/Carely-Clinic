import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Plus, Star, Trash2, X } from 'lucide-react';
import { useClinicData } from '../../context/ClinicDataContext';

export function AdminReviewsSection() {
  const { reviews, doctors, services, addReview, toggleReviewHidden, deleteReview } =
    useClinicData();
  const [addOpen, setAddOpen] = useState(false);
  const [patientName, setPatientName] = useState('');
  const [service, setService] = useState(services[0]?.title ?? 'General Checkup');
  const [doctorName, setDoctorName] = useState(doctors[0]?.name ?? 'Dr. Saleem Tabani');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !comment.trim()) return;
    addReview({
      patientName: patientName.trim(),
      service,
      doctorName,
      rating,
      comment: comment.trim(),
      permissionGranted: true,
    });
    setPatientName('');
    setComment('');
    setRating(5);
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1813]">
            Patient Reviews
          </h1>
          <p className="text-[13.5px] text-[#526158]">
            Approve, hide, add, or delete patient testimonials shown across the website.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] font-semibold cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Review</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col ${
              rev.hidden ? 'border-amber-200 opacity-65' : 'border-[#DCE3DD]'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-4 h-4 ${
                      n <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11.5px] text-[#526158]">{rev.date}</span>
            </div>
            <p className="text-[13.5px] leading-relaxed text-[#2E4035] flex-1 mb-4">
              &ldquo;{rev.comment}&rdquo;
            </p>
            <div className="border-t border-[#EFF3F0] pt-3 mb-3">
              <p className="text-[14px] font-bold text-[#0F1813]">{rev.patientName}</p>
              <p className="text-[12px] text-[#1D3729]">
                {rev.service} · {rev.doctorName}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => toggleReviewHidden(rev.id)}
                className="inline-flex items-center justify-center gap-1 h-8 rounded-lg bg-[#EDF3EE] hover:bg-[#D5E3D8] text-[#1D3729] text-[12px] font-semibold cursor-pointer"
              >
                {rev.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {rev.hidden ? 'Show' : 'Hide'}
              </button>
              <button
                type="button"
                onClick={() => deleteReview(rev.id)}
                className="inline-flex items-center justify-center gap-1 h-8 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[12px] font-semibold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4" onClick={() => setAddOpen(false)}>
          <form
            onSubmit={handleAdd}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-bold text-[#0F1813]">Add Verified Review</h3>
              <button type="button" onClick={() => setAddOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <input type="text" value={patientName} onChange={(e) => setPatientName(e.target.value)} placeholder="Patient Name" className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select value={service} onChange={(e) => setService(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13px]">
                {services.map((s) => (
                  <option key={s.id} value={s.title}>{s.title}</option>
                ))}
              </select>
              <select value={doctorName} onChange={(e) => setDoctorName(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13px]">
                {doctors.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full h-10 px-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13px]">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Stars</option>
              ))}
            </select>
            <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Patient feedback..." className="w-full px-3 py-2 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[13.5px]" required />
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 rounded-xl border border-[#DCE3DD] text-[13px] font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13px] font-semibold cursor-pointer">Publish Review</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
