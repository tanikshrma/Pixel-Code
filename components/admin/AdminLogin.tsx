'use client';

import { useState, type FormEvent } from 'react';
import { Lock, Mail, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import BrandMark from '@/components/BrandMark';

interface AdminLoginProps {
  onSuccess: (token: string, user: { email: string; name: string }) => void;
}

export default function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState('taniksharma2000@gmail.com');
  const [pin, setPin] = useState('pixelcode2026');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, pin }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setError(data.error || 'Authentication failed. Please verify credentials.');
        return;
      }

      onSuccess(data.token, data.user);
    } catch {
      setError('Network connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0B0B] px-4 py-12">
      <div className="w-full max-w-md border border-white/12 bg-[#111111] p-8 sm:p-10 shadow-2xl">
        <div className="flex justify-center mb-6">
          <BrandMark showTagline />
        </div>

        <div className="text-center mb-8 border-b border-white/10 pb-6">
          <div className="inline-flex items-center gap-2 border border-[#F5B942]/30 bg-[#0B0B0B] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5B942]">
            <ShieldCheck className="h-3 w-3" />
            <span>Admin CMS Access</span>
          </div>
          <h1 className="mt-3 font-display text-[22px] font-semibold text-[#F5F5F5]">
            Studio Management
          </h1>
          <p className="mt-1 text-[13px] text-[#A1A1A1]">
            Manage inquiries, services, dynamic budgets, and portfolio content.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 border border-[#F5B942]/40 bg-[#0B0B0B] p-3.5 text-[13px] text-[#E5E5E5]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B942]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[12.5px] font-medium text-[#E5E5E5]">
              Admin Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#7A7A7A]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="taniksharma2000@gmail.com"
                className="w-full border border-white/15 bg-[#0B0B0B] pl-10 pr-4 py-2.5 text-[14px] text-[#F5F5F5] placeholder:text-[#666666] focus:border-[#F5B942] focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[#E5E5E5]">
              Master Access PIN
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#7A7A7A]" />
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-white/15 bg-[#0B0B0B] pl-10 pr-4 py-2.5 text-[14px] text-[#F5F5F5] placeholder:text-[#666666] focus:border-[#F5B942] focus:outline-none transition-colors"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-[#7A7A7A]">
              Pre-filled with studio owner credentials for fast access.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 bg-[#F5B942] py-3 text-[14px] font-semibold text-[#0B0B0B] transition-colors hover:bg-[#F7C966] disabled:opacity-60"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-8 border-t border-white/10 pt-4 text-center">
          <p className="text-[12px] text-[#7A7A7A]">
            Pixel &amp; Code Studio CMS &bull; {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}
