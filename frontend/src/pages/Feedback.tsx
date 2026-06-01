import React, { useState } from 'react';
import { ArrowLeft, Send, ShieldCheck } from 'lucide-react';
import api from '../services/api';

interface FeedbackProps {
  onBackToLanding: () => void;
}

export const Feedback: React.FC<FeedbackProps> = ({ onBackToLanding }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('All fields are required');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/feedback', { name, email, message });
      setSuccess(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit feedback. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-4 md:p-8 grid-bg">
      <div className="w-full max-w-xl bg-surface border border-steel shadow-smoothLg rounded-3xl p-8 space-y-6">
        <div>
          <button
            onClick={onBackToLanding}
            className="inline-flex items-center space-x-1 text-xs text-muted hover:text-cobalt transition-colors font-mono uppercase"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </button>
        </div>

        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-extrabold uppercase text-cobalt tracking-tight">
            Submit Feedback
          </h1>
          <p className="text-xs font-mono text-slate-500 uppercase">
            Store feedback comments in our PostgreSQL database
          </p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-300 text-rose-600 px-4 py-3 rounded-xl text-xs font-mono">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-700 px-4 py-3 rounded-xl text-xs font-mono">
            Thank you! Your feedback has been stored successfully.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs text-slate-700">
          <div>
            <label className="block text-slate-500 uppercase tracking-wider mb-1 font-bold">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Name"
              className="w-full bg-canvas border border-steel p-3.5 outline-none focus:border-cobalt rounded-xl transition-all duration-300 placeholder-slate-400 text-slate-800"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-slate-500 uppercase tracking-wider mb-1 font-bold">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full bg-canvas border border-steel p-3.5 outline-none focus:border-cobalt rounded-xl transition-all duration-300 placeholder-slate-400 text-slate-800"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-slate-500 uppercase tracking-wider mb-1 font-bold">
              Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter feedback comments..."
              rows={4}
              className="w-full bg-canvas border border-steel p-3.5 outline-none focus:border-cobalt rounded-xl transition-all duration-300 placeholder-slate-400 text-slate-800 resize-none"
              disabled={isSubmitting}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-cobalt text-white py-3.5 hover:bg-opacity-90 disabled:opacity-50 shadow-smooth rounded-xl flex items-center justify-center space-x-2 transition-all font-bold uppercase tracking-wider hover:-translate-y-0.5 active:translate-y-0 border border-transparent cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{isSubmitting ? 'Submitting...' : 'Send Feedback'}</span>
          </button>
        </form>

        <div className="pt-4 border-t border-steel/20 flex items-center justify-center space-x-2 text-[10px] text-muted font-mono uppercase">
          <ShieldCheck className="h-4 w-4 text-emeraldSuccess shrink-0" />
          <span>Neon Database Write Endpoint Active</span>
        </div>
      </div>
    </div>
  );
};
