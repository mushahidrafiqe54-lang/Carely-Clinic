import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Code2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Save,
} from 'lucide-react';
import { useClinicData } from '../../context/ClinicDataContext';

export function AdminContactSection() {
  const { contact, updateContact } = useClinicData();
  const [phoneDisplay, setPhoneDisplay] = useState(contact.phoneDisplay);
  const [whatsappNumber, setWhatsappNumber] = useState(contact.whatsappNumber);
  const [email, setEmail] = useState(contact.email);
  const [address, setAddress] = useState(contact.address);
  const [shortAddress, setShortAddress] = useState(contact.shortAddress);
  const [mapEmbedCode, setMapEmbedCode] = useState(contact.mapEmbedCode);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    updateContact({
      phoneDisplay: phoneDisplay.trim() || contact.phoneDisplay,
      whatsappNumber: whatsappNumber.replace(/\D/g, '') || contact.whatsappNumber,
      email: email.trim() || contact.email,
      address: address.trim() || contact.address,
      shortAddress: shortAddress.trim() || contact.shortAddress,
      mapEmbedCode: mapEmbedCode.trim(),
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2400);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#0F1813]">
          Contact Settings
        </h1>
        <p className="text-[13.5px] text-[#526158]">
          Changes saved here update the Contact page, Footer, and WhatsApp order buttons instantly.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-[#DCE3DD] p-4 sm:p-6 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start"
      >
        {/* Left column */}
        <div className="lg:col-span-4 space-y-4">
          <label className="block">
            <span className="block text-[12.5px] font-semibold text-[#2E4035] mb-1.5">
              Phone Number
            </span>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#1D3729] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={phoneDisplay}
                onChange={(e) => setPhoneDisplay(e.target.value)}
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[14px]"
              />
            </div>
          </label>

          <label className="block">
            <span className="block text-[12.5px] font-semibold text-[#2E4035] mb-1.5">
              WhatsApp Number (digits)
            </span>
            <div className="relative">
              <MessageCircle className="w-4 h-4 text-[#1D3729] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[14px]"
              />
            </div>
          </label>

          <label className="block">
            <span className="block text-[12.5px] font-semibold text-[#2E4035] mb-1.5">
              Email Address
            </span>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#1D3729] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[14px]"
              />
            </div>
          </label>
        </div>

        {/* Middle column */}
        <div className="lg:col-span-4 space-y-4">
          <label className="block">
            <span className="block text-[12.5px] font-semibold text-[#2E4035] mb-1.5">
              Clinic Address
            </span>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#1D3729] absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[14px]"
              />
            </div>
          </label>

          <label className="block">
            <span className="block text-[12.5px] font-semibold text-[#2E4035] mb-1.5">
              Short City / Area
            </span>
            <input
              type="text"
              value={shortAddress}
              onChange={(e) => setShortAddress(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[14px]"
            />
          </label>

          <label className="block">
            <span className="block text-[12.5px] font-semibold text-[#2E4035] mb-1.5">
              Google Map Embed Code
            </span>
            <div className="relative">
              <Code2 className="w-4 h-4 text-[#1D3729] absolute left-3.5 top-3.5" />
              <textarea
                rows={3}
                value={mapEmbedCode}
                onChange={(e) => setMapEmbedCode(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none text-[12.5px] font-mono"
              />
            </div>
          </label>
        </div>

        {/* Right column: Illustrated Map Pin Preview + Save */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="rounded-2xl border border-[#DCE3DD] bg-[#EDF3EE] h-[196px] relative overflow-hidden flex items-center justify-center">
            <svg viewBox="0 0 320 196" className="w-full h-full" aria-hidden="true">
              <rect width="320" height="196" fill="#EDF3EE" />
              <path d="M0 110 Q 90 95, 170 115 T 320 90" stroke="#FFFFFF" strokeWidth="14" fill="none" />
              <path d="M120 0 L 145 196" stroke="#FFFFFF" strokeWidth="11" fill="none" />
              <path d="M230 0 L 210 196" stroke="#FFFFFF" strokeWidth="9" fill="none" />
              <path d="M0 55 L 320 40" stroke="#D7E3DC" strokeWidth="6" fill="none" />
              <rect x="42" y="128" width="52" height="36" rx="8" fill="#C4D6CA" />
              <rect x="236" y="114" width="60" height="44" rx="8" fill="#C4D6CA" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="w-10 h-10 rounded-full bg-[#1D3729] text-white flex items-center justify-center shadow-lg">
                <MapPin className="w-5 h-5" />
              </span>
              <span className="mt-1.5 px-3 py-1 rounded-full bg-white/95 text-[#0F1813] text-[12.5px] font-bold shadow-sm border border-[#DCE3DD]">
                {shortAddress || 'Clinic Location'}
              </span>
            </div>
          </div>

          {saved && (
            <div className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#EDF3EE] border border-[#D5E3D8] text-[#1D3729] text-[12.5px] font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Contact settings updated live
            </div>
          )}

          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Update Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
