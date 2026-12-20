'use client';

import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Facebook,
  Instagram,
  MessageCircle,
  Radio,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatEnquiryBrief,
  STUDIO_CONFIG,
  type EnquiryPayload,
} from '@/lib/studio-config';
import Reveal from '@/components/Reveal';
import ThemedSelect from '@/components/ThemedSelect';

const PROJECT_TYPES = [
  'Website Design',
  'Website Development',
  'WordPress Development',
  'E-commerce Solutions',
  'Landing Page Design',
  'Responsive Website Design',
  'Website Redesign',
];

const BUDGET_RANGES = [
  'Under $1,000',
  '$1,000 – $2,500',
  '$2,500 – $5,000',
  '$5,000+',
  'Not sure yet',
];

type SubmitResult =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | {
      kind: 'sent';
      message: string;
      clientEmail: string;
      whatsappUrl: string;
    }
  | {
      kind: 'whatsapp_ready';
      message: string;
      brief: string;
      whatsappUrl: string;
    }
  | { kind: 'error'; message: string };

const INITIAL_FORM: EnquiryPayload = {
  name: '',
  email: '',
  phone: '',
  businessName: '',
  projectType: 'Website Design',
  budgetRange: 'Not sure yet',
  projectDetails: '',
};

interface ContactSectionProps {
  initialService?: string;
}

export default function ContactSection({
  initialService,
}: ContactSectionProps = {}) {
  const validInitialService =
    initialService && PROJECT_TYPES.includes(initialService)
      ? initialService
      : INITIAL_FORM.projectType;

  const [form, setForm] = useState<EnquiryPayload>({
    ...INITIAL_FORM,
    projectType: validInitialService,
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<SubmitResult>({ kind: 'idle' });
  const [copied, setCopied] = useState(false);

  const directWhatsAppUrl = buildWhatsAppUrl();

  const validateClient = (data: EnquiryPayload): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (data.name.trim().length < 2) {
      errors.name = 'Please enter your name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    const digits = data.phone.replace(/\D/g, '');
    if (
      !/^[+\d\s()-]{8,20}$/.test(data.phone.trim()) ||
      digits.length < 8 ||
      digits.length > 15
    ) {
      errors.phone = 'Please enter a valid phone or WhatsApp number.';
    }
    if (!PROJECT_TYPES.includes(data.projectType)) {
      errors.projectType = 'Please choose a project type.';
    }
    if (!BUDGET_RANGES.includes(data.budgetRange)) {
      errors.budgetRange = 'Please choose a budget range.';
    }
    if (data.projectDetails.trim().length < 15) {
      errors.projectDetails =
        'Tell us a little more about your project (at least 15 characters).';
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const clientErrors = validateClient(form);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setResult({
        kind: 'error',
        message: 'Please review the highlighted fields before continuing.',
      });
      return;
    }

    setFieldErrors({});
    setResult({ kind: 'submitting' });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setResult({
          kind: 'error',
          message:
            data.error ||
            'Could not process your enquiry right now. Please chat with us directly on WhatsApp.',
        });
        return;
      }

      if (data.delivery === 'sent') {
        setResult({
          kind: 'sent',
          message: data.message,
          clientEmail: data.clientEmail || form.email,
          whatsappUrl: data.whatsappUrl || buildWhatsAppUrl(form),
        });
        setForm(INITIAL_FORM);
      } else {
        setResult({
          kind: 'whatsapp_ready',
          message: data.message,
          brief: data.brief || formatEnquiryBrief(form),
          whatsappUrl: data.whatsappUrl || buildWhatsAppUrl(form),
        });
      }
    } catch {
      setResult({
        kind: 'error',
        message:
          'Network error while preparing your brief. You can still message us directly on WhatsApp.',
      });
    }
  };

  const handleCopyBrief = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const updateField = <K extends keyof EnquiryPayload>(
    key: K,
    value: EnquiryPayload[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const inputBase =
    'mt-2 w-full border border-white/15 bg-[#0B0B0B] px-4 py-3 text-[14.5px] text-[#F5F5F5] placeholder:text-[#666666] transition-colors hover:border-white/30 focus:border-[#F5B942] focus:outline-none focus-visible:outline-none';

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-white/10 bg-[#0B0B0B] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left CTA & Direct WhatsApp Contact */}
          <Reveal className="lg:col-span-5">
            <div className="mb-4 flex items-center gap-3 text-[12px] font-medium tracking-[0.12em] text-[#A1A1A1] uppercase">
              <span className="h-px w-6 bg-[#F5B942]" aria-hidden="true" />
              <span>Contact</span>
            </div>

            <h2
              id="contact-heading"
              className="font-display text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-[#F5F5F5]"
            >
              Have a Project in Mind?
            </h2>

            <p className="mt-5 max-w-md text-[15.5px] leading-[1.7] text-[#A1A1A1]">
              Let&apos;s turn your idea into something meaningful. Share your
              project brief below or message us directly on WhatsApp for a fast
              response.
            </p>

            {/* Primary WhatsApp CTA */}
            <div className="mt-8">
              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 bg-[#25D366] px-6 py-3.5 text-[14px] font-semibold text-white whitespace-nowrap transition-colors duration-200 hover:bg-[#20BD5A] sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            {/* Direct Contact Details */}
            <div className="mt-8 divide-y divide-white/10 border-t border-b border-white/10">
              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 py-4 text-[14.5px] text-[#E5E5E5] transition-colors hover:text-[#F5B942]"
              >
                <span className="inline-flex min-w-0 items-center gap-3">
                  <MessageCircle
                    className="h-4 w-4 shrink-0 text-[#25D366]"
                    aria-hidden="true"
                  />
                  <span className="truncate font-mono tabular-nums">
                    {STUDIO_CONFIG.whatsappDisplay}
                  </span>
                </span>
                <span className="shrink-0 text-[12px] text-[#A1A1A1]">
                  WhatsApp
                </span>
              </a>

              <a
                href={STUDIO_CONFIG.whatsappChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[52px] items-center justify-between gap-4 py-4 text-[14.5px] text-[#E5E5E5] transition-colors hover:text-[#25D366]"
              >
                <span className="inline-flex min-w-0 items-center gap-3">
                  <Radio
                    className="h-4 w-4 shrink-0 text-[#25D366]"
                    aria-hidden="true"
                  />
                  <span className="truncate">WhatsApp Channel</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[12px] text-[#A1A1A1]">
                  <span>Follow</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>

              <a
                href={STUDIO_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[52px] items-center justify-between gap-4 py-4 text-[14.5px] text-[#E5E5E5] transition-colors hover:text-[#F5B942]"
              >
                <span className="inline-flex min-w-0 items-center gap-3">
                  <Instagram
                    className="h-4 w-4 shrink-0 text-[#F5B942]"
                    aria-hidden="true"
                  />
                  <span className="truncate">@pixelcode.me</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[12px] text-[#A1A1A1]">
                  <span>Instagram</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>

              <a
                href={STUDIO_CONFIG.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[52px] items-center justify-between gap-4 py-4 text-[14.5px] text-[#E5E5E5] transition-colors hover:text-[#F5B942]"
              >
                <span className="inline-flex min-w-0 items-center gap-3">
                  <Facebook
                    className="h-4 w-4 shrink-0 text-[#F5B942]"
                    aria-hidden="true"
                  />
                  <span className="truncate">Pixel &amp; Code</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[12px] text-[#A1A1A1]">
                  <span>Facebook</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            </div>
          </Reveal>

          {/* Right Enquiry Form */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="border border-white/10 bg-[#111111] p-5 sm:p-8 lg:p-10"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="enquiry-name"
                    className="block text-[13px] font-medium text-[#E5E5E5]"
                  >
                    Name <span className="text-[#F5B942]">*</span>
                  </label>
                  <input
                    id="enquiry-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="Your full name"
                    className={inputBase}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'enquiry-name-error' : undefined}
                  />
                  {fieldErrors.name ? (
                    <p
                      id="enquiry-name-error"
                      className="mt-1.5 text-[12px] text-[#F5B942]"
                    >
                      {fieldErrors.name}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="enquiry-email"
                    className="block text-[13px] font-medium text-[#E5E5E5]"
                  >
                    Email Address <span className="text-[#F5B942]">*</span>
                  </label>
                  <input
                    id="enquiry-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="you@example.com"
                    className={inputBase}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={
                      fieldErrors.email ? 'enquiry-email-error' : undefined
                    }
                  />
                  {fieldErrors.email ? (
                    <p
                      id="enquiry-email-error"
                      className="mt-1.5 text-[12px] text-[#F5B942]"
                    >
                      {fieldErrors.email}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="enquiry-phone"
                    className="block text-[13px] font-medium text-[#E5E5E5]"
                  >
                    Phone / WhatsApp <span className="text-[#F5B942]">*</span>
                  </label>
                  <input
                    id="enquiry-phone"
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className={inputBase}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={
                      fieldErrors.phone ? 'enquiry-phone-error' : undefined
                    }
                  />
                  {fieldErrors.phone ? (
                    <p
                      id="enquiry-phone-error"
                      className="mt-1.5 text-[12px] text-[#F5B942]"
                    >
                      {fieldErrors.phone}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="enquiry-business"
                    className="block text-[13px] font-medium text-[#E5E5E5]"
                  >
                    Business Name
                  </label>
                  <input
                    id="enquiry-business"
                    name="businessName"
                    type="text"
                    autoComplete="organization"
                    value={form.businessName}
                    onChange={(e) =>
                      updateField('businessName', e.target.value)
                    }
                    placeholder="Your brand or company"
                    className={inputBase}
                  />
                </div>

                <div>
                  <ThemedSelect
                    id="enquiry-type"
                    name="projectType"
                    label="Project Type"
                    required
                    value={form.projectType}
                    options={PROJECT_TYPES}
                    onChange={(val) => updateField('projectType', val)}
                    error={fieldErrors.projectType}
                  />
                </div>

                <div>
                  <ThemedSelect
                    id="enquiry-budget"
                    name="budgetRange"
                    label="Budget Range"
                    required
                    value={form.budgetRange}
                    options={BUDGET_RANGES}
                    onChange={(val) => updateField('budgetRange', val)}
                    error={fieldErrors.budgetRange}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="enquiry-details"
                    className="block text-[13px] font-medium text-[#E5E5E5]"
                  >
                    Project Details <span className="text-[#F5B942]">*</span>
                  </label>
                  <textarea
                    id="enquiry-details"
                    name="projectDetails"
                    rows={5}
                    required
                    value={form.projectDetails}
                    onChange={(e) =>
                      updateField('projectDetails', e.target.value)
                    }
                    placeholder="Share what you are building, your goals, timeline, and any reference websites you admire..."
                    className={`${inputBase} resize-y`}
                    aria-invalid={Boolean(fieldErrors.projectDetails)}
                    aria-describedby={
                      fieldErrors.projectDetails
                        ? 'enquiry-details-error'
                        : undefined
                    }
                  />
                  {fieldErrors.projectDetails ? (
                    <p
                      id="enquiry-details-error"
                      className="mt-1.5 text-[12px] text-[#F5B942]"
                    >
                      {fieldErrors.projectDetails}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="mt-7 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  disabled={result.kind === 'submitting'}
                  className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 bg-[#F5B942] px-7 py-3.5 text-[14px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors hover:bg-[#F7C966] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  <span>
                    {result.kind === 'submitting'
                      ? 'Preparing Brief...'
                      : "Let's Build Together"}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <p className="text-[12px] text-[#7A7A7A]">
                  Required fields are marked with{' '}
                  <span className="text-[#F5B942]">*</span>
                </p>
              </div>

              {/* Validation Error Notice */}
              {result.kind === 'error' ? (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-3 border border-[#F5B942]/40 bg-[#0B0B0B] p-4 text-[13.5px] text-[#E5E5E5]"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B942]"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-3">
                    <p>{result.message}</p>
                    <a
                      href={directWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-fit items-center gap-2 text-[13px] font-medium text-[#25D366] hover:underline"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Message us on WhatsApp</span>
                    </a>
                  </div>
                </div>
              ) : null}

              {/* Sent Notice (Owner + Client Email Sent) */}
              {result.kind === 'sent' ? (
                <div
                  role="status"
                  className="mt-6 border border-emerald-400/40 bg-[#0B0B0B] p-5 text-[13.5px] text-[#E5E5E5]"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-emerald-300">
                        Enquiry Received &amp; Confirmation Email Sent!
                      </p>
                      <p className="mt-1 leading-[1.6] text-[#D4D4D4]">
                        {result.message}
                      </p>
                      <p className="mt-2 text-[12.5px] text-[#A1A1A1]">
                        A confirmation with your enquiry details was sent to{' '}
                        <strong className="text-[#F5F5F5]">{result.clientEmail}</strong>.
                        We will review your brief and reply within 24 hours.
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <a
                      href={result.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 bg-[#25D366] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#20BD5A]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Also Chat on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setResult({ kind: 'idle' })}
                      className="inline-flex min-h-[42px] cursor-pointer items-center border border-white/20 px-4 py-2 text-[13px] font-medium text-[#A1A1A1] transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
                    >
                      Send Another Enquiry
                    </button>
                  </div>
                </div>
              ) : null}

              {/* WhatsApp Brief Ready Handoff */}
              {result.kind === 'whatsapp_ready' ? (
                <div
                  role="status"
                  className="mt-6 border border-[#25D366]/40 bg-[#0B0B0B] p-5 text-[13.5px] text-[#D4D4D4]"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#25D366]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-medium text-[#F5F5F5]">
                        Enquiry ready to send on WhatsApp
                      </p>
                      <p className="mt-1 leading-[1.6] text-[#A1A1A1]">
                        {result.message}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <a
                      href={result.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 bg-[#25D366] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#20BD5A]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Send on WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleCopyBrief(result.brief)}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-white/20 px-4 py-2.5 text-[13px] font-medium text-[#F5F5F5] transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#F5B942]" aria-hidden="true" />
                          <span>Brief Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy Brief</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : null}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
