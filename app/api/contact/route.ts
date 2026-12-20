import { NextRequest, NextResponse } from 'next/server';
import {
  buildWhatsAppUrl,
  formatEnquiryBrief,
  type EnquiryPayload,
} from '@/lib/studio-config';
import { sendEnquiryEmails } from '@/lib/email-service';

const PHONE_RE = /^[+\d\s()-]{8,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const ALLOWED_PROJECT_TYPES = [
  'Website Design',
  'Website Development',
  'WordPress Development',
  'E-commerce Solutions',
  'Landing Page Design',
  'Responsive Website Design',
  'Website Redesign',
];

const ALLOWED_BUDGETS = [
  'Under $1,000',
  '$1,000 – $2,500',
  '$2,500 – $5,000',
  '$5,000+',
  'Not sure yet',
];

function clean(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid request payload.' },
      { status: 400 }
    );
  }

  const payload: EnquiryPayload = {
    name: clean(body.name, 120),
    email: clean(body.email, 160).toLowerCase(),
    phone: clean(body.phone, 40),
    businessName: clean(body.businessName, 140),
    projectType: clean(body.projectType, 80),
    budgetRange: clean(body.budgetRange, 80),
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
    fieldErrors.phone = 'Please enter a valid phone or WhatsApp number.';
  }
  if (!ALLOWED_PROJECT_TYPES.includes(payload.projectType)) {
    fieldErrors.projectType = 'Please select a project type.';
  }
  if (!ALLOWED_BUDGETS.includes(payload.budgetRange)) {
    fieldErrors.budgetRange = 'Please select an estimated budget range.';
  }
  if (payload.projectDetails.length < 15) {
    fieldErrors.projectDetails =
      'Please share at least a short sentence about your project (15+ characters).';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Please review the highlighted fields.',
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const formattedBrief = formatEnquiryBrief(payload);
  const whatsappUrl = buildWhatsAppUrl(payload);

  // Send notification email to studio owner and confirmation to client
  const emailResult = await sendEnquiryEmails(payload);

  // Forward to an optional server webhook if configured
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
  if (webhookUrl && /^https:\/\//i.test(webhookUrl)) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          formattedBrief,
          emailDelivery: emailResult,
          receivedAt: new Date().toISOString(),
        }),
      });
    } catch (webhookErr) {
      console.warn('[ContactAPI] Webhook forwarding error:', webhookErr);
    }
  }

  if (emailResult.success) {
    return NextResponse.json({
      ok: true,
      delivery: 'sent',
      emailStatus: emailResult.simulated ? 'simulated' : 'delivered',
      ownerEmail: emailResult.ownerEmail,
      clientEmail: emailResult.clientEmail,
      whatsappUrl,
      brief: formattedBrief,
      message: `Thank you, ${payload.name}! Your enquiry has been received. A confirmation email has been sent to ${payload.email}, and we will get back to you within 24 hours.`,
    });
  }

  // Fallback if SMTP fails: inquiry is safe and ready to send via WhatsApp
  return NextResponse.json({
    ok: true,
    delivery: 'whatsapp_ready',
    emailStatus: 'failed',
    brief: formattedBrief,
    whatsappUrl,
    message:
      'Your enquiry has been formatted and ready. Tap below to send your pre-filled brief directly to Pixel & Code on WhatsApp.',
  });
}
