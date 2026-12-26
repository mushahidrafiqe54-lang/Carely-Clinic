import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  HeartPulse,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useClinicData } from '../../context/ClinicDataContext';
import { SafeImage } from '../SafeImage';

interface AdminLoginProps {
  onBackToSite: () => void;
}

export function AdminLogin({ onBackToSite }: AdminLoginProps) {
  const { loginAdmin } = useClinicData();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [forgotHint, setForgotHint] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const result = loginAdmin(email, password);
    if (!result.ok) {
      setError(result.error ?? 'Unable to sign in.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7F4] flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-[1040px] bg-white rounded-[24px] sm:rounded-[28px] shadow-[0_30px_70px_-24px_rgba(29,55,41,0.22)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-[#DCE3DD]">
        {/* Left Deep Forest Pine Brand & Doctor Panel (matching public website hero & footer palette) */}
        <div className="lg:col-span-6 relative bg-gradient-to-br from-[#1D3729] via-[#172C21] to-[#0F2017] text-white flex flex-col justify-between p-5 sm:p-10 min-h-0 lg:min-h-[600px] overflow-hidden">
          {/* Soft botanical sage decorative rings */}
          <div
            aria-hidden="true"
            className="absolute -left-20 -top-20 w-72 h-72 rounded-full bg-[#8FA897]/15 blur-xl"
          />
          <div
            aria-hidden="true"
            className="absolute -right-16 bottom-12 w-64 h-64 rounded-full bg-[#2B4E3B]/45 blur-2xl"
          />

          <div className="relative z-10 flex items-center justify-between">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/12 hover:bg-white/20 text-white text-[12.5px] font-semibold backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Website</span>
            </button>
          </div>

          <div className="relative z-10 grid grid-cols-1 min-[420px]:grid-cols-12 gap-3 sm:gap-4 items-end mt-5 lg:mt-0">
            <div className="min-[420px]:col-span-7 relative flex items-end justify-center min-[420px]:justify-start">
              <div className="w-full aspect-[4/4.6] max-h-[180px] sm:max-h-[360px] flex items-end justify-center">
                <SafeImage
                  src="/assets/aistudio/Distinguished_Man_in_Navy_Waistcoat_031aea52.png"
                  alt="Dr. Saleem Tabani"
                  className="w-full h-full object-contain object-bottom drop-shadow-[0_18px_32px_rgba(0,0,0,0.35)]"
                  fallbackTitle="Dr. Saleem Tabani"
                />
              </div>
            </div>

            <div className="min-[420px]:col-span-5 pb-2 sm:pb-4 text-center flex flex-col items-center">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-white/12 border border-[#8FA897]/35 backdrop-blur-sm flex items-center justify-center mb-3 sm:mb-4 shadow-lg">
                <HeartPulse className="w-7 h-7 sm:w-9 sm:h-9 text-white" strokeWidth={1.7} />
              </div>
              <h1 className="text-[18px] sm:text-[22px] font-bold leading-tight tracking-[-0.02em]">
                Dr. Saleem Tabani
              </h1>
              <p className="text-[13px] sm:text-[13.5px] font-semibold text-[#B7CEC0] mt-0.5">
                Medical Care
              </p>
              <p className="font-script text-[22px] sm:text-[24px] leading-none text-[#E3ECE5] mt-3 sm:mt-5">
                Your Health
                <br />
                Our Priority
              </p>
            </div>
          </div>
        </div>

        {/* Right Alabaster/White Login Form Card */}
        <div className="lg:col-span-6 p-5 sm:p-11 flex flex-col justify-center bg-[#FBFDF9]">
          <div className="max-w-sm w-full mx-auto">
            <div className="flex flex-col items-center text-center mb-6 sm:mb-7">
              <span className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-[#1D3729] text-white flex items-center justify-center shadow-[0_12px_26px_-10px_rgba(29,55,41,0.45)] mb-4">
                <ShieldCheck className="w-6 h-6 sm:w-7 sm:h-7" />
              </span>
              <h2 className="text-[25px] sm:text-[28px] font-bold tracking-[-0.03em] text-[#0F1813]">
                Admin Login
              </h2>
              <p className="text-[14px] text-[#526158] mt-1">
                Sign in to manage Dr. Saleem Tabani Clinic
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-[12.5px] font-semibold text-[#2E4035] mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6F8877] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter admin email"
                    autoComplete="username"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none focus:ring-3 focus:ring-[#1D3729]/12 text-[14px] text-[#0F1813]"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-[12.5px] font-semibold text-[#2E4035] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6F8877] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none focus:ring-3 focus:ring-[#1D3729]/12 text-[14px] text-[#0F1813]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6F8877] hover:text-[#1D3729] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-[13px] pt-0.5">
                <span className="text-[12.5px] text-[#526158]">
                  Authorized Admin Only
                </span>
                <button
                  type="button"
                  onClick={() => setForgotHint((prev) => !prev)}
                  className="font-semibold text-[#1D3729] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              {forgotHint && (
                <div className="rounded-xl bg-[#EDF3EE] border border-[#D5E3D8] px-3.5 py-2.5 text-[12.5px] text-[#1D3729]">
                  Only the authorized clinic administrator email and password can sign in. Contact clinic management if you need access.
                </div>
              )}

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-[0_12px_24px_-10px_rgba(29,55,41,0.45)] cursor-pointer mt-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </button>
            </form>

            <p className="text-center text-[12px] text-[#6F8877] mt-6">
              Local clinic admin panel synced directly with the website pages.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
