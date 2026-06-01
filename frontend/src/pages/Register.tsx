import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertTriangle, ArrowLeft, Shield, Eye, EyeOff } from 'lucide-react';

interface RegisterProps {
  onSwitchToLogin: () => void;
  onBackToLanding: () => void;
}

export const Register: React.FC<RegisterProps> = ({ onSwitchToLogin, onBackToLanding }) => {
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [role, setRole] = useState<'USER' | 'ADMIN'>('USER');
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errors: { email?: string; password?: string; confirmPassword?: string } = {};

    if (!email) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Invalid email format';
    }

    if (!password) {
      errors.password = 'Password is required';
    } else {
      const checks = {
        length: password.length >= 8,
        hasUpper: /[A-Z]/.test(password),
        hasLower: /[a-z]/.test(password),
        hasNumber: /[0-9]/.test(password),
        hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
      };

      if (!checks.length || !checks.hasUpper || !checks.hasLower || !checks.hasNumber || !checks.hasSpecial) {
        errors.password = 'Password fails standard validation policies';
      }
    }

    if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setError(null);
    try {
      await register(email, password, role);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4 md:p-8 grid-bg">
      <div className="w-full max-w-4xl bg-surface border border-steel shadow-smoothLg rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Column: Roles Features Info Panel */}
        <div className="bg-gradient-to-br from-lavenderBg/20 to-lavenderBg/50 border-b md:border-b-0 md:border-r border-steel/70 p-8 md:p-12 md:col-span-5 flex flex-col justify-center space-y-6">
          <div className="space-y-4">
            <h3 className="text-2xl font-extrabold text-cobalt uppercase leading-tight tracking-tight">
              Access Privilege Scopes
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed font-semibold">
              Our database partitions permissions cleanly between standard operators and administrators.
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-5 bg-surface/85 backdrop-blur-sm border border-steel/50 rounded-2xl shadow-smooth space-y-2">
              <span className="text-[10px] font-bold text-indigo-600 font-mono uppercase tracking-wider block">
                USER (Standard Operator)
              </span>
              <p className="text-[10px] text-slate-600 leading-relaxed font-semibold">
                Restricted scoped access. Normal operators can perform full CRUD lifecycle operations exclusively on tasks they register/own. No visibility into other queues.
              </p>
            </div>

            <div className="p-5 bg-surface/85 backdrop-blur-sm border border-steel/50 rounded-2xl shadow-smooth space-y-2">
              <span className="text-[10px] font-bold text-rose-600 font-mono uppercase tracking-wider block">
                ADMIN (System Administrator)
              </span>
              <p className="text-[10px] text-slate-600 leading-relaxed font-semibold">
                System-wide supervision override. Admins can view, edit, re-prioritize, or clear task records globally across all users for audits.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Sign Up Registration Form Panel */}
        <div className="p-8 md:p-12 md:col-span-7 flex flex-col justify-between">
          <div className="space-y-6">
            {/* Back to Home button */}
            <div>
              <button
                onClick={onBackToLanding}
                className="inline-flex items-center space-x-1 text-xs text-muted hover:text-cobalt transition-colors font-mono uppercase cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Home</span>
              </button>
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-cobalt uppercase">
                Sign Up
              </h1>
              <p className="text-xs font-mono text-slate-500 uppercase">
                Create new account profile
              </p>
            </div>

            {error && (
              <div className="bg-crimsonError/10 border border-crimsonError text-crimsonError p-3.5 text-xs font-mono flex items-start space-x-2 rounded-xl">
                <AlertTriangle className="h-4 w-4 shrink-0 text-crimsonError" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-500 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Mail className="h-4 w-4" />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@primetrade.ai"
                    className={`w-full bg-canvas border ${
                      validationErrors.email ? 'border-crimsonError' : 'border-steel'
                    } text-slate-800 font-semibold pl-10 pr-3 py-3 text-sm outline-none focus:border-cobalt placeholder-slate-400 rounded-xl transition-all duration-300`}
                  />
                </div>
                {validationErrors.email && (
                  <p className="text-[10px] text-crimsonError font-mono mt-1">{validationErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-500 uppercase tracking-wider mb-1">
                  Role Scope (Select Target Access)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <Shield className="h-4 w-4" />
                  </span>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'USER' | 'ADMIN')}
                    className="w-full bg-canvas border border-steel text-slate-800 font-semibold pl-10 pr-3 py-3 text-sm outline-none focus:border-cobalt font-mono uppercase rounded-xl transition-all duration-300 cursor-pointer"
                  >
                    <option value="USER">USER (Standard Operator)</option>
                    <option value="ADMIN">ADMIN (System Administrator)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-500 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full bg-canvas border ${
                      validationErrors.password ? 'border-crimsonError' : 'border-steel'
                    } text-slate-800 font-semibold pl-10 pr-10 py-3 text-sm outline-none focus:border-cobalt placeholder-slate-400 rounded-xl transition-all duration-300`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-cobalt transition-colors focus:outline-none cursor-pointer"
                    aria-label="Toggle Password Visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {/* Password strength checklist directly below password input */}
                {password.length > 0 && (
                  <div className="mt-2 space-y-1 bg-lavenderBg/30 border border-steel/60 p-3 rounded-xl font-mono text-[9px] text-slate-700">
                    <div className="font-bold text-cobalt mb-1">PASSWORD REQUIREMENTS:</div>
                    <div className="flex items-center space-x-1.5">
                      <span className={password.length >= 8 ? "text-emeraldSuccess font-bold" : "text-muted"}>
                        {password.length >= 8 ? "✓" : "○"} At least 8 characters
                      </span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className={/[A-Z]/.test(password) ? "text-emeraldSuccess font-bold" : "text-muted"}>
                        {/[A-Z]/.test(password) ? "✓" : "○"} One uppercase letter (A-Z)
                      </span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className={/[a-z]/.test(password) ? "text-emeraldSuccess font-bold" : "text-muted"}>
                        {/[a-z]/.test(password) ? "✓" : "○"} One lowercase letter (a-z)
                      </span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className={/[0-9]/.test(password) ? "text-emeraldSuccess font-bold" : "text-muted"}>
                        {/[0-9]/.test(password) ? "✓" : "○"} One numeric digit (0-9)
                      </span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className={/[!@#$%^&*(),.?":{}|<>]/.test(password) ? "text-emeraldSuccess font-bold" : "text-muted"}>
                        {/[!@#$%^&*(),.?":{}|<>]/.test(password) ? "✓" : "○"} One special character
                      </span>
                    </div>
                  </div>
                )}
                {validationErrors.password && (
                  <p className="text-[10px] text-crimsonError font-mono mt-1 leading-normal">{validationErrors.password}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-500 uppercase tracking-wider mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full bg-canvas border ${
                      validationErrors.confirmPassword ? 'border-crimsonError' : 'border-steel'
                    } text-slate-800 font-semibold pl-10 pr-10 py-3 text-sm outline-none focus:border-cobalt placeholder-slate-400 rounded-xl transition-all duration-300`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-cobalt transition-colors focus:outline-none cursor-pointer"
                    aria-label="Toggle Password Visibility"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {validationErrors.confirmPassword && (
                  <p className="text-[10px] text-crimsonError font-mono mt-1">{validationErrors.confirmPassword}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-cobalt text-white py-3.5 text-xs font-mono uppercase tracking-wider hover:bg-opacity-90 disabled:opacity-50 shadow-smooth hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 rounded-xl border border-transparent font-bold cursor-pointer"
              >
                {isSubmitting ? 'CREATING RECORD...' : 'Register Operator'}
              </button>
            </form>
          </div>

          <div className="mt-8 pt-6 border-t border-steel text-center text-xs">
            <p className="text-slate-600">
              Already registered?{' '}
              <button
                onClick={onSwitchToLogin}
                className="text-cyanAccent font-mono uppercase font-bold hover:underline cursor-pointer"
              >
                Login Session
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
