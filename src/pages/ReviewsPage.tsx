import { useState, type FormEvent } from 'react';
import { CheckCircle2, ShieldCheck, Star } from 'lucide-react';
import { useClinicData } from '../context/ClinicDataContext';
import { SafeImage } from '../components/SafeImage';
import type { PatientReview } from '../types';

interface ReviewsPageProps {
  reviews: PatientReview[];
  onAddReview: (review: Omit<PatientReview, 'id' | 'date' | 'initials'>) => void;
}

export function ReviewsPage({ reviews, onAddReview }: ReviewsPageProps) {
  const { doctors: DOCTORS, services } = useClinicData();
  const SERVICES = services.filter((s) => !s.hidden);
  const [filterService, setFilterService] = useState('All');
  const [patientName, setPatientName] = useState('');
  const [service, setService] = useState(SERVICES[0]?.title ?? 'General Checkup');
  const [doctorName, setDoctorName] = useState(DOCTORS[0]?.name ?? 'Dr. Saleem Tabani');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  const serviceOptions = ['All', ...SERVICES.map((s) => s.title)];
  const filteredReviews =
    filterService === 'All'
      ? reviews
      : reviews.filter((r) => r.service === filterService);

  const ratingCounts = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => r.rating === stars).length;
    const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
    return { stars, count, pct };
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitted(false);

    if (patientName.trim().length < 2) {
      setError('Please enter your name (or initials) to submit feedback.');
      return;
    }
    if (comment.trim().length < 10) {
      setError('Please write a brief note about your experience at our clinic.');
      return;
    }
    if (!permissionGranted) {
      setError('Please confirm permission so we can display your testimonial publicly.');
      return;
    }

    onAddReview({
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
    setPermissionGranted(false);
    setSubmitted(true);
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Header */}
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="text-[13px] font-semibold text-[#6F8877] mb-2.5">
            Patient Reviews
          </p>
          <h1 className="text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#0F1813] text-balance mb-4">
            Kind words shared with <span className="text-[#8FA897]">permission</span>
          </h1>
          <p className="text-[15.5px] sm:text-[16px] leading-[1.65] text-[#526158]">
            Every testimonial below is published only with explicit consent from the patient or family.
          </p>
        </div>

        {/* Rating Overview Strip */}
        <div className="rounded-[28px] sm:rounded-[32px] bg-[#E3ECE5] p-5 sm:p-10 mb-10 sm:mb-12 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          <div className="lg:col-span-4 text-center lg:text-left">
            <p className="text-[44px] sm:text-[52px] font-bold leading-none text-[#1D3729] tabular-nums">
              {averageRating}
            </p>
            <div className="flex items-center justify-center lg:justify-start gap-1 my-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-5 h-5 ${
                    star <= Math.round(Number(averageRating))
                      ? 'fill-[#1D3729] text-[#1D3729]'
                      : 'text-[#B5C6B9]'
                  }`}
                />
              ))}
            </div>
            <p className="text-[14px] text-[#46574C] tabular-nums">
              Based on {reviews.length} verified patient reviews
            </p>
          </div>

          <div className="lg:col-span-8 space-y-2.5">
            {ratingCounts.map(({ stars, count, pct }) => (
              <div key={stars} className="flex items-center gap-3 text-[13px] tabular-nums">
                <span className="w-14 font-semibold text-[#1D3729] flex items-center gap-1">
                  {stars} <Star className="w-3.5 h-3.5 fill-[#1D3729] text-[#1D3729]" />
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-white/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1D3729] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-10 text-right text-[#46574C]">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Service Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {serviceOptions.map((opt) => {
            const active = opt === filterService;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setFilterService(opt)}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[12.5px] sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#1D3729] text-white'
                    : 'bg-white border border-[#DCE3DD] text-[#4D5D53] hover:border-[#8FA897]'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Reviews List */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
            {filteredReviews.length === 0 ? (
              <div className="rounded-[26px] bg-white border border-[#E2E8E3] p-8 text-center text-[#526158]">
                No reviews for this service yet. Be the first to share your experience!
              </div>
            ) : (
              filteredReviews.map((review) => (
                <article
                  key={review.id}
                  className="bg-white rounded-[26px] border border-[#E2E8E3] p-5 sm:p-7"
                >
                  <div className="flex items-center justify-between gap-3 mb-3.5">
                    <div className="flex items-center gap-0.5" aria-label={`${review.rating} stars`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= review.rating
                              ? 'fill-[#1D3729] text-[#1D3729]'
                              : 'text-[#DCE3DD]'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[12px] text-[#6F7D74]">{review.date}</span>
                  </div>

                  <p className="text-[15px] leading-[1.68] text-[#35443B] mb-5">
                    “{review.comment}”
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#EDF1EE]">
                    <div className="flex items-center gap-3">
                      {review.avatarImage ? (
                        <SafeImage
                          src={review.avatarImage}
                          alt={review.patientName}
                          className="w-10 h-10 rounded-full object-cover object-top"
                        />
                      ) : (
                        <span className="w-10 h-10 rounded-full bg-[#E3ECE5] text-[#1D3729] text-[13px] font-bold flex items-center justify-center">
                          {review.initials}
                        </span>
                      )}
                      <div>
                        <p className="text-[14px] font-bold text-[#0F1813]">
                          {review.patientName}
                        </p>
                        <p className="text-[12px] text-[#6F7D74]">
                          {review.service} · {review.doctorName}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-[12px] text-[#5B7463]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Shared with permission
                    </span>
                  </div>
                </article>
              ))
            )}
          </div>

          {/* Add Review Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white rounded-[30px] border border-[#E2E8E3] p-6 sm:p-8 soft-elevated lg:sticky lg:top-28 space-y-5"
            noValidate
          >
            <div>
              <h2 className="text-[20px] font-bold text-[#0F1813] mb-1">
                Share your feedback
              </h2>
              <p className="text-[13.5px] text-[#526158]">
                Your experience helps future patients feel confident about their care.
              </p>
            </div>

            {submitted && (
              <div className="rounded-2xl bg-[#E3ECE5] p-4 flex items-center gap-2.5 text-[13.5px] font-medium text-[#1D3729]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Thank you! Your review has been added with your permission.</span>
              </div>
            )}

            <div>
              <label
                htmlFor="review-name"
                className="block text-[13px] font-semibold text-[#3C4B42] mb-1.5"
              >
                Your Name *
              </label>
              <input
                id="review-name"
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Hassan Ali"
                className="w-full rounded-2xl border border-[#DCE3DD] bg-[#F9FAF8] px-4 py-2.5 text-[14px] text-[#0F1813] focus:border-[#1D3729] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="review-service"
                  className="block text-[13px] font-semibold text-[#3C4B42] mb-1.5"
                >
                  Service
                </label>
                <select
                  id="review-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full rounded-2xl border border-[#DCE3DD] bg-[#F9FAF8] px-3.5 py-2.5 text-[13.5px] text-[#0F1813]"
                >
                  {SERVICES.map((svc) => (
                    <option key={svc.id} value={svc.title}>
                      {svc.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="review-doctor"
                  className="block text-[13px] font-semibold text-[#3C4B42] mb-1.5"
                >
                  Doctor
                </label>
                <select
                  id="review-doctor"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className="w-full rounded-2xl border border-[#DCE3DD] bg-[#F9FAF8] px-3.5 py-2.5 text-[13.5px] text-[#0F1813]"
                >
                  {DOCTORS.map((doc) => (
                    <option key={doc.id} value={doc.name}>
                      {doc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-[13px] font-semibold text-[#3C4B42] mb-2">
                Star Rating
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1.5 rounded-lg hover:bg-[#EDF2EE] cursor-pointer"
                    aria-label={`Rate ${star} out of 5 stars`}
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        star <= rating
                          ? 'fill-[#1D3729] text-[#1D3729]'
                          : 'text-[#CBD5CD]'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-[13px] font-semibold text-[#526158] ml-2 tabular-nums">
                  {rating}.0 / 5
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="block text-[13px] font-semibold text-[#3C4B42] mb-1.5"
              >
                Your Feedback *
              </label>
              <textarea
                id="review-comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us about your visit and care team..."
                className="w-full rounded-2xl border border-[#DCE3DD] bg-[#F9FAF8] px-4 py-3 text-[14px] text-[#0F1813] focus:border-[#1D3729] focus:bg-white resize-none"
              />
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={permissionGranted}
                onChange={(e) => setPermissionGranted(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#1D3729] rounded shrink-0"
              />
              <span className="text-[13px] leading-relaxed text-[#4C5C52]">
                I give Dr. Saleem Tabani Clinic permission to publish my feedback and first name on this website.
              </span>
            </label>

            {error && (
              <p role="alert" className="text-[13px] font-medium text-[#8C2D2D]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              Submit Patient Review
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
