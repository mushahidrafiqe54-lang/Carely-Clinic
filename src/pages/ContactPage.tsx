import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from 'lucide-react';
import { useClinicData } from '../context/ClinicDataContext';

export function ContactPage() {
  const { contact: CLINIC_CONTACT } = useClinicData();
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setCopiedField(null);
    }
  };

  const handleMessageSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSent(false);
    if (name.trim().length < 2 || message.trim().length < 6) {
      setError('Please enter your name and a short message.');
      return;
    }
    setSent(true);
    setName('');
    setPhone('');
    setMessage('');
  };

  const whatsappHref = `https://wa.me/${CLINIC_CONTACT.whatsappNumber}?text=${encodeURIComponent(
    CLINIC_CONTACT.whatsappMessage
  )}`;

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8">
        {/* Header */}
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="text-[13px] font-semibold text-[#6F8877] mb-2.5">
            Contact Us
          </p>
          <h1 className="text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#0F1813] text-balance mb-4">
            We are here whenever you need <span className="text-[#8FA897]">care</span>
          </h1>
          <p className="text-[16px] leading-[1.65] text-[#526158]">
            Reach our front desk by phone, WhatsApp, or email — or stop by Dr. Saleem Tabani Clinic in Gulberg III.
          </p>
        </div>

        {/* 4 Direct Contact Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          {/* Phone */}
          <div className="rounded-[26px] bg-white border border-[#E2E8E3] p-6 flex flex-col">
            <span className="w-11 h-11 rounded-2xl bg-[#E3ECE5] text-[#1D3729] flex items-center justify-center mb-4">
              <Phone className="w-5 h-5" />
            </span>
            <h2 className="text-[14px] font-semibold text-[#6F7D74] mb-1">Phone Number</h2>
            <a
              href={CLINIC_CONTACT.phoneHref}
              className="text-[17px] font-bold text-[#0F1813] hover:text-[#1D3729] tabular-nums mb-1"
            >
              {CLINIC_CONTACT.phoneDisplay}
            </a>
            <p className="text-[12.5px] text-[#6F7D74] tabular-nums mb-4">
              Landline: {CLINIC_CONTACT.landlineDisplay}
            </p>
            <button
              type="button"
              onClick={() => handleCopy('phone', CLINIC_CONTACT.phoneDisplay)}
              className="mt-auto inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D3729] cursor-pointer"
            >
              {copiedField === 'phone' ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy number
                </>
              )}
            </button>
          </div>

          {/* WhatsApp */}
          <div className="rounded-[26px] bg-[#E3ECE5] p-6 flex flex-col">
            <span className="w-11 h-11 rounded-2xl bg-[#1D3729] text-white flex items-center justify-center mb-4">
              <MessageCircle className="w-5 h-5" />
            </span>
            <h2 className="text-[14px] font-semibold text-[#46574C] mb-1">WhatsApp</h2>
            <p className="text-[17px] font-bold text-[#0F1813] tabular-nums mb-1">
              {CLINIC_CONTACT.phoneDisplay}
            </p>
            <p className="text-[12.5px] text-[#4C5C52] mb-4">
              Quick replies for appointments & lab reports
            </p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D3729] hover:underline"
            >
              Chat on WhatsApp
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Email */}
          <div className="rounded-[26px] bg-white border border-[#E2E8E3] p-6 flex flex-col">
            <span className="w-11 h-11 rounded-2xl bg-[#E3ECE5] text-[#1D3729] flex items-center justify-center mb-4">
              <Mail className="w-5 h-5" />
            </span>
            <h2 className="text-[14px] font-semibold text-[#6F7D74] mb-1">Email</h2>
            <a
              href={`mailto:${CLINIC_CONTACT.email}`}
              className="text-[16px] font-bold text-[#0F1813] hover:text-[#1D3729] break-all mb-1"
            >
              {CLINIC_CONTACT.email}
            </a>
            <p className="text-[12.5px] text-[#6F7D74] mb-4">
              For referrals, reports & inquiries
            </p>
            <button
              type="button"
              onClick={() => handleCopy('email', CLINIC_CONTACT.email)}
              className="mt-auto inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D3729] cursor-pointer"
            >
              {copiedField === 'email' ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy email
                </>
              )}
            </button>
          </div>

          {/* Address */}
          <div className="rounded-[26px] bg-white border border-[#E2E8E3] p-6 flex flex-col">
            <span className="w-11 h-11 rounded-2xl bg-[#E3ECE5] text-[#1D3729] flex items-center justify-center mb-4">
              <MapPin className="w-5 h-5" />
            </span>
            <h2 className="text-[14px] font-semibold text-[#6F7D74] mb-1">Clinic Address</h2>
            <p className="text-[14.5px] font-bold text-[#0F1813] leading-snug mb-4">
              {CLINIC_CONTACT.address}
            </p>
            <button
              type="button"
              onClick={() => handleCopy('address', CLINIC_CONTACT.address)}
              className="mt-auto inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1D3729] cursor-pointer"
            >
              {copiedField === 'address' ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy address
                </>
              )}
            </button>
          </div>
        </div>

        {/* Map Panel + Inquiry Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Clinic Location Map Card */}
          <div className="lg:col-span-7 flex flex-col rounded-[32px] bg-white border border-[#E2E8E3] overflow-hidden soft-elevated">
            {/* Styled Carely Neighborhood Vector Map */}
            <div className="relative flex flex-col sm:flex-1 bg-[#EAF0EB] overflow-hidden">
              <div className="aspect-[16/10] sm:aspect-auto sm:flex-1 sm:min-h-[340px] w-full">
                <svg
                  viewBox="0 0 800 440"
                  className="w-full h-full object-cover"
                  role="img"
                  aria-label="Illustrated map showing Dr. Saleem Tabani Clinic location in Gulberg III, Lahore"
                >
                {/* Background Park & Blocks */}
                <rect width="800" height="440" fill="#E8EFE9" />
                <rect x="40" y="38" width="180" height="120" rx="18" fill="#DCE7DE" />
                <rect x="260" y="260" width="210" height="140" rx="18" fill="#DCE7DE" />
                <rect x="570" y="45" width="180" height="130" rx="18" fill="#D4E2D7" />
                <rect x="560" y="220" width="190" height="165" rx="18" fill="#E0EAE2" />

                {/* Subtle Secondary Streets */}
                <path d="M0 190 H800" stroke="#F6F7F4" strokeWidth="18" />
                <path d="M0 320 H800" stroke="#F6F7F4" strokeWidth="10" />
                <path d="M235 0 V440" stroke="#F6F7F4" strokeWidth="14" />
                <path d="M525 0 V440" stroke="#F6F7F4" strokeWidth="18" />

                {/* Main Avenue Curve */}
                <path
                  d="M-10 90 Q 260 110 410 190 T 820 265"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="26"
                />
                <path
                  d="M-10 90 Q 260 110 410 190 T 820 265"
                  fill="none"
                  stroke="#C9D7CC"
                  strokeWidth="2"
                  strokeDasharray="8 8"
                />

                {/* Street Labels */}
                <text x="115" y="179" fill="#64786A" fontSize="13" fontWeight="600">
                  MM Alam Road
                </text>
                <text x="536" y="102" fill="#64786A" fontSize="13" fontWeight="600" transform="rotate(90 536 102)">
                  Main Boulevard
                </text>
                <text x="615" y="114" fill="#526B59" fontSize="13" fontWeight="600">
                  Liberty Park
                </text>
                <text x="296" y="336" fill="#526B59" fontSize="13" fontWeight="600">
                  Patient Parking Lot
                </text>

                {/* Clinic Pin Shadow & Halo */}
                <circle cx="408" cy="190" r="46" fill="#1D3729" fillOpacity="0.1" />
                <circle cx="408" cy="190" r="24" fill="#1D3729" fillOpacity="0.18" />

                {/* Carely Clinic Pin */}
                <circle cx="408" cy="190" r="13" fill="#1D3729" stroke="#FFFFFF" strokeWidth="4" />
                </svg>
              </div>

              {/* Pin Info Card — below map on mobile so it never hides the map, floating on sm+ */}
              <div className="relative sm:absolute sm:left-5 sm:bottom-5 sm:right-auto sm:max-w-sm m-4 sm:m-0 rounded-[24px] glass-card p-4 sm:p-5">
                <p className="text-[12px] font-semibold text-[#6F8877] mb-1">
                  Dr. Saleem Tabani Clinic Location
                </p>
                <p className="text-[16px] font-bold text-[#0F1813] leading-snug mb-1">
                  Emerald Medical Plaza, Suite 204
                </p>
                <p className="text-[13px] text-[#526158] mb-4">
                  Gulberg III, Lahore · Complimentary parking available
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={CLINIC_CONTACT.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[13px] font-semibold transition-colors whitespace-nowrap"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Get Directions
                  </a>
                  <a
                    href={CLINIC_CONTACT.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#E3ECE5] hover:bg-[#D5E3D8] text-[#1D3729] text-[13px] font-semibold transition-colors whitespace-nowrap"
                  >
                    Open in Google Maps
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Clinic Hours Strip */}
            <div className="p-5 sm:p-6 border-t border-[#E2E8E3] bg-[#FBFDF9] grid grid-cols-1 sm:grid-cols-3 gap-4">
              {CLINIC_CONTACT.hours.map((entry) => (
                <div key={entry.day} className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#1D3729] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[13px] font-bold text-[#0F1813]">{entry.day}</p>
                    <p className="text-[12.5px] text-[#526158] tabular-nums">{entry.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Message Form */}
          <form
            onSubmit={handleMessageSubmit}
            className="lg:col-span-5 rounded-[32px] bg-white border border-[#E2E8E3] p-5 sm:p-8 soft-elevated flex flex-col justify-between space-y-5"
            noValidate
          >
            <div className="space-y-5">
              <div>
                <h2 className="text-[22px] font-bold text-[#0F1813] mb-1.5">
                  Send us a quick message
                </h2>
                <p className="text-[14px] text-[#526158]">
                  Have a question about tests, fees, or doctor schedules? We typically reply within a few hours.
                </p>
              </div>

              {sent && (
                <div className="rounded-2xl bg-[#E3ECE5] p-4 flex items-center gap-2.5 text-[13.5px] font-medium text-[#1D3729]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Message received! Our care coordinator will reach out shortly.</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[13px] font-semibold text-[#3C4B42] mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-2xl border border-[#DCE3DD] bg-[#F9FAF8] px-4 py-3 text-[14.5px] text-[#0F1813] focus:border-[#1D3729] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-phone"
                  className="block text-[13px] font-semibold text-[#3C4B42] mb-1.5"
                >
                  Phone or WhatsApp (optional)
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 0000000"
                  className="w-full rounded-2xl border border-[#DCE3DD] bg-[#F9FAF8] px-4 py-3 text-[14.5px] text-[#0F1813] focus:border-[#1D3729] focus:bg-white tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[13px] font-semibold text-[#3C4B42] mb-1.5"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can our clinic team help you?"
                  className="w-full rounded-2xl border border-[#DCE3DD] bg-[#F9FAF8] px-4 py-3 text-[14.5px] text-[#0F1813] focus:border-[#1D3729] focus:bg-white resize-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-[13px] font-medium text-[#8C2D2D]">
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#1D3729] hover:bg-[#14271D] text-white text-[14.5px] font-semibold transition-colors cursor-pointer"
            >
              <span>Send Message</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
