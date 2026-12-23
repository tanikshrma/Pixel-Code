'use client';

import { useState, useEffect, useRef, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Facebook,
  Instagram,
  Mail,
} from 'lucide-react';
import {
  STUDIO_CONFIG,
  DEFAULT_SERVICE_BUDGETS,
  type EnquiryPayload,
} from '@/lib/studio-config';
import Reveal from '@/components/Reveal';
import ThemedSelect from '@/components/ThemedSelect';
import WhatsAppIcon from '@/components/WhatsAppIcon';

const DEFAULT_SERVICES = [
  'Website Design',
  'Website Development',
  'WordPress Development',
  'Landing Page Design',
  'E-commerce Website Development',
  'Responsive Website Design',
];

interface ContactSectionProps {
  initialService?: string;
}

type SubmitState =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | {
      kind: 'sent';
      message: string;
      clientEmail: string;
      emailStatus?: 'delivered' | 'not_configured' | 'failed';
    }
  | { kind: 'error'; message: string };

export default function ContactSection({
  initialService,
}: ContactSectionProps = {}) {
  const [servicesList, setServicesList] = useState<string[]>(DEFAULT_SERVICES);
  const [serviceBudgetsMap, setServiceBudgetsMap] =
    useState<Record<string, string[]>>(DEFAULT_SERVICE_BUDGETS);

  // Normalize initial service if provided via query param
  const matchedService = initialService
    ? DEFAULT_SERVICES.find(
        (s) =>
          s.toLowerCase() === initialService.toLowerCase() ||
          s.toLowerCase().includes(initialService.toLowerCase())
      ) || initialService
    : '';

  const [selectedService, setSelectedService] = useState<string>(
    matchedService || 'Website Design'
  );
  const [selectedBudget, setSelectedBudget] = useState<string>(() => {
    const list =
      DEFAULT_SERVICE_BUDGETS[matchedService || 'Website Design'] || [];
    return list[0] || '';
  });

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    businessName: '',
    projectDetails: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitState, setSubmitState] = useState<SubmitState>({ kind: 'idle' });
  const submittingRef = useRef(false);

  // Fetch dynamic services and budgets from CMS API once on mount
  useEffect(() => {
    let isMounted = true;
    async function loadCmsServices() {
      try {
        const res = await fetch('/api/cms/services', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (data.ok && Array.isArray(data.services) && data.services.length > 0) {
          if (!isMounted) return;

          const names: string[] = [];
          const budgets: Record<string, string[]> = {};

          for (const s of data.services) {
            names.push(s.title);
            budgets[s.title] = s.budgetOptions || [];
            if (s.contactServiceValue && s.contactServiceValue !== s.title) {
              budgets[s.contactServiceValue] = s.budgetOptions || [];
            }
          }

          setServicesList(names);
          setServiceBudgetsMap(budgets);

          const preferred = matchedService || names[0];
          const resolvedService = names.includes(preferred) ? preferred : names[0];
          setSelectedService(resolvedService);
          setSelectedBudget((curr) => {
            const currentOptions = budgets[resolvedService] || [];
            return currentOptions.includes(curr) ? curr : currentOptions[0] || '';
          });
        }
      } catch (err) {
        console.warn('[ContactSection] Using default service budgets:', err);
      }
    }

    loadCmsServices();
    return () => {
      isMounted = false;
    };
  }, [matchedService]);

  // Compute active budget options based on currently selected service
  const currentBudgetOptions: string[] = selectedService
    ? serviceBudgetsMap[selectedService] ||
      DEFAULT_SERVICE_BUDGETS[selectedService] ||
      []
    : [];

  const handleServiceChange = (newService: string) => {
    setSelectedService(newService);
    // Requirement: Reset budget selection whenever the selected service changes
    const newOptions =
      serviceBudgetsMap[newService] ||
      DEFAULT_SERVICE_BUDGETS[newService] ||
      [];
    setSelectedBudget(newOptions[0] || '');

    if (fieldErrors.projectType) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.projectType;
        return next;
      });
    }
  };

  const handleBudgetChange = (newBudget: string) => {
    setSelectedBudget(newBudget);
    if (fieldErrors.budgetRange) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.budgetRange;
        return next;
      });
    }
  };

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validateClient = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      errors.name = 'Please enter your name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    const digits = form.phone.replace(/\D/g, '');
    if (
      !/^[+\d\s()-]{8,20}$/.test(form.phone.trim()) ||
      digits.length < 8 ||
      digits.length > 15
    ) {
      errors.phone = 'Please enter a valid contact phone number.';
    }
    if (!selectedService) {
      errors.projectType = 'Please select a service.';
    }
    if (!selectedBudget) {
      errors.budgetRange = 'Please select a budget range.';
    }
    if (form.projectDetails.trim().length < 15) {
      errors.projectDetails =
        'Please describe your project (minimum 15 characters).';
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const errors = validateClient();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitState({
        kind: 'error',
        message: 'Please review the highlighted fields before submitting.',
      });
      return;
    }

    submittingRef.current = true;
    setFieldErrors({});
    setSubmitState({ kind: 'submitting' });

    const payload: EnquiryPayload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      businessName: form.businessName,
      projectType: selectedService,
      budgetRange: selectedBudget,
      projectDetails: form.projectDetails,
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        cache: 'no-store',
      });

      let data: {
        ok?: boolean;
        saved?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
        message?: string;
        clientEmail?: string;
        emailStatus?: 'delivered' | 'not_configured' | 'failed';
      } | null = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok || !data?.ok || data?.saved !== true) {
        if (data?.fieldErrors) setFieldErrors(data.fieldErrors);
        setSubmitState({
          kind: 'error',
          message:
            data?.error ||
            'Could not save your enquiry right now. Please try again or contact us directly by phone or email.',
        });
        return;
      }

      setSubmitState({
        kind: 'sent',
        message:
          data.message ||
          `Thank you, ${form.name.trim()}! Your enquiry has been received and saved.`,
        clientEmail: data.clientEmail || form.email,
        emailStatus: data.emailStatus,
      });

      // Clear form on successful submission
      setForm({
        name: '',
        email: '',
        phone: '',
        businessName: '',
        projectDetails: '',
      });
    } catch {
      setSubmitState({
        kind: 'error',
        message:
          'Network connection error. Please try again or reach out to us by phone or email.',
      });
    } finally {
      submittingRef.current = false;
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
          {/* Left Details & Direct Contact */}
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
              Let&apos;s turn your idea into a fast, thoughtful, and high-performing
              website. Submit your project requirements below or message me
              directly on WhatsApp.
            </p>

            {/* Direct WhatsApp CTA */}
            <div className="mt-8">
              <a
                href={STUDIO_CONFIG.whatsappChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 bg-[#F5B942] px-6 py-3.5 text-[14px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors duration-200 hover:bg-[#F7C966] sm:w-auto"
              >
                <WhatsAppIcon className="h-4 w-4" />
                <span>WhatsApp {STUDIO_CONFIG.phoneDisplay}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            {/* Direct Contact Channels */}
            <div className="mt-8 divide-y divide-white/10 border-t border-b border-white/10">
              <a
                href={STUDIO_CONFIG.whatsappChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 py-4 text-[14.5px] text-[#E5E5E5] transition-colors hover:text-[#F5B942]"
              >
                <span className="inline-flex min-w-0 items-center gap-3">
                  <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#F5B942]" />
                  <span className="truncate font-mono tabular-nums">
                    {STUDIO_CONFIG.phoneDisplay}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[12px] text-[#A1A1A1]">
                  <span>WhatsApp Chat</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>

              <a
                href={`mailto:${STUDIO_CONFIG.email}`}
                className="flex min-h-[52px] items-center justify-between gap-4 py-4 text-[14.5px] text-[#E5E5E5] transition-colors hover:text-[#F5B942]"
              >
                <span className="inline-flex min-w-0 items-center gap-3">
                  <Mail
                    className="h-4 w-4 shrink-0 text-[#F5B942]"
                    aria-hidden="true"
                  />
                  <span className="truncate">{STUDIO_CONFIG.email}</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[12px] text-[#A1A1A1]">
                  <span>Email</span>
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

            {/* Turnaround Commitment */}
            <div className="mt-8 border border-white/10 bg-[#111111] p-5">
              <p className="text-[12px] font-mono tracking-[0.1em] text-[#F5B942] uppercase">
                Studio Guarantee
              </p>
              <p className="mt-2 text-[13.5px] leading-[1.65] text-[#A1A1A1]">
                Every inquiry is reviewed personally by Tanik Sharma. We deliver a
                clear proposal, scope breakdown, and milestone schedule within 24
                hours.
              </p>
            </div>
          </Reveal>

          {/* Right Dynamic Enquiry Form */}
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
                    aria-describedby={
                      fieldErrors.name ? 'enquiry-name-error' : undefined
                    }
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
                    Phone Number <span className="text-[#F5B942]">*</span>
                  </label>
                  <input
                    id="enquiry-phone"
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+91 98822 XXXXX"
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
                    Business / Brand Name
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
                    placeholder="Company or project name"
                    className={inputBase}
                  />
                </div>

                {/* Service Selection Dropdown */}
                <div>
                  <ThemedSelect
                    id="enquiry-service"
                    name="projectType"
                    label="Service Required"
                    required
                    value={selectedService}
                    options={servicesList}
                    placeholder="Select a service..."
                    onChange={handleServiceChange}
                    error={fieldErrors.projectType}
                  />
                </div>

                {/* Dynamic Budget Dropdown (Automatically updates & resets on service change) */}
                <div>
                  <ThemedSelect
                    id="enquiry-budget"
                    name="budgetRange"
                    label="Estimated Budget"
                    required
                    disabled={!selectedService || currentBudgetOptions.length === 0}
                    value={selectedBudget}
                    options={currentBudgetOptions}
                    placeholder={
                      !selectedService
                        ? 'Select a service first'
                        : 'Choose estimated budget'
                    }
                    onChange={handleBudgetChange}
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
                    placeholder="Share what you are building, your timeline, key features, and any reference sites..."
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
                  disabled={submitState.kind === 'submitting'}
                  className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 bg-[#F5B942] px-7 py-3.5 text-[14px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors hover:bg-[#F7C966] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  <span>
                    {submitState.kind === 'submitting'
                      ? 'Submitting Brief...'
                      : "Submit Project Brief"}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <p className="text-[12px] text-[#7A7A7A]">
                  Required fields are marked with{' '}
                  <span className="text-[#F5B942]">*</span>
                </p>
              </div>

              {/* Validation / Submission Error Notice */}
              {submitState.kind === 'error' ? (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-3 border border-[#F5B942]/40 bg-[#0B0B0B] p-4 text-[13.5px] text-[#E5E5E5]"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B942]"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-2">
                    <p>{submitState.message}</p>
                    <div className="flex flex-wrap items-center gap-4 text-[13px]">
                      <a
                        href={STUDIO_CONFIG.whatsappChatUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#F5B942] hover:underline"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        <span>WhatsApp {STUDIO_CONFIG.phoneDisplay}</span>
                      </a>
                      <a
                        href={`mailto:${STUDIO_CONFIG.email}`}
                        className="inline-flex items-center gap-1.5 text-[#F5B942] hover:underline"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Email {STUDIO_CONFIG.email}</span>
                      </a>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Success Notification */}
              {submitState.kind === 'sent' ? (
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
                        Enquiry Received Successfully!
                      </p>
                      <p className="mt-1 leading-[1.6] text-[#D4D4D4]">
                        {submitState.message}
                      </p>
                      <p className="mt-2 text-[12.5px] text-[#A1A1A1]">
                        {submitState.emailStatus === 'delivered' ? (
                          <>
                            Please check your inbox (and spam folder) at{' '}
                            <strong className="text-[#F5F5F5]">
                              {submitState.clientEmail}
                            </strong>
                            . Need something urgent? Message on WhatsApp at{' '}
                            <strong className="text-[#F5F5F5]">
                              {STUDIO_CONFIG.phoneDisplay}
                            </strong>
                            .
                          </>
                        ) : (
                          <>
                            Your enquiry is saved in our inbox. For urgent
                            projects, message on WhatsApp at{' '}
                            <strong className="text-[#F5F5F5]">
                              {STUDIO_CONFIG.phoneDisplay}
                            </strong>{' '}
                            or email{' '}
                            <strong className="text-[#F5F5F5]">
                              {STUDIO_CONFIG.email}
                            </strong>
                            .
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <a
                      href={STUDIO_CONFIG.whatsappChatUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 bg-[#F5B942] px-4 py-2 text-[13px] font-semibold text-[#0B0B0B] transition-colors hover:bg-[#F7C966]"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      <span>Chat on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitState({ kind: 'idle' })}
                      className="inline-flex min-h-[42px] cursor-pointer items-center border border-white/20 px-4 py-2 text-[13px] font-medium text-[#A1A1A1] transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
                    >
                      Submit Another Inquiry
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
