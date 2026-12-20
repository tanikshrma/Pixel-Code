import nodemailer from 'nodemailer';
import { STUDIO_CONFIG, type EnquiryPayload } from '@/lib/studio-config';

export interface EmailDeliveryResult {
  success: boolean;
  simulated: boolean;
  ownerEmail: string;
  clientEmail: string;
  ownerMessageId?: string;
  clientMessageId?: string;
  error?: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Builds HTML and text content for the Studio Owner notification.
 */
function buildOwnerEmail(payload: EnquiryPayload) {
  const digits = payload.phone.replace(/\D/g, '');
  const waUrl = `https://wa.me/${digits || STUDIO_CONFIG.whatsappNumber}`;
  const mailtoUrl = `mailto:${encodeURIComponent(payload.email)}?subject=${encodeURIComponent(
    `Re: Your Pixel & Code project enquiry (${payload.projectType})`
  )}`;
  const dateStr = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'full',
    timeStyle: 'short',
  });

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>New Website Enquiry</title>
</head>
<body style="margin:0;padding:24px;background-color:#0B0B0B;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#F5F5F5;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background-color:#111111;border:1px solid rgba(255,255,255,0.12);border-radius:8px;overflow:hidden;">
    <!-- Header -->
    <tr>
      <td style="padding:28px 32px;background:linear-gradient(135deg, #181818 0%, #111111 100%);border-bottom:1px solid rgba(255,255,255,0.1);">
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td>
              <span style="display:inline-block;padding:4px 10px;font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#0B0B0B;background-color:#F5B942;border-radius:3px;margin-bottom:8px;">
                NEW CLIENT ENQUIRY
              </span>
              <h1 style="margin:6px 0 0;font-size:22px;font-weight:700;color:#F5F5F5;letter-spacing:-0.02em;">
                ${escapeHtml(payload.name)} submitted a brief
              </h1>
              <p style="margin:4px 0 0;font-size:13px;color:#A1A1A1;">
                Received on ${escapeHtml(dateStr)} (IST)
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Lead Summary Table -->
    <tr>
      <td style="padding:28px 32px;">
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-size:14px;color:#E5E5E5;">
          <tr>
            <td style="padding:8px 0;width:140px;color:#A1A1A1;font-weight:500;">Client Name:</td>
            <td style="padding:8px 0;font-weight:600;color:#FFFFFF;">${escapeHtml(payload.name)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#A1A1A1;font-weight:500;">Email Address:</td>
            <td style="padding:8px 0;">
              <a href="${mailtoUrl}" style="color:#F5B942;text-decoration:none;font-weight:500;">${escapeHtml(payload.email)}</a>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#A1A1A1;font-weight:500;">Phone / WhatsApp:</td>
            <td style="padding:8px 0;">
              <a href="${waUrl}" style="color:#25D366;text-decoration:none;font-weight:500;">${escapeHtml(payload.phone)}</a>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#A1A1A1;font-weight:500;">Business / Brand:</td>
            <td style="padding:8px 0;color:#FFFFFF;">${escapeHtml(payload.businessName || 'Not specified')}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#A1A1A1;font-weight:500;">Service Required:</td>
            <td style="padding:8px 0;color:#F5B942;font-weight:600;">${escapeHtml(payload.projectType)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#A1A1A1;font-weight:500;">Budget Range:</td>
            <td style="padding:8px 0;color:#FFFFFF;">${escapeHtml(payload.budgetRange)}</td>
          </tr>
        </table>

        <!-- Project Details Box -->
        <div style="margin-top:24px;padding:20px;background-color:#0B0B0B;border:1px solid rgba(255,255,255,0.1);border-left:3px solid #F5B942;border-radius:4px;">
          <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#A1A1A1;text-transform:uppercase;margin-bottom:8px;">
            Project Scope &amp; Details:
          </div>
          <div style="font-size:14px;line-height:1.65;color:#E5E5E5;white-space:pre-wrap;">${escapeHtml(payload.projectDetails)}</div>
        </div>

        <!-- Quick Response Action Buttons -->
        <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin-top:28px;">
          <tr>
            <td style="border-radius:4px;background-color:#F5B942;margin-right:10px;">
              <a href="${mailtoUrl}" style="display:inline-block;padding:12px 22px;font-size:13.5px;font-weight:700;color:#0B0B0B;text-decoration:none;border-radius:4px;">
                Reply by Email
              </a>
            </td>
            <td style="width:12px;"></td>
            <td style="border-radius:4px;background-color:#25D366;">
              <a href="${waUrl}" target="_blank" style="display:inline-block;padding:12px 22px;font-size:13.5px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:4px;">
                Chat on WhatsApp
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="padding:16px 32px;background-color:#0B0B0B;border-top:1px solid rgba(255,255,255,0.08);font-size:12px;color:#7A7A7A;text-align:center;">
        Pixel &amp; Code Portfolio Notification Desk · <a href="${STUDIO_CONFIG.siteUrl}" style="color:#A1A1A1;text-decoration:none;">${STUDIO_CONFIG.siteUrl}</a>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  const text = [
    `NEW CLIENT ENQUIRY — Pixel & Code`,
    `================================`,
    `Date: ${dateStr}`,
    `Client: ${payload.name}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone}`,
    `Business: ${payload.businessName || 'Not specified'}`,
    `Project Type: ${payload.projectType}`,
    `Budget: ${payload.budgetRange}`,
    ``,
    `Project Details:`,
    payload.projectDetails,
    ``,
    `Reply to client: ${payload.email}`,
    `WhatsApp link: ${waUrl}`,
  ].join('\n');

  return { html, text };
}

/**
 * Builds HTML and text content for the Client/Visitor auto-acknowledgment email.
 */
function buildClientEmail(payload: EnquiryPayload) {
  const directWhatsAppUrl = STUDIO_CONFIG.whatsappBaseUrl;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>We Received Your Project Enquiry — Pixel &amp; Code</title>
</head>
<body style="margin:0;padding:24px;background-color:#0B0B0B;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#F5F5F5;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background-color:#111111;border:1px solid rgba(255,255,255,0.12);border-radius:8px;overflow:hidden;">
    <!-- Brand Header -->
    <tr>
      <td style="padding:32px 32px 24px;background:linear-gradient(135deg, #181818 0%, #111111 100%);border-bottom:1px solid rgba(255,255,255,0.1);">
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td>
              <div style="font-size:18px;font-weight:700;letter-spacing:-0.02em;color:#F5F5F5;">
                PIXEL <span style="color:#F5B942;">&amp;</span> CODE
              </div>
              <div style="font-size:11px;color:#A1A1A1;letter-spacing:0.06em;text-transform:uppercase;margin-top:2px;">
                Think it. Design it. Build it.
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Welcome & Acknowledgment -->
    <tr>
      <td style="padding:32px;">
        <h1 style="margin:0 0 16px;font-size:22px;font-weight:700;color:#F5F5F5;letter-spacing:-0.02em;">
          Thank you for reaching out, ${escapeHtml(payload.name)}!
        </h1>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#D4D4D4;">
          We have received your project details. We are excited about the opportunity to partner with you and bring your website vision to life.
        </p>

        <!-- What Happens Next -->
        <div style="margin:24px 0;padding:20px;background-color:#161616;border:1px solid rgba(255,255,255,0.08);border-radius:6px;">
          <h2 style="margin:0 0 12px;font-size:13px;font-weight:700;letter-spacing:0.08em;color:#F5B942;text-transform:uppercase;">
            What Happens Next:
          </h2>
          <ol style="margin:0;padding-left:18px;font-size:14px;line-height:1.75;color:#E5E5E5;">
            <li style="margin-bottom:8px;">
              <strong>Brief Review:</strong> We are reviewing your requirements, project scope, and reference ideas.
            </li>
            <li style="margin-bottom:8px;">
              <strong>Direct Response within 24 Hours:</strong> We will get back to you with our recommended approach, timeline, and an initial estimate.
            </li>
            <li>
              <strong>Discovery &amp; Plan:</strong> If helpful, we will set up a quick 15-minute discovery chat to align on design style and milestones.
            </li>
          </ol>
        </div>

        <!-- Summary of submitted info -->
        <div style="margin:24px 0;padding:20px;background-color:#0B0B0B;border:1px solid rgba(255,255,255,0.08);border-radius:6px;">
          <div style="font-size:12px;font-weight:600;letter-spacing:0.06em;color:#A1A1A1;text-transform:uppercase;margin-bottom:12px;">
            Your Project Summary:
          </div>
          <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-size:13.5px;color:#D4D4D4;">
            <tr>
              <td style="padding:4px 0;color:#8E8E8E;width:130px;">Service:</td>
              <td style="padding:4px 0;color:#F5B942;font-weight:600;">${escapeHtml(payload.projectType)}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;color:#8E8E8E;">Budget:</td>
              <td style="padding:4px 0;color:#FFFFFF;">${escapeHtml(payload.budgetRange)}</td>
            </tr>
            ${
              payload.businessName
                ? `<tr>
              <td style="padding:4px 0;color:#8E8E8E;">Business:</td>
              <td style="padding:4px 0;color:#FFFFFF;">${escapeHtml(payload.businessName)}</td>
            </tr>`
                : ''
            }
            <tr>
              <td style="padding:4px 0;color:#8E8E8E;">Phone / WA:</td>
              <td style="padding:4px 0;color:#FFFFFF;">${escapeHtml(payload.phone)}</td>
            </tr>
          </table>
          <div style="margin-top:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.08);font-size:13px;line-height:1.6;color:#B3B3B3;">
            <strong style="color:#E5E5E5;">Your Note:</strong> "${escapeHtml(payload.projectDetails)}"
          </div>
        </div>

        <p style="margin:20px 0 24px;font-size:14px;line-height:1.7;color:#A1A1A1;">
          Need a fast response or want to send additional files? You can chat directly with our lead designer and developer on WhatsApp.
        </p>

        <!-- Call to action button -->
        <table role="presentation" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td style="border-radius:4px;background-color:#25D366;">
              <a href="${directWhatsAppUrl}" target="_blank" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:700;color:#FFFFFF;text-decoration:none;border-radius:4px;">
                Chat on WhatsApp (+91 98822 19766)
              </a>
            </td>
            <td style="width:12px;"></td>
            <td style="border-radius:4px;border:1px solid rgba(255,255,255,0.2);">
              <a href="${STUDIO_CONFIG.siteUrl}/work" target="_blank" style="display:inline-block;padding:12px 20px;font-size:14px;font-weight:600;color:#F5F5F5;text-decoration:none;">
                Explore Our Work
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="padding:24px 32px;background-color:#0B0B0B;border-top:1px solid rgba(255,255,255,0.08);font-size:12.5px;line-height:1.6;color:#7A7A7A;">
        <strong style="color:#D4D4D4;">Pixel &amp; Code</strong> · Independent Creative Web Studio<br>
        WhatsApp: <a href="${directWhatsAppUrl}" style="color:#25D366;text-decoration:none;">+91 98822 19766</a> · Website: <a href="${STUDIO_CONFIG.siteUrl}" style="color:#F5B942;text-decoration:none;">${STUDIO_CONFIG.siteUrl}</a><br>
        <span style="font-size:11px;color:#555555;display:inline-block;margin-top:6px;">You received this automated confirmation because you submitted a project enquiry on Pixel &amp; Code.</span>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  const text = [
    `Hi ${payload.name},`,
    ``,
    `Thank you for contacting Pixel & Code! We have received your project details.`,
    ``,
    `WHAT HAPPENS NEXT:`,
    `1. We review your requirements and design ideas.`,
    `2. We will get back to you within 24 business hours with our proposed approach and estimate.`,
    `3. If you have urgent questions, message us on WhatsApp at +91 98822 19766.`,
    ``,
    `YOUR ENQUIRY SUMMARY:`,
    `- Service: ${payload.projectType}`,
    `- Budget: ${payload.budgetRange}`,
    `- Business: ${payload.businessName || 'Not specified'}`,
    `- Details: ${payload.projectDetails}`,
    ``,
    `Chat on WhatsApp: ${directWhatsAppUrl}`,
    `Website: ${STUDIO_CONFIG.siteUrl}`,
    ``,
    `Warm regards,`,
    `Team Pixel & Code`,
    `Think it. Design it. Build it.`,
  ].join('\n');

  return { html, text };
}

/**
 * Dispatches both notification email to the studio owner and confirmation to the client.
 */
export async function sendEnquiryEmails(
  payload: EnquiryPayload
): Promise<EmailDeliveryResult> {
  const ownerEmail = STUDIO_CONFIG.notificationEmail;
  const clientEmail = payload.email.trim();

  const ownerContent = buildOwnerEmail(payload);
  const clientContent = buildClientEmail(payload);

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  // Check if SMTP credentials are provided
  if (!smtpUser || !smtpPass) {
    // When SMTP credentials are not configured yet, run in safe simulation mode.
    // Logs full details to server console so the lead is never lost.
    console.log(
      `[EmailService:Simulated] Form enquiry received from ${payload.name} (${clientEmail}).`
    );
    console.log(
      `[EmailService:Simulated] Owner notification target: ${ownerEmail}`
    );
    console.log(
      `[EmailService:Simulated] Client confirmation target: ${clientEmail}`
    );
    console.log(`[EmailService:Simulated] Brief:`, ownerContent.text);

    return {
      success: true,
      simulated: true,
      ownerEmail,
      clientEmail,
    };
  }

  // Configure Nodemailer transporter
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT) || 465;
  const isSecure = smtpPort === 465;
  const fromAddress =
    process.env.SMTP_FROM || `"${STUDIO_CONFIG.name}" <${smtpUser}>`;

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: isSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  try {
    // 1. Send notification email to studio owner
    const ownerInfo = await transporter.sendMail({
      from: fromAddress,
      to: ownerEmail,
      replyTo: `"${payload.name}" <${clientEmail}>`,
      subject: `🔔 New Project Enquiry: ${payload.name} (${payload.projectType})`,
      text: ownerContent.text,
      html: ownerContent.html,
    });

    // 2. Send auto-responder confirmation to the client
    const clientInfo = await transporter.sendMail({
      from: fromAddress,
      to: clientEmail,
      subject: `Thank you for contacting Pixel & Code — We received your project enquiry`,
      text: clientContent.text,
      html: clientContent.html,
    });

    return {
      success: true,
      simulated: false,
      ownerEmail,
      clientEmail,
      ownerMessageId: ownerInfo.messageId,
      clientMessageId: clientInfo.messageId,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error('[EmailService] Failed to send email via SMTP:', errorMsg);

    return {
      success: false,
      simulated: false,
      ownerEmail,
      clientEmail,
      error: errorMsg,
    };
  }
}
