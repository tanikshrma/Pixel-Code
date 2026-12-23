import { NextRequest, NextResponse } from 'next/server';
import {
  formatEnquiryBrief,
  type EnquiryPayload,
  DEFAULT_SERVICE_BUDGETS,
} from '@/lib/studio-config';
import { sendEnquiryEmails } from '@/lib/email-service';
import { recordEnquiry, getCmsData, getDynamicServiceBudgets } from '@/lib/cms';
import { createEnquiryInFirestore } from '@/lib/firestore-rest';

export const dynamic = 'force-dynamic';

const PHONE_RE = /^[+\d\s()-]{8,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid request payload.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const payload: EnquiryPayload = {
    name: clean(body.name, 120),
    email: clean(body.email, 160).toLowerCase(),
    phone: clean(body.phone, 40),
    businessName: clean(body.businessName, 140),
    projectType: clean(body.projectType, 100),
    budgetRange: clean(body.budgetRange, 100),
    projectDetails: clean(body.projectDetails, 2500),
  };

  const fieldErrors: Record<string, string> = {};

  if (payload.name.length < 2) {
    fieldErrors.name = 'Please enter your name.';
  }
  if (!EMAIL_RE.test(payload.email)) {
    fieldErrors.email = 'Please enter a valid email address.';
  }
  const digits = payload.phone.replace(/\D/g, '');
  if (!PHONE_RE.test(payload.phone) || digits.length < 8 || digits.length > 15) {
    fieldErrors.phone = 'Please enter a valid contact phone number.';
  }
  if (!payload.projectType) {
    fieldErrors.projectType = 'Please select a service / project type.';
  }
  if (!payload.budgetRange) {
    fieldErrors.budgetRange = 'Please select a budget range.';
  }
  if (payload.projectDetails.length < 15) {
    fieldErrors.projectDetails =
      'Please share at least a short sentence about your project (15+ characters).';
  }

  // Validate budget belongs to selected service
  let serviceBudgets: Record<string, string[]> = DEFAULT_SERVICE_BUDGETS;
  try {
    const dynamicBudgets = await getDynamicServiceBudgets();
    if (Object.keys(dynamicBudgets).length > 0) {
      serviceBudgets = dynamicBudgets;
    }
  } catch (err) {
    console.warn('[ContactAPI] Error fetching dynamic budgets:', err);
  }

  const allowedForService = serviceBudgets[payload.projectType];
  if (allowedForService && allowedForService.length > 0) {
    const normalizedAllowed = allowedForService.map((b) => b.trim());
    if (!normalizedAllowed.includes(payload.budgetRange.trim())) {
      fieldErrors.budgetRange = `Please select an estimated budget for ${payload.projectType}.`;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Please review the highlighted fields.',
        fieldErrors,
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // 1. Persist in Firestore (works on both Vercel serverless and AI Studio preview)
  let savedEnquiryId = '';
  let storageBackend: 'firestore' | 'local_cms' = 'firestore';
  let ownerEmail = '';
  let siteUrl = '';

  try {
    const cmsData = await getCmsData();
    ownerEmail = cmsData.settings?.email || '';
    siteUrl = cmsData.settings?.siteUrl || '';
  } catch (settingsErr) {
    console.warn('[ContactAPI] Unable to read CMS settings:', settingsErr);
  }

  try {
    const persisted = await createEnquiryInFirestore(payload);
    savedEnquiryId = persisted.id;
    storageBackend = 'firestore';
  } catch (fsErr) {
    const errno =
      fsErr && typeof fsErr === 'object' ? (fsErr as NodeJS.ErrnoException) : undefined;
    console.error('[ContactAPI] Failed to save enquiry to Firestore:', {
      code: errno?.code || 'UNKNOWN',
      message: fsErr instanceof Error ? fsErr.message : String(fsErr),
    });
    return NextResponse.json(
      {
        ok: false,
        saved: false,
        error: 'Could not save your enquiry right now. Please try again or contact us directly by phone or email.',
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }

  // Best-effort mirror to local cms-data.json only when running on a writable filesystem
  try {
    await recordEnquiry({
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      businessName: payload.businessName,
      projectType: payload.projectType,
      budgetRange: payload.budgetRange,
      projectDetails: payload.projectDetails,
    });
  } catch (localErr) {
    const code =
      localErr && typeof localErr === 'object'
        ? (localErr as NodeJS.ErrnoException).code
        : undefined;
    if (code !== 'EROFS' && code !== 'EACCES' && code !== 'EPERM') {
      console.warn('[ContactAPI] Local CMS mirror skipped:', code || 'UNKNOWN');
    }
  }

  const formattedBrief = formatEnquiryBrief(payload);

  // 2. Send email notification to studio owner and confirmation to client (non-blocking for storage)
  const emailResult = await sendEnquiryEmails(payload, {
    ownerEmail: ownerEmail || undefined,
    siteUrl: siteUrl || undefined,
  });

  // 3. Optional webhook if configured
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
  if (webhookUrl && /^https:\/\//i.test(webhookUrl)) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          enquiryId: savedEnquiryId,
          storage: storageBackend,
          formattedBrief,
          emailDelivery: emailResult,
          receivedAt: new Date().toISOString(),
        }),
      });
    } catch (webhookErr) {
      console.warn('[ContactAPI] Webhook forwarding error:', webhookErr);
    }
  }

  const confirmationMessage =
    emailResult.status === 'delivered'
      ? `Thank you, ${payload.name}! Your enquiry has been received. A confirmation email has been sent to ${payload.email}, and Tanik Sharma will review your brief within 24 hours.`
      : `Thank you, ${payload.name}! Your enquiry has been received and saved to our studio inbox. Tanik Sharma will review your brief and respond within 24 hours.`;

  return NextResponse.json(
    {
      ok: true,
      saved: true,
      storage: storageBackend,
      delivery: 'sent',
      enquiryId: savedEnquiryId,
      emailStatus: emailResult.status,
      clientEmail: payload.email,
      message: confirmationMessage,
    },
    { headers: NO_STORE_HEADERS }
  );
}
