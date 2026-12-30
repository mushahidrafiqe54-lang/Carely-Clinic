import { useState, type FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  HeartPulse,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Phone,
  Stethoscope,
  User as UserIcon,
  UserPlus,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useClinicData } from '../context/ClinicDataContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase/client';
import type { PageId } from '../types';

interface LoginPageProps {
  user: User | null;
  onUserChange: (user: User | null) => void;
  onNavigate: (page: PageId) => void;
}

type AuthMode = 'signin' | 'signup';

export function LoginPage({ user, onUserChange, onNavigate }: LoginPageProps) {
  const { recordPatientLogin } = useClinicData();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [suggestSignUp, setSuggestSignUp] = useState(false);
  const [suggestSignIn, setSuggestSignIn] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError('');
    setNotice('');
    setNeedsConfirmation(false);
    setSuggestSignUp(false);
    setSuggestSignIn(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setNeedsConfirmation(false);
    setSuggestSignUp(false);
    setSuggestSignIn(false);

    if (!isSupabaseConfigured || !supabase) {
      setError('Login service is currently unavailable. Please try again later.');
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup' && !fullName.trim()) {
      setError('Please enter your full name to create an account.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (signInError) {
          const msg = signInError.message || 'Invalid email or password.';
          if (msg.toLowerCase().includes('email not confirmed')) {
            setNeedsConfirmation(true);
            recordPatientLogin({
              email: trimmedEmail,
              status: 'Pending Verification',
              incrementCount: false,
            });
            setError(
              'Your email is not confirmed yet. Please click the verification link in your inbox or resend it below.'
            );
          } else if (msg.toLowerCase().includes('invalid login credentials')) {
            setSuggestSignUp(true);
            setError(
              'Email or password is incorrect, or this email is not registered yet. Use Create Account first if you are new.'
            );
          } else {
            setError(msg);
          }
          return;
        }
        if (data.user) {
          recordPatientLogin({
            id: data.user.id,
            email: data.user.email ?? trimmedEmail,
            fullName:
              typeof data.user.user_metadata?.full_name === 'string'
                ? data.user.user_metadata.full_name
                : undefined,
            phone:
              typeof data.user.user_metadata?.phone === 'string'
                ? data.user.user_metadata.phone
                : undefined,
            status: 'Signed In',
            incrementCount: true,
          });
        }
        onUserChange(data.user ?? null);
        setPassword('');
      } else {
        const redirectTo = window.location.origin;
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: redirectTo,
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
            },
          },
        });
        if (signUpError) {
          const msg = signUpError.message || 'Unable to create your account.';
          const lowerMsg = msg.toLowerCase();
          if (
            lowerMsg.includes('already registered') ||
            lowerMsg.includes('already exists') ||
            lowerMsg.includes('user_already_exists')
          ) {
            setSuggestSignIn(true);
            setNeedsConfirmation(true);
            setError(
              'This email is already registered. Please switch to Sign In, or resend the verification email if you have not confirmed it yet.'
            );
          } else if (lowerMsg.includes('rate limit')) {
            setError('Too many attempts. Please wait a minute and try again.');
          } else {
            setError(msg);
          }
          return;
        }

        const isDuplicateIdentity =
          Array.isArray(data.user?.identities) && data.user.identities.length === 0;

        if (isDuplicateIdentity) {
          setSuggestSignIn(true);
          setNeedsConfirmation(true);
          setError(
            'This email is already registered. Please switch to Sign In, or resend the verification email if you have not confirmed it yet.'
          );
          return;
        }

        if (data.session && data.user) {
          recordPatientLogin({
            id: data.user.id,
            email: data.user.email ?? trimmedEmail,
            fullName: fullName.trim(),
            phone: phone.trim(),
            status: 'Signed In',
            incrementCount: true,
          });
          onUserChange(data.user);
          setPassword('');
        } else {
          recordPatientLogin({
            id: data.user?.id,
            email: data.user?.email ?? trimmedEmail,
            fullName: fullName.trim(),
            phone: phone.trim(),
            status: 'Pending Verification',
            incrementCount: false,
          });
          setNeedsConfirmation(true);
          setNotice(
            'Account created! Please check your email inbox (and spam folder) and click the verification link before signing in.'
          );
          setPassword('');
          setMode('signin');
        }
      }
    } catch {
      setError('Unable to reach the authentication service. Please check your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendConfirmation = async () => {
    setError('');
    setNotice('');
    if (!isSupabaseConfigured || !supabase) {
      setError('Verification service is currently unavailable.');
      return;
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter your email address first.');
      return;
    }
    setSubmitting(true);
    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email: trimmedEmail,
        options: {
          emailRedirectTo: window.location.origin,
        },
      });
      if (resendError) {
        setError(resendError.message || 'Could not resend verification email.');
        return;
      }
      setNotice('Verification link sent! Please check your email inbox and spam folder.');
    } catch {
      setError('Unable to resend verification email right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setNotice('');
    setNeedsConfirmation(false);
    setSuggestSignUp(false);

    if (!isSupabaseConfigured || !supabase) {
      setError('Password reset service is currently unavailable.');
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Enter your email address above first so we can send a reset link.');
      return;
    }

    setSubmitting(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: window.location.origin,
      });
      if (resetError) {
        setError(resetError.message || 'Could not send reset email.');
        return;
      }
      setNotice('Password reset instructions have been sent to your email address.');
    } catch {
      setError('Unable to send password reset email right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setError('');
    setNotice('');
    if (!supabase) {
      onUserChange(null);
      return;
    }
    setSubmitting(true);
    try {
      await supabase.auth.signOut();
      onUserChange(null);
    } finally {
      setSubmitting(false);
    }
  };

  const displayName =
    (typeof user?.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()) ||
    user?.email?.split('@')[0] ||
    'Patient';

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="min-h-screen bg-[#F6F7F4] flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-[1040px] bg-white rounded-[24px] sm:rounded-[28px] shadow-[0_30px_70px_-24px_rgba(29,55,41,0.22)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-[#DCE3DD]">
        {/* Left Deep Forest Pine Clinic Brand Panel */}
        <div className="lg:col-span-6 relative bg-gradient-to-br from-[#1D3729] via-[#172C21] to-[#0F2017] text-white flex flex-col justify-between p-5 sm:p-10 min-h-0 lg:min-h-[620px] overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -left-20 -top-20 w-72 h-72 rounded-full bg-[#8FA897]/15 blur-xl"
          />
          <div
            aria-hidden="true"
            className="absolute -right-16 bottom-12 w-64 h-64 rounded-full bg-[#2B4E3B]/45 blur-2xl"
          />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/12 hover:bg-white/20 text-white text-[12.5px] font-semibold backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Website</span>
            </button>
          </div>

          <div className="relative z-10 my-5 lg:my-0 space-y-4 sm:space-y-5">
            <div>
              <p className="text-[12.5px] font-medium text-[#B7CEC0]">
                Patient Portal · Dr. Saleem Tabani Clinic
              </p>
              <h1 className="text-[24px] sm:text-[32px] font-bold leading-[1.15] tracking-[-0.025em] mt-2 text-balance">
                Calm, connected care in one account.
              </h1>
            </div>

            <div className="space-y-2 text-[13px] sm:text-[13.5px] text-[#DCE8DF]">
              <p>01. Faster clinic &amp; online appointment bookings</p>
              <p>02. Direct medicine &amp; prescription order requests</p>
              <p>03. Secure sign-in synced with your patient email</p>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-1 min-[400px]:grid-cols-12 gap-3 sm:gap-4 items-end pt-3 border-t border-white/10">
            <div className="min-[400px]:col-span-6 relative flex items-end justify-center min-[400px]:justify-start">
              <div className="w-full aspect-[4/4.2] max-h-[160px] sm:max-h-[220px] flex items-end justify-center">
                <SafeImage
                  src="/assets/aistudio/Confident_Doctor_Portrait_Cutout_51da681c.png"
                  alt="Dr. Saleem Tabani"
                  className="w-full h-full object-contain object-bottom drop-shadow-[0_18px_32px_rgba(0,0,0,0.35)]"
                  fallbackTitle="Dr. Saleem Tabani"
                />
              </div>
            </div>

            <div className="min-[400px]:col-span-6 pb-1 sm:pb-3 text-center min-[400px]:text-left flex flex-col items-center min-[400px]:items-start">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/12 border border-[#8FA897]/35 backdrop-blur-sm flex items-center justify-center mb-2.5 sm:mb-3 shadow-lg">
                <HeartPulse className="w-5 h-5 sm:w-6 sm:h-6 text-white" strokeWidth={1.7} />
              </div>
              <p className="text-[16px] sm:text-[17px] font-bold leading-tight tracking-[-0.02em]">
                Dr. Saleem Tabani
              </p>
              <p className="text-[12px] sm:text-[12.5px] font-medium text-[#B7CEC0] mt-0.5">
                Family Medical Care
              </p>
              <p className="font-script text-[20px] sm:text-[22px] leading-none text-[#E3ECE5] mt-2.5 sm:mt-3">
                Your Health, Our Priority
              </p>
            </div>
          </div>
        </div>

        {/* Right Alabaster/Paper Auth & Account Column */}
        <div className="lg:col-span-6 p-5 sm:p-11 flex flex-col justify-center bg-[#FBFDF9]">
          <div className="max-w-sm w-full mx-auto">
            {user ? (
              <div className="space-y-6">
                <div className="flex flex-col items-center text-center">
                  <span className="w-16 h-16 rounded-2xl bg-[#1D3729] text-white text-[20px] font-bold flex items-center justify-center shadow-[0_12px_26px_-10px_rgba(29,55,41,0.45)] mb-4">
                    {initials || <UserIcon className="w-7 h-7" />}
                  </span>
                  <h2 className="text-[24px] sm:text-[26px] font-bold tracking-[-0.03em] text-[#0F1813]">
                    {displayName}
                  </h2>
                  <p className="text-[14px] text-[#526158] mt-1 break-all">
                    {user.email}
                  </p>
                  <p className="text-[12.5px] text-[#1D3729] font-medium mt-2">
                    Signed in · Patient Account Active
                  </p>
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('appointments')}
                    className="w-full h-12 px-4 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[13.5px] sm:text-[14.5px] font-semibold inline-flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <CalendarCheck className="w-4 h-4 shrink-0" />
                      <span>Book an Appointment</span>
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('services')}
                    className="w-full h-12 px-4 rounded-xl bg-[#EDF3EE] hover:bg-[#E3ECE5] text-[#1D3729] text-[13.5px] sm:text-[14.5px] font-semibold inline-flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Stethoscope className="w-4 h-4 shrink-0" />
                      <span>Explore Medical Services</span>
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="w-full h-11 px-4 rounded-xl bg-white border border-[#DCE3DD] hover:border-[#1D3729] text-[#0F1813] text-[13.5px] sm:text-[14px] font-semibold inline-flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Return to Clinic Home
                  </button>
                </div>

                <div className="pt-4 border-t border-[#DCE3DD]">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={submitting}
                    className="w-full h-11 rounded-xl border border-red-200 bg-red-50/70 hover:bg-red-100/70 text-red-700 text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{submitting ? 'Signing Out...' : 'Sign Out'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col items-center text-center mb-6">
                  <span className="w-13 h-13 rounded-2xl bg-[#1D3729] text-white flex items-center justify-center shadow-[0_12px_26px_-10px_rgba(29,55,41,0.45)] mb-4">
                    {mode === 'signin' ? (
                      <LogIn className="w-6 h-6" />
                    ) : (
                      <UserPlus className="w-6 h-6" />
                    )}
                  </span>
                  <h2 className="text-[28px] font-bold tracking-[-0.03em] text-[#0F1813]">
                    {mode === 'signin' ? 'Patient Login' : 'Create Account'}
                  </h2>
                  <p className="text-[14px] text-[#526158] mt-1">
                    {mode === 'signin'
                      ? 'Sign in to your Dr. Saleem Tabani Clinic account'
                      : 'Register to manage your clinic visits'}
                  </p>
                </div>

                {/* Mode Segmented Toggle */}
                <div
                  role="tablist"
                  aria-label="Account access mode"
                  className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EDF3EE] border border-[#DCE3DD] mb-6"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signin'}
                    onClick={() => switchMode('signin')}
                    className={`h-9 rounded-lg text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      mode === 'signin'
                        ? 'bg-white text-[#0F1813] shadow-sm'
                        : 'text-[#526158] hover:text-[#1D3729]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signup'}
                    onClick={() => switchMode('signup')}
                    className={`h-9 rounded-lg text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      mode === 'signup'
                        ? 'bg-white text-[#0F1813] shadow-sm'
                        : 'text-[#526158] hover:text-[#1D3729]'
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === 'signup' && (
                    <>
                      <div>
                        <label
                          htmlFor="patient-name"
                          className="block text-[12.5px] font-semibold text-[#2E4035] mb-1.5"
                        >
                          Full Name
                        </label>
                        <div className="relative">
                          <UserIcon className="w-4 h-4 text-[#6F8877] absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            id="patient-name"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Enter your full name"
                            autoComplete="name"
                            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none focus:ring-3 focus:ring-[#1D3729]/12 text-[14px] text-[#0F1813]"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="patient-phone"
                          className="block text-[12.5px] font-semibold text-[#2E4035] mb-1.5"
                        >
                          Phone Number <span className="font-normal text-[#6F7D74]">(optional)</span>
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-[#6F8877] absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            id="patient-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="0300-1234567"
                            autoComplete="tel"
                            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none focus:ring-3 focus:ring-[#1D3729]/12 text-[14px] text-[#0F1813] tabular-nums"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label
                      htmlFor="patient-email"
                      className="block text-[12.5px] font-semibold text-[#2E4035] mb-1.5"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#6F8877] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="patient-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                        className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none focus:ring-3 focus:ring-[#1D3729]/12 text-[14px] text-[#0F1813]"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="patient-password"
                      className="block text-[12.5px] font-semibold text-[#2E4035] mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#6F8877] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="patient-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={
                          mode === 'signin'
                            ? 'Enter your password'
                            : 'Minimum 6 characters'
                        }
                        autoComplete={
                          mode === 'signin' ? 'current-password' : 'new-password'
                        }
                        minLength={6}
                        className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-[#DCE3DD] focus:border-[#1D3729] focus:outline-none focus:ring-3 focus:ring-[#1D3729]/12 text-[14px] text-[#0F1813]"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6F8877] hover:text-[#1D3729] cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {mode === 'signin' && (
                    <div className="flex items-center justify-between text-[13px] pt-0.5">
                      <span className="text-[12.5px] text-[#526158]">
                        Secure Patient Access
                      </span>
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        disabled={submitting}
                        className="font-semibold text-[#1D3729] hover:underline cursor-pointer disabled:opacity-60"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}

                  {notice && (
                    <div className="rounded-xl bg-[#EDF3EE] border border-[#D5E3D8] px-3.5 py-2.5 text-[12.5px] font-medium text-[#1D3729] space-y-2">
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{notice}</span>
                      </div>
                      {needsConfirmation && (
                        <button
                          type="button"
                          onClick={handleResendConfirmation}
                          disabled={submitting}
                          className="text-[12px] font-semibold underline text-[#1D3729] hover:text-[#14271D] cursor-pointer disabled:opacity-60"
                        >
                          Resend Verification Email
                        </button>
                      )}
                    </div>
                  )}

                  {error && (
                    <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-[12.5px] font-medium text-red-700 space-y-2">
                      <p>{error}</p>
                      <div className="flex flex-wrap items-center gap-3">
                        {suggestSignIn && (
                          <button
                            type="button"
                            onClick={() => switchMode('signin')}
                            className="text-[12px] font-semibold underline text-red-800 hover:text-red-950 cursor-pointer"
                          >
                            Switch to Sign In →
                          </button>
                        )}
                        {suggestSignUp && (
                          <button
                            type="button"
                            onClick={() => switchMode('signup')}
                            className="text-[12px] font-semibold underline text-red-800 hover:text-red-950 cursor-pointer"
                          >
                            Switch to Create Account →
                          </button>
                        )}
                        {needsConfirmation && (
                          <button
                            type="button"
                            onClick={handleResendConfirmation}
                            disabled={submitting}
                            className="text-[12px] font-semibold underline text-red-800 hover:text-red-950 cursor-pointer disabled:opacity-60"
                          >
                            Resend Verification Email
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-12 rounded-xl bg-[#1D3729] hover:bg-[#14271D] text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-[0_12px_24px_-10px_rgba(29,55,41,0.45)] cursor-pointer mt-2 disabled:opacity-60"
                  >
                    {mode === 'signin' ? (
                      <>
                        <LogIn className="w-4 h-4" />
                        <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                      </>
                    )}
                  </button>
                </form>

                <p className="text-center text-[12.5px] text-[#6F7D74] mt-6">
                  {mode === 'signin' ? (
                    <>
                      New to the clinic?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signup')}
                        className="font-semibold text-[#1D3729] hover:underline cursor-pointer"
                      >
                        Create an account
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signin')}
                        className="font-semibold text-[#1D3729] hover:underline cursor-pointer"
                      >
                        Sign in
                      </button>
                    </>
                  )}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
