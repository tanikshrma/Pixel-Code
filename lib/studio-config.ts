/**
 * Studio contact & social configuration.
 * All direct contact flows use WhatsApp exclusively (+91 98822 19766).
 */
export const STUDIO_CONFIG = {
  name: 'Pixel & Code',
  tagline: 'Think it. Design it. Build it.',
  siteUrl: process.env.APP_URL?.replace(/\/$/, '') || 'https://pixelandcode.studio',
  whatsappNumber: '919882219766',
  whatsappDisplay: '+91 98822 19766',
  whatsappBaseUrl: 'https://wa.me/919882219766',
  whatsappChannelUrl: 'https://whatsapp.com/channel/0029VbDys1KHltYHDEixFy12',
  notificationEmail:
    process.env.STUDIO_NOTIFICATION_EMAIL || 'taniksharma2000@gmail.com',
  instagramUrl:
    'https://www.instagram.com/pixelcode.me?bqrl=MXgwYzgybzNhaHFnYw==',
  facebookUrl: 'https://www.facebook.com/share/1KEJ3YejJH/',
  linkedinUrl: '',
  copyrightYear: 2026,
} as const;

export interface EnquiryPayload {
  name: string;
  email: string;
  phone: string;
  businessName: string;
  projectType: string;
  budgetRange: string;
  projectDetails: string;
}

export function formatEnquiryBrief(data: EnquiryPayload): string {
  return [
    `Hi ${STUDIO_CONFIG.name}, I'd like to discuss a website project.`,
    '',
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Phone / WhatsApp: ${data.phone}`,
    `Business Name: ${data.businessName || 'Not provided'}`,
    `Project Type: ${data.projectType}`,
    `Budget Range: ${data.budgetRange}`,
    '',
    'Project Details:',
    data.projectDetails,
  ].join('\n');
}

export function buildWhatsAppUrl(data?: EnquiryPayload): string {
  const defaultMessage = `Hi ${STUDIO_CONFIG.name}, I'd like to discuss a website project.`;
  const text = data ? formatEnquiryBrief(data) : defaultMessage;
  return `${STUDIO_CONFIG.whatsappBaseUrl}?text=${encodeURIComponent(text)}`;
}
