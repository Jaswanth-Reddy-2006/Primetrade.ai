import React, { useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  FileText,
  CheckSquare,
  Award,
  ListTodo,
  Mail,
  Key
} from 'lucide-react';

interface LandingProps {
  onLaunchConsole: () => void;
  onRegisterAccount: () => void;
  onFeedbackClick: () => void;
}

export const Landing: React.FC<LandingProps> = ({
  onLaunchConsole,
  onRegisterAccount,
  onFeedbackClick
}) => {
  // Toast status overlay for autofill operations
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Preset login credentials definitions - only USER vs ADMIN roles
  const credentials = [
    {
      role: 'ADMIN',
      email: 'admin@primetrade.ai',
      password: 'AdminPassword123!',
      scope: 'Full administrative access. Can view, create, update, or delete tasks across all users in the system.',
      badgeColor: 'text-rose-600 border-rose-200 bg-rose-50/50'
    },
    {
      role: 'USER',
      email: 'user@primetrade.ai',
      password: 'UserPassword123!',
      scope: 'Standard user access. Restricted to viewing and managing own tasks only.',
      badgeColor: 'text-indigo-600 border-indigo-200 bg-indigo-50/50'
    }
  ];

  // Trigger autofill operations
  const handleAutofill = (email: string, pass: string, roleName: string) => {
    localStorage.setItem('autofill_email', email);
    localStorage.setItem('autofill_password', pass);

    // Copy to clipboard
    navigator.clipboard.writeText(pass);

    // Show temporary overlay Toast
    setToastMessage(`Copied ${roleName} credentials! Opening login...`);
    setTimeout(() => {
      setToastMessage(null);
      onLaunchConsole();
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-canvas text-slate-800 selection:bg-cyanAccent selection:text-white grid-bg transition-colors duration-300">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-cobalt text-white border border-cyanAccent px-6 py-4 flex items-center space-x-3 shadow-smoothLg rounded-2xl transition-all animate-bounce">
          <span className="h-2 w-2 bg-emeraldSuccess rounded-full shrink-0"></span>
          <span className="font-mono text-xs font-bold uppercase tracking-wider">{toastMessage}</span>
        </div>
      )}

      {/* Navigation Header */}
      <nav className="border-b border-steel bg-surface h-20 sticky top-0 z-40 flex items-center justify-between px-6 md:px-12 transition-all duration-300">
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 bg-cobalt rounded-xl flex items-center justify-center text-sm font-mono font-bold tracking-tighter text-white">
            PT
          </div>
          <span className="font-mono text-xs tracking-wider uppercase font-bold text-cobalt">
            PRIMETRADE
          </span>
        </div>

        <div className="flex items-center space-x-3.5">
          <button
            onClick={onLaunchConsole}
            className="text-slate-800 hover:text-cobalt text-xs font-mono uppercase tracking-wider transition-colors py-2 px-3 hover:bg-lavenderBg rounded-xl font-bold cursor-pointer"
          >
            Login
          </button>
          
          <button
            onClick={onRegisterAccount}
            className="text-slate-800 hover:text-cobalt text-xs font-mono uppercase tracking-wider transition-colors py-2 px-3 hover:bg-lavenderBg rounded-xl font-bold cursor-pointer"
          >
            Register
          </button>

          <button
            onClick={onLaunchConsole}
            className="bg-cobalt text-white px-5 py-2 text-xs font-mono uppercase tracking-wider hover:bg-opacity-90 shadow-smooth rounded-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 border border-transparent cursor-pointer font-bold"
          >
            Start Console
          </button>
        </div>
      </nav>

      {/* Hero Banner Section */}
      <header className="pt-16 pb-20 px-6 md:px-12 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight uppercase text-cobalt leading-none transition-colors duration-300">
            Backend Developer <br />
            <span className="text-cyanAccent">Assessment Console</span>
          </h1>

          <p className="text-sm md:text-base text-slate-650 max-w-2xl leading-relaxed font-medium">
            A production-ready implementation of the Backend Developer Intern assignment. Featuring secure JWT user registration, role-based access gates (USER vs ADMIN), full task CRUD REST APIs, database schema validations, and a clean frontend UI.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={onLaunchConsole}
              className="bg-cobalt text-white px-6 py-4 text-xs font-mono uppercase tracking-wider hover:bg-opacity-90 shadow-smooth rounded-2xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 flex items-center space-x-2 border border-transparent cursor-pointer font-bold"
            >
              <span>Start Console</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={onRegisterAccount}
              className="bg-surface border border-slate-300 text-slate-800 px-6 py-4 text-xs font-mono uppercase tracking-wider hover:text-cobalt hover:border-cobalt hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 shadow-smooth rounded-2xl flex items-center font-bold cursor-pointer"
            >
              <span>Register Account</span>
            </button>
          </div>
        </div>

        {/* Hero Right: Simple Project Overview Summary Card */}
        <div className="lg:col-span-5 bg-lavenderBg/40 border border-steel p-8 rounded-3xl shadow-smooth relative overflow-hidden transition-all duration-300">
          <h3 className="text-lg font-bold text-cobalt uppercase mb-2">Assignment Overview</h3>
          <p className="text-xs text-slate-650 leading-relaxed mb-4 font-semibold">
            Build a Scalable REST API with Authentication &amp; Role-Based Access, and create a simple frontend UI for testing your APIs.
          </p>

          <ul className="space-y-2 font-mono text-[10px] text-slate-700 font-semibold">
            <li className="flex items-center space-x-2">
              <ShieldCheck className="h-4 w-4 text-emeraldSuccess shrink-0" />
              <span>User Registration &amp; Login APIs (JWT)</span>
            </li>
            <li className="flex items-center space-x-2">
              <ShieldCheck className="h-4 w-4 text-emeraldSuccess shrink-0" />
              <span>Role-Based Access (User vs Admin)</span>
            </li>
            <li className="flex items-center space-x-2">
              <ShieldCheck className="h-4 w-4 text-emeraldSuccess shrink-0" />
              <span>CRUD APIs for Secondary Entity (Tasks)</span>
            </li>
            <li className="flex items-center space-x-2">
              <ShieldCheck className="h-4 w-4 text-emeraldSuccess shrink-0" />
              <span>Input Sanitization &amp; Schema Validation</span>
            </li>
            <li className="flex items-center space-x-2">
              <ShieldCheck className="h-4 w-4 text-emeraldSuccess shrink-0" />
              <span>Swagger API Endpoint Documentation</span>
            </li>
          </ul>
        </div>
      </header>

      {/* Seeded Accounts / Quick Access */}
      <section className="bg-lavenderBg/10 border-y border-steel py-16 px-6 md:px-12 transition-colors duration-300">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-xl mx-auto">
            <h2 className="text-3xl font-extrabold uppercase text-cobalt transition-colors duration-300">
              Active Platform Credentials
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {credentials.map((cred, i) => (
              <div
                key={i}
                className="bg-surface border border-steel p-6 shadow-smooth hover:shadow-smoothLg hover:-translate-y-1 rounded-2xl flex flex-col justify-between glow-card transition-all duration-300"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-steel/20 pb-3">
                    <span className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-500">
                      ROLE_0{i + 1}
                    </span>
                    <span className={`px-2 py-0.5 border text-[9px] font-mono font-bold rounded-md ${cred.badgeColor}`}>
                      {cred.role}
                    </span>
                  </div>

                  <div className="space-y-2 font-mono text-xs text-slate-800">
                    <div>
                      <div className="text-[9px] text-slate-500 uppercase font-semibold">Email</div>
                      <div className="font-bold select-all text-slate-800 truncate mt-0.5">
                        {cred.email}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-500 uppercase font-semibold">Password</div>
                      <div className="font-bold select-all text-slate-800 mt-0.5">
                        {cred.password}
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed pt-2 font-semibold">
                    {cred.scope}
                  </p>
                </div>

                <div className="pt-6">
                  <button
                    onClick={() => handleAutofill(cred.email, cred.password, cred.role)}
                    className="w-full bg-canvas border border-steel text-cobalt hover:bg-cobalt hover:text-white py-2 text-[10px] font-mono uppercase font-bold tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center space-x-1.5 focus:outline-none cursor-pointer"
                  >
                    <Key className="h-3 w-3 text-cobalt hover:text-white transition-colors" />
                    <span>Autofill &amp; Login</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specifications Documentation Grid (No Tabs) */}
      <section className="py-20 px-6 md:px-12 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-3xl font-extrabold uppercase text-cobalt transition-colors duration-300">
            Platform Specifications
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
          <div className="bg-surface border border-steel p-6 space-y-3 rounded-2xl shadow-smooth">
            <div className="h-8 w-8 bg-cobalt/10 border border-cobalt flex items-center justify-center text-cobalt rounded-xl">
              <ListTodo className="h-4 w-4" />
            </div>
            <h4 className="font-bold text-sm font-mono uppercase tracking-wider text-cobalt">Backend (Primary Focus)</h4>
            <ul className="text-xs text-slate-600 space-y-2 list-disc pl-4 leading-relaxed font-semibold">
              <li>User registration &amp; login with password hashing and JWT authentication</li>
              <li>Role-based access (user vs admin)</li>
              <li>CRUD APIs for a secondary entity (Tasks)</li>
              <li>API versioning, error handling, validation</li>
              <li>API documentation via Swagger</li>
              <li>Database schema using PostgreSQL</li>
            </ul>
          </div>

          <div className="bg-surface border border-steel p-6 space-y-3 rounded-2xl shadow-smooth">
            <div className="h-8 w-8 bg-cobalt/10 border border-cobalt flex items-center justify-center text-cobalt rounded-xl">
              <CheckSquare className="h-4 w-4" />
            </div>
            <h4 className="font-bold text-sm font-mono uppercase tracking-wider text-cobalt">Basic Frontend (Supportive)</h4>
            <ul className="text-xs text-slate-600 space-y-2 list-disc pl-4 leading-relaxed font-semibold">
              <li>Built with React.js &amp; Tailwind CSS</li>
              <li>Register &amp; log in users</li>
              <li>Access protected dashboard (JWT required)</li>
              <li>Perform CRUD actions on the entity</li>
              <li>Show error/success messages from API responses</li>
            </ul>
          </div>

          <div className="bg-surface border border-steel p-6 space-y-3 rounded-2xl shadow-smooth">
            <div className="h-8 w-8 bg-cobalt/10 border border-cobalt flex items-center justify-center text-cobalt rounded-xl">
              <Award className="h-4 w-4" />
            </div>
            <h4 className="font-bold text-sm font-mono uppercase tracking-wider text-cobalt">Security &amp; Scalability</h4>
            <ul className="text-xs text-slate-600 space-y-2 list-disc pl-4 leading-relaxed font-semibold">
              <li>Secure JWT token handling</li>
              <li>Input sanitization &amp; validation check layers</li>
              <li>Scalable project structure for new modules</li>
              <li>Optional logging or Docker deployment</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Simple Working Footer */}
      <footer className="border-t border-steel bg-surface py-12 px-6 text-slate-800 transition-colors duration-300">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 font-mono text-xs">
          <div className="flex items-center space-x-2">
            <div className="h-6 w-6 bg-cobalt rounded-lg flex items-center justify-center text-xs font-mono font-bold text-white">
              PT
            </div>
            <span className="font-bold text-cobalt">PRIMETRADE</span>
          </div>

          <div className="flex items-center space-x-6">
            <a
              href="http://localhost:5000/api-docs"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-cyanAccent inline-flex items-center space-x-1.5 uppercase font-bold"
            >
              <FileText className="h-4 w-4" />
              <span>Swagger API Docs</span>
            </a>

            <button
              onClick={onFeedbackClick}
              className="hover:text-cyanAccent inline-flex items-center space-x-1.5 uppercase font-bold cursor-pointer bg-transparent border-none text-xs font-mono text-slate-800 outline-none"
            >
              <Mail className="h-4 w-4" />
              <span>Submit Feedback</span>
            </button>
          </div>

          <div className="text-slate-500 text-[10px] uppercase text-center md:text-right">
            <span>© 2026 PRIMETRADE.AI. ALL RIGHTS RESERVED.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
