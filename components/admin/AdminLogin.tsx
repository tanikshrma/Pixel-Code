'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import { BTN_PRIMARY, INPUT_CLASS, LABEL_CLASS } from './AdminPrimitives';

interface AdminLoginProps {
  onSuccess: (token: string, user: { email: string; name: string }) => void;
}

export default function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState('studio.pixelncode@gmail.com');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !pin.trim()) {
      setError('Enter both your email and access PIN.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), pin: pin.trim() }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setError(data.error || 'Incorrect email or access PIN.');
        return;
      }

      onSuccess(data.token, data.user);
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#0A0A0B] px-6 py-8">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link href="/" className="inline-flex">
          <BrandMark size="sm" />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[13px] text-[#8E8E93] transition-colors hover:text-[#EDEDEF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to site</span>
        </Link>
      </div>

      <div className="mx-auto w-full max-w-[360px] py-12">
        <h1 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#EDEDEF]">
          Sign in to studio
        </h1>
        <p className="mt-1.5 text-[14px] text-[#8E8E93]">
          Manage enquiries, services, budgets, and portfolio projects.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label htmlFor="admin-email" className={LABEL_CLASS}>
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              className={`${INPUT_CLASS} h-10`}
            />
          </div>

          <div>
            <label htmlFor="admin-pin" className={LABEL_CLASS}>
              Access PIN
            </label>
            <div className="relative">
              <input
                id="admin-pin"
                type={showPin ? 'text' : 'password'}
                autoComplete="current-password"
                autoFocus
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter studio PIN"
                className={`${INPUT_CLASS} h-10 pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer p-1 text-[#71717A] transition-colors hover:text-[#EDEDEF]"
              >
                {showPin ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error ? (
            <p role="alert" className="text-[13px] text-rose-400">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className={`${BTN_PRIMARY} h-10 w-full mt-2`}
          >
            {loading ? 'Signing in...' : 'Continue'}
          </button>
        </form>
      </div>

      <div className="mx-auto w-full max-w-5xl border-t border-white/[0.06] pt-5 flex items-center justify-between text-[12px] text-[#5E5E66]">
        <span>Pixel &amp; Code</span>
        <span>Private workspace</span>
      </div>
    </div>
  );
}
