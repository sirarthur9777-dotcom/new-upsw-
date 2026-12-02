import React, { useState } from 'react';
import {
  Sun,
  Mail,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Zap,
  Globe,
  Award,
  X,
  Send,
  Sparkles
} from 'lucide-react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  db,
  doc,
  setDoc
} from '../../lib/firebase';
import { useApp } from '../../context/AppContext';

export const AuthScreen: React.FC = () => {
  const { companySettings, isDarkMode, loginAsDemo } = useApp();
  const [isSignUp, setIsSignUp] = useState(false);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Password Toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // UI States
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Forgot Password Modal State
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetStatus, setResetStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // Validation
  const validateEmail = (str: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str.trim());

  // Save User Profile to Firestore
  const saveUserProfileToFirestore = async (user: any, nameOverride?: string) => {
    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(
        userRef,
        {
          uid: user.uid,
          displayName: nameOverride || user.displayName || 'Solar Enterprise User',
          email: user.email,
          photoURL: user.photoURL || null,
          role: 'Admin',
          updatedAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString()
        },
        { merge: true }
      );
    } catch (err) {
      console.warn('Firestore profile sync note:', err);
    }
  };

  // Set Firebase Persistence based on "Remember Me"
  const applyPersistence = async () => {
    try {
      const mode = rememberMe ? browserLocalPersistence : browserSessionPersistence;
      await setPersistence(auth, mode);
    } catch (e) {
      console.warn('Persistence configuration note:', e);
    }
  };

  // Email / Password Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Field Validations
    if (!email.trim() || !validateEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (isSignUp) {
      if (!fullName.trim()) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match. Please re-enter.');
        return;
      }
    }

    setLoading(true);

    try {
      await applyPersistence();

      if (isSignUp) {
        // Sign Up Flow
        const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (res.user) {
          await updateProfile(res.user, { displayName: fullName.trim() });
          await saveUserProfileToFirestore(res.user, fullName.trim());
        }
        setSuccessMsg('Account created successfully! Redirecting to dashboard...');
      } else {
        // Sign In Flow
        const res = await signInWithEmailAndPassword(auth, email.trim(), password);
        if (res.user) {
          await saveUserProfileToFirestore(res.user);
        }
        setSuccessMsg('Sign in successful! Loading your dashboard...');
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed' || err.message?.includes('operation-not-allowed')) {
        setErrorMsg('Firebase Authentication provider is not enabled in the Firebase Console. Activating Demo Admin mode...');
        setSuccessMsg('Entering Demo Admin ERP Session...');
        setTimeout(() => {
          loginAsDemo(email.trim() || 'admin@solarix.com', fullName.trim() || 'Solar Admin');
        }, 1000);
      } else if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('This email address is already registered. Please sign in instead.');
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setErrorMsg('Invalid email or password. Please verify your credentials.');
      } else if (err.code === 'auth/user-not-found') {
        setErrorMsg('No user account found with this email.');
      } else if (err.code === 'auth/too-many-requests') {
        setErrorMsg('Access temporarily blocked due to multiple failed attempts. Try again later.');
      } else {
        setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Google Authentication Handler
  const handleGoogleAuth = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      await applyPersistence();
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        await saveUserProfileToFirestore(res.user);
        setSuccessMsg('Successfully authenticated with Google!');
      }
    } catch (err: any) {
      console.error('Google Auth Error:', err);
      if (err.code === 'auth/operation-not-allowed' || err.message?.includes('operation-not-allowed')) {
        setErrorMsg('Google Sign-In is not enabled in Firebase Console. Activating Demo Admin mode...');
        setSuccessMsg('Entering Demo Admin ERP Session...');
        setTimeout(() => {
          loginAsDemo('google.user@solarix.com', 'Google Admin (Demo)');
        }, 1000);
      } else if (err.code === 'auth/unauthorized-domain' || err.message?.includes('unauthorized-domain')) {
        setErrorMsg('This domain is not authorized in Firebase Console (Authentication > Settings > Authorized Domains). Adding Netlify domain to Firebase authorized domains is required.');
      } else if (err.code !== 'auth/popup-closed-by-user') {
        setErrorMsg(err.message || 'Google Sign-In failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password Handler
  const handleSendResetLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetStatus(null);

    if (!resetEmail.trim() || !validateEmail(resetEmail)) {
      setResetStatus({ type: 'error', msg: 'Please enter a valid email address.' });
      return;
    }

    setResetLoading(true);

    try {
      await sendPasswordResetEmail(auth, resetEmail.trim());
      setResetStatus({
        type: 'success',
        msg: `Password reset instructions sent to ${resetEmail}. Please check your inbox.`
      });
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed' || err.message?.includes('operation-not-allowed')) {
        setResetStatus({
          type: 'error',
          msg: 'Password reset via email is not enabled in Firebase Console. You can use Demo Admin access.'
        });
      } else if (err.code === 'auth/user-not-found') {
        setResetStatus({ type: 'error', msg: 'No account found with this email address.' });
      } else {
        setResetStatus({ type: 'error', msg: err.message || 'Failed to send password reset email.' });
      }
    } finally {
      setResetLoading(false);
    }
  };

  const inputStyle =
    'w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#1A2030] border border-[#20283A]/12 dark:border-white/12 focus:border-[#6575D8] dark:focus:border-[#929FFF] focus:ring-2 focus:ring-[#6575D8]/20 text-[#20283A] dark:text-[#F2F4FA] text-xs placeholder:text-[#748096]/70 dark:placeholder:text-[#A2ABC0]/60 focus:outline-none transition-all';

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen w-full glass-atmosphere text-[#20283A] dark:text-[#F2F4FA] flex items-center justify-center p-4 md:p-8 selection:bg-[#6575D8]/20 selection:text-[#5262C4]">
        <div className="w-full max-w-5xl bg-white/72 dark:bg-[#262D3F]/76 backdrop-blur-xl rounded-3xl border border-white/80 dark:border-white/10 shadow-[0_24px_60px_rgba(32,40,58,0.12)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.5)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 my-auto">
          {/* LEFT COLUMN: TRANSLUCENT GLASS BRANDING */}
          <div className="lg:col-span-5 bg-[#E9EDF5]/60 dark:bg-[#1A2030]/65 p-7 lg:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/70 dark:border-white/10">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                {companySettings.logoUrl ? (
                  <img
                    src={companySettings.logoUrl}
                    alt={companySettings.companyName}
                    className="w-12 h-12 rounded-xl object-contain bg-[#FFFFFF] dark:bg-[#242C3E] p-1 shrink-0 border border-[#20283A]/10 dark:border-white/10"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#6575D8] to-[#55AFA5] flex items-center justify-center shrink-0 text-white shadow-[0_6px_16px_rgba(101,117,216,0.28)]">
                    <Sun className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <h1 className="text-base font-bold tracking-tight text-[#20283A] dark:text-[#F2F4FA] leading-tight truncate">
                    {companySettings.companyName}
                  </h1>
                  <p className="text-xs font-semibold text-[#6575D8] dark:text-[#929FFF]">
                    SolarFlow ERP &amp; CRM
                  </p>
                  <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] font-mono truncate">
                    GSTIN: {companySettings.gstNumber} · {companySettings.phone}
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <h2 className="text-2xl lg:text-3xl font-bold text-[#20283A] dark:text-[#F2F4FA] tracking-tight leading-tight">
                  Enterprise Solar{' '}
                  <span className="text-[#6575D8] dark:text-[#929FFF]">Operations</span>
                </h2>
                <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
                  Manage customer CRM, solar EPC projects, GST billing, procurement, inventory, and financial ledgers from one unified workspace.
                </p>
              </div>
            </div>

            {/* Feature Highlights */}
            <div className="my-7 space-y-2.5">
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/80 dark:bg-[#242C3E]/85 border border-white/80 dark:border-white/10">
                <div className="p-2 rounded-xl bg-[#E9EAFE] dark:bg-[#929FFF]/16 text-[#6575D8] dark:text-[#929FFF] shrink-0">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                    GST Billing &amp; Invoicing
                  </p>
                  <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                    Automated tax splits, advance tracking, and UPI QR codes
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/80 dark:bg-[#242C3E]/85 border border-white/80 dark:border-white/10">
                <div className="p-2 rounded-xl bg-[#E3F3F0] dark:bg-[#70C6B8]/16 text-[#278269] dark:text-[#70C6B8] shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                    Cloud Database Synchronization
                  </p>
                  <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                    Real-time persistent storage backed by Firebase Firestore
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/80 dark:bg-[#242C3E]/85 border border-white/80 dark:border-white/10">
                <div className="p-2 rounded-xl bg-[#FEF5E4] dark:bg-[#E8B054]/16 text-[#B67312] dark:text-[#E8B054] shrink-0">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                    End-to-End Solar Lifecycle
                  </p>
                  <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                    Quotations, installations, stock logs, and ledger accounting
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#20283A]/8 dark:border-white/10 flex items-center justify-between text-[11px] text-[#748096] dark:text-[#A2ABC0]">
              <span className="flex items-center gap-1.5 font-medium">
                <Award className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />
                <span>Enterprise Security</span>
              </span>
              <span className="font-mono text-[10px] text-[#278269] dark:text-[#70C6B8] font-semibold">
                Cloud Ready
              </span>
            </div>
          </div>

          {/* RIGHT COLUMN: SOLID READABLE AUTHENTICATION FORM */}
          <div className="lg:col-span-7 p-7 lg:p-11 flex flex-col justify-center bg-[#FFFFFF] dark:bg-[#242C3E]">
            <div className="max-w-md mx-auto w-full space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold text-[#20283A] dark:text-[#F2F4FA] tracking-tight">
                    {isSignUp ? 'Create Account' : 'Sign In'}
                  </h3>
                  <p className="text-xs text-[#748096] dark:text-[#A2ABC0] mt-0.5">
                    {isSignUp
                      ? 'Register your workspace credentials'
                      : 'Enter your credentials to access SolarFlow ERP'}
                  </p>
                </div>

                {/* Segmented Switch */}
                <div className="p-1 bg-[#F3F5F9] dark:bg-[#1A2030] border border-[#20283A]/8 dark:border-white/10 rounded-xl flex shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignUp(false);
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      !isSignUp
                        ? 'bg-[#FFFFFF] dark:bg-[#242C3E] text-[#6575D8] dark:text-[#929FFF] shadow-xs'
                        : 'text-[#748096] dark:text-[#A2ABC0] hover:text-[#20283A] dark:hover:text-[#F2F4FA]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignUp(true);
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      isSignUp
                        ? 'bg-[#FFFFFF] dark:bg-[#242C3E] text-[#6575D8] dark:text-[#929FFF] shadow-xs'
                        : 'text-[#748096] dark:text-[#A2ABC0] hover:text-[#20283A] dark:hover:text-[#F2F4FA]'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-[#FDECEE] dark:bg-[#F07882]/15 border border-[#D14D58]/25 text-[#C43E4A] dark:text-[#F07882] text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="font-medium leading-snug">{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3 rounded-xl bg-[#E3F3F0] dark:bg-[#70C6B8]/15 border border-[#55AFA5]/30 text-[#278269] dark:text-[#70C6B8] text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="font-medium leading-snug">{successMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {isSignUp && (
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#20283A] dark:text-[#F2F4FA]">
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#748096]" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rahul Sharma"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className={inputStyle}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#20283A] dark:text-[#F2F4FA]">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#748096]" />
                    <input
                      type="email"
                      required
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputStyle}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs font-medium text-[#20283A] dark:text-[#F2F4FA]">
                      Password
                    </label>
                    {!isSignUp && (
                      <button
                        type="button"
                        onClick={() => {
                          setResetEmail(email);
                          setResetStatus(null);
                          setForgotModalOpen(true);
                        }}
                        className="text-[11px] text-[#6575D8] dark:text-[#929FFF] hover:underline font-semibold cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#748096]" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${inputStyle} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#748096] hover:text-[#20283A] dark:hover:text-[#F2F4FA] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {isSignUp && (
                    <p className="text-[10px] text-[#748096] dark:text-[#A2ABC0]">
                      Minimum 6 characters required.
                    </p>
                  )}
                </div>

                {isSignUp && (
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#20283A] dark:text-[#F2F4FA]">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#748096]" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className={`${inputStyle} pr-10`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#748096] hover:text-[#20283A] dark:hover:text-[#F2F4FA] cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-3.5 h-3.5 rounded accent-[#6575D8] cursor-pointer"
                    />
                    <span className="text-xs text-[#748096] dark:text-[#A2ABC0] font-medium">
                      Remember Me
                    </span>
                  </label>
                  <span className="text-[10px] text-[#748096] dark:text-[#A2ABC0]">
                    {rememberMe ? 'Keeps session saved' : 'Session only'}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#6575D8] hover:bg-[#5262C4] dark:bg-[#929FFF] dark:hover:bg-[#AAB4FF] text-[#FFFFFF] dark:text-[#141824] font-semibold text-xs transition-all shadow-[0_6px_18px_rgba(101,117,216,0.28)] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Sun className="w-4 h-4 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <span>{isSignUp ? 'Create Account' : 'Sign In to Dashboard'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="relative my-3">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#20283A]/10 dark:border-white/10" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase">
                  <span className="bg-[#FFFFFF] dark:bg-[#242C3E] px-3 text-[#748096] dark:text-[#A2ABC0] font-semibold">
                    Or Continue With
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl bg-[#F3F5F9] dark:bg-[#1A2030] hover:bg-[#E9EAFE] dark:hover:bg-[#2D3750] text-[#20283A] dark:text-[#F2F4FA] font-semibold text-xs border border-[#20283A]/10 dark:border-white/10 transition-colors flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <button
                type="button"
                onClick={() => loginAsDemo('admin@solarix.com', 'Solar Admin (Demo)')}
                className="w-full py-2.5 px-4 rounded-xl bg-[#E9EAFE]/70 dark:bg-[#929FFF]/15 hover:bg-[#E9EAFE] dark:hover:bg-[#929FFF]/25 text-[#5262C4] dark:text-[#929FFF] font-semibold text-xs border border-[#6575D8]/20 dark:border-[#929FFF]/25 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Instant Demo Admin Access</span>
              </button>

              <div className="text-center pt-1">
                <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">
                  {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignUp(!isSignUp);
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                    className="text-[#6575D8] dark:text-[#929FFF] font-semibold hover:underline ml-1 cursor-pointer"
                  >
                    {isSignUp ? 'Sign In' : 'Sign Up'}
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FORGOT PASSWORD MODAL */}
        {forgotModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141824]/55 backdrop-blur-sm">
            <div className="w-full max-w-md bg-[#FFFFFF] dark:bg-[#242C3E] border border-white/80 dark:border-white/12 rounded-2xl shadow-2xl p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#20283A]/8 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-[#E9EAFE] dark:bg-[#929FFF]/16 text-[#6575D8] dark:text-[#929FFF]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-[#20283A] dark:text-[#F2F4FA]">
                    Reset Password
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  className="p-1.5 rounded-xl text-[#748096] hover:text-[#20283A] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-[#1A2030] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
                Enter the email address associated with your account to receive a password reset link.
              </p>

              {resetStatus && (
                <div
                  className={`p-3 rounded-xl text-xs border ${
                    resetStatus.type === 'success'
                      ? 'bg-[#E3F3F0] dark:bg-[#70C6B8]/15 text-[#278269] dark:text-[#70C6B8] border-[#55AFA5]/30'
                      : 'bg-[#FDECEE] dark:bg-[#F07882]/15 text-[#C43E4A] dark:text-[#F07882] border-[#D14D58]/30'
                  }`}
                >
                  {resetStatus.msg}
                </div>
              )}

              <form onSubmit={handleSendResetLink} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-[#20283A] dark:text-[#F2F4FA]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="name@company.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3F5F9] dark:bg-[#1A2030] border border-[#20283A]/10 dark:border-white/10 focus:border-[#6575D8] text-[#20283A] dark:text-[#F2F4FA] text-xs focus:outline-none"
                  />
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(false)}
                    className="flex-1 py-2 px-4 rounded-xl bg-[#FFFFFF] dark:bg-[#242C3E] text-[#20283A] dark:text-[#F2F4FA] font-medium text-xs border border-[#20283A]/10 dark:border-white/10 hover:bg-[#E9EDF5] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="flex-1 py-2 px-4 rounded-xl bg-[#6575D8] hover:bg-[#5262C4] dark:bg-[#929FFF] dark:hover:bg-[#AAB4FF] text-white dark:text-[#141824] font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {resetLoading ? (
                      <Sun className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Link</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
