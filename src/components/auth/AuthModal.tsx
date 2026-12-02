import React, { useState } from 'react';
import {
  X,
  Mail,
  Lock,
  User as UserIcon,
  LogIn,
  UserPlus,
  LogOut,
  CheckCircle2,
  AlertCircle,
  CloudCheck,
  Sun
} from 'lucide-react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile
} from '../../lib/firebase';
import { useApp } from '../../context/AppContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { user, isCloudSynced, loginAsDemo, companySettings } = useApp();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (isSignUp) {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        if (displayName && res.user) {
          await updateProfile(res.user, { displayName });
        }
        setSuccessMsg('Account created successfully! Online Cloud Sync Activated.');
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        setSuccessMsg('Logged in successfully! Cloud data synced.');
      }
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed' || err.message?.includes('operation-not-allowed')) {
        setErrorMsg('Firebase Auth provider is disabled in Firebase Console. Switching to Demo Admin mode...');
        setSuccessMsg('Entering Demo Admin Session...');
        setTimeout(() => {
          loginAsDemo(email || 'admin@solarix.com', displayName || 'Solar Admin');
          onClose();
        }, 1000);
      } else if (err.code === 'auth/email-already-in-use') {
        setErrorMsg('This email address is already registered. Please login.');
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setErrorMsg('Invalid email or password. Please try again.');
      } else if (err.code === 'auth/weak-password') {
        setErrorMsg('Password should be at least 6 characters long.');
      } else {
        setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      await signInWithPopup(auth, googleProvider);
      setSuccessMsg('Signed in with Google! Online Cloud Sync Activated.');
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed' || err.message?.includes('operation-not-allowed')) {
        setErrorMsg('Google Sign-In is disabled in Firebase Console. Switching to Demo Admin mode...');
        setSuccessMsg('Entering Demo Admin Session...');
        setTimeout(() => {
          loginAsDemo('google.user@solarix.com', 'Google Admin (Demo)');
          onClose();
        }, 1000);
      } else if (err.code === 'auth/unauthorized-domain' || err.message?.includes('unauthorized-domain')) {
        setErrorMsg('Domain not authorized in Firebase. Please add your Netlify domain in Firebase Console under Authentication > Settings > Authorized Domains.');
      } else {
        setErrorMsg(err.message || 'Google Sign-In failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setSuccessMsg('Signed out successfully.');
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to sign out');
    }
  };

  const fieldClass =
    'w-full pl-9 pr-3 py-2 rounded-xl bg-[#F3F5F9] dark:bg-[#1A2030] border border-[#20283A]/10 dark:border-white/10 focus:border-[#6575D8] dark:focus:border-[#929FFF] text-[#20283A] dark:text-[#F2F4FA] focus:outline-none text-xs';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141824]/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FFFFFF] dark:bg-[#242C3E] rounded-2xl shadow-2xl border border-white/80 dark:border-white/12 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#20283A]/8 dark:border-white/10 bg-[#F3F5F9] dark:bg-[#1A2030]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-[#6575D8] to-[#55AFA5] text-white">
              <Sun className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#20283A] dark:text-[#F2F4FA]">
                {user
                  ? 'Account & Cloud Sync'
                  : isSignUp
                  ? `Create Account - ${companySettings.companyName}`
                  : `Sign In - ${companySettings.companyName}`}
              </h3>
              <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                {user
                  ? isCloudSynced
                    ? 'Connected to Firebase Cloud DB'
                    : 'Local / Demo Session Active'
                  : 'Access your ERP & CRM from anywhere'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#748096] hover:text-[#20283A] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-[#242C3E] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          {user ? (
            <div className="space-y-5 text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#6575D8] to-[#55AFA5] flex items-center justify-center overflow-hidden border-2 border-white dark:border-white/15 shadow-md">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl font-bold text-white">
                    {(user.displayName || user.email || 'S')[0].toUpperCase()}
                  </span>
                )}
              </div>

              <div>
                <h4 className="text-base font-bold text-[#20283A] dark:text-[#F2F4FA]">
                  {user.displayName || 'Solar Business Administrator'}
                </h4>
                <p className="text-xs text-[#748096] dark:text-[#A2ABC0]">{user.email}</p>
                <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#E3F3F0] dark:bg-[#70C6B8]/15 text-[#278269] dark:text-[#70C6B8] text-xs font-semibold border border-[#55AFA5]/30">
                  <CloudCheck className="w-4 h-4" />
                  <span>
                    {isCloudSynced ? 'Real-time Firebase Cloud Active' : 'Session Active'}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#20283A]/8 dark:border-white/10 flex justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-[#F3F5F9] dark:bg-[#1A2030] text-[#20283A] dark:text-[#F2F4FA] font-medium text-xs border border-[#20283A]/10 dark:border-white/10 hover:bg-[#E9EAFE] transition-colors cursor-pointer"
                >
                  Continue to ERP
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-4 py-2 rounded-xl bg-[#FDECEE] hover:bg-[#D14D58]/20 text-[#C43E4A] dark:text-[#F07882] font-semibold text-xs flex items-center gap-1.5 transition-colors border border-[#D14D58]/25 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F3F5F9] dark:bg-[#1A2030] border border-[#20283A]/8 dark:border-white/10 text-[#748096] font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(false);
                    setErrorMsg('');
                  }}
                  className={`py-1.5 rounded-lg text-center transition-colors cursor-pointer ${
                    !isSignUp
                      ? 'bg-[#FFFFFF] dark:bg-[#242C3E] text-[#6575D8] dark:text-[#929FFF] shadow-xs'
                      : 'hover:text-[#20283A] dark:hover:text-[#F2F4FA]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(true);
                    setErrorMsg('');
                  }}
                  className={`py-1.5 rounded-lg text-center transition-colors cursor-pointer ${
                    isSignUp
                      ? 'bg-[#FFFFFF] dark:bg-[#242C3E] text-[#6575D8] dark:text-[#929FFF] shadow-xs'
                      : 'hover:text-[#20283A] dark:hover:text-[#F2F4FA]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-[#FDECEE] dark:bg-[#F07882]/15 border border-[#D14D58]/25 text-[#C43E4A] dark:text-[#F07882] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="font-medium">{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3 rounded-xl bg-[#E3F3F0] dark:bg-[#70C6B8]/15 border border-[#55AFA5]/30 text-[#278269] dark:text-[#70C6B8] flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl bg-[#F3F5F9] dark:bg-[#1A2030] hover:bg-[#E9EAFE] dark:hover:bg-[#2D3750] text-[#20283A] dark:text-[#F2F4FA] font-semibold text-xs border border-[#20283A]/10 dark:border-white/10 flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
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

              <div className="relative flex items-center justify-center my-2">
                <div className="border-t border-[#20283A]/10 dark:border-white/10 w-full" />
                <span className="bg-[#FFFFFF] dark:bg-[#242C3E] px-3 text-[10px] font-semibold text-[#748096] uppercase tracking-wider absolute">
                  or email login
                </span>
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-3">
                {isSignUp && (
                  <div>
                    <label className="block font-medium mb-1 text-[#20283A] dark:text-[#F2F4FA]">
                      Full Name / Business Name
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-[#748096] absolute left-3 top-2.5" />
                      <input
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g. Solar Pro Solutions"
                        className={fieldClass}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block font-medium mb-1 text-[#20283A] dark:text-[#F2F4FA]">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#748096] absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@solarix.com"
                      className={fieldClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-medium mb-1 text-[#20283A] dark:text-[#F2F4FA]">
                    Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#748096] absolute left-3 top-2.5" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={fieldClass}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-[#6575D8] hover:bg-[#5262C4] dark:bg-[#929FFF] dark:hover:bg-[#AAB4FF] text-white dark:text-[#141824] font-semibold text-xs flex items-center justify-center gap-2 transition-colors mt-2 cursor-pointer"
                >
                  {loading ? (
                    <span className="animate-pulse">Authenticating...</span>
                  ) : isSignUp ? (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Create Account</span>
                    </>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span>Sign In to Cloud ERP</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
