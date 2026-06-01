import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, AlertTriangle, ArrowLeft, Eye, EyeOff } from 'lucide-react';

interface LoginProps {
  onSwitchToRegister: () => void;
  onBackToLanding: () => void;
}

export const Login: React.FC<LoginProps> = ({ onSwitchToRegister, onBackToLanding }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<{ email?: string; password?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check for auto-routing variables in localStorage from landing page
  useEffect(() => {
    const autofillEmail = localStorage.getItem('autofill_email');
    const autofillPassword = localStorage.getItem('autofill_password');
    if (autofillEmail && autofillPassword) {
      setEmail(autofillEmail);
      setPassword(autofillPassword);
      localStorage.removeItem('autofill_email');
      localStorage.removeItem('autofill_password');
    }
  }, []);

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    if (!email) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Invalid email format';
    }
    if (!password) {
      errors.password = 'Password is required';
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
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4 md:p-8 grid-bg">
      <div className="w-full max-w-4xl bg-surface border border-steel shadow-smoothLg rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Side: Form Panel */}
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
                Sign In
              </h1>
              <p className="text-xs font-mono text-slate-500 uppercase">
                Access your dashboard console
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
                {validationErrors.password && (
                  <p className="text-[10px] text-crimsonError font-mono mt-1">{validationErrors.password}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-cobalt text-white py-3.5 text-xs font-mono uppercase tracking-wider hover:bg-opacity-90 disabled:opacity-50 shadow-smooth hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 rounded-xl border border-transparent font-bold cursor-pointer"
              >
                {isSubmitting ? 'AUTHORIZING...' : 'Login Session'}
              </button>
            </form>
          </div>

          <div className="mt-8 pt-6 border-t border-steel text-center text-xs">
            <p className="text-slate-600">
              Need a new account?{' '}
              <button
                onClick={onSwitchToRegister}
                className="text-cyanAccent font-mono uppercase font-bold hover:underline cursor-pointer"
              >
                Register Record
              </button>
            </p>
          </div>
        </div>

        {/* Right Side: Informational Platform Mission card */}
        <div className="bg-gradient-to-br from-lavenderBg/20 to-lavenderBg/50 border-t md:border-t-0 md:border-l border-steel/70 p-8 md:p-12 md:col-span-5 flex flex-col justify-center space-y-6">
          <div className="space-y-4">
            <h3 className="text-2xl font-extrabold text-cobalt uppercase leading-tight tracking-tight">
              Secure Task Delegation &amp; Audit Control
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed font-semibold">
              Primetrade exists to establish isolated operation bounds for enterprise workloads. By matching secure password checks with backend JWT authorizations, users gain maximum privacy.
            </p>
            <p className="text-xs text-slate-700 leading-relaxed font-semibold">
              Our platform enforces strict role separation. Standard users manage their assigned task queues, while administrators audit operations globally without system bloat.
            </p>
          </div>

          <div className="p-5 bg-surface/85 backdrop-blur-sm border border-steel/50 rounded-2xl shadow-smooth space-y-3">
            <span className="text-[10px] font-bold text-cobalt font-mono uppercase tracking-wider block">
              Key Security Pillars
            </span>
            <ul className="space-y-2 font-mono text-[9px] text-slate-600 font-semibold">
              <li className="flex items-center space-x-2">
                <span className="h-1.5 w-1.5 bg-cyanAccent rounded-full shrink-0"></span>
                <span>Input Sanitization &amp; HTML XSS Escaping</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="h-1.5 w-1.5 bg-cyanAccent rounded-full shrink-0"></span>
                <span>Relational Database Normalization</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="h-1.5 w-1.5 bg-cyanAccent rounded-full shrink-0"></span>
                <span>Real-Time Winston Error Logs Audit</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
