/**
 * Studio contact & social configuration.
 * +91 98822 19766 is dedicated to WhatsApp chat.
 */
export const STUDIO_CONFIG = {
  name: 'Pixel & Code',
  tagline: 'Think it. Design it. Build it.',
  siteUrl: process.env.APP_URL?.replace(/\/$/, '') || 'https://pixelandcode.studio',
  phoneDisplay: '+91 98822 19766',
  phoneTel: 'tel:+919882219766',
  phoneRaw: '9882219766',
  whatsappNumber: '919882219766',
  whatsappUrl: 'https://wa.me/919882219766',
  whatsappChatUrl:
    'https://wa.me/919882219766?text=Hi%20Tanik%2C%20I%27d%20like%20to%20discuss%20a%20website%20project.',
  email: 'studio.pixelncode@gmail.com',
  notificationEmail:
    process.env.STUDIO_NOTIFICATION_EMAIL || 'studio.pixelncode@gmail.com',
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

export const DEFAULT_SERVICE_BUDGETS: Record<string, string[]> = {
  'Website Design': [
    '₹5,000 – ₹10,000',
    '₹10,000 – ₹20,000',
    '₹20,000+',
  ],
  'Website Development': [
    '₹10,000 – ₹20,000',
    '₹20,000 – ₹35,000',
    '₹35,000+',
  ],
  'WordPress Development': [
    '₹5,000 – ₹10,000',
    '₹10,000 – ₹20,000',
    '₹20,000+',
  ],
  'Landing Page Design': [
    '₹3,000 – ₹7,000',
    '₹7,000 – ₹12,000',
    '₹12,000+',
  ],
  'E-commerce Website Development': [
    '₹15,000 – ₹25,000',
    '₹25,000 – ₹40,000',
    '₹40,000+',
  ],
  'E-commerce Solutions': [
    '₹15,000 – ₹25,000',
    '₹25,000 – ₹40,000',
    '₹40,000+',
  ],
  'Responsive Website Design': [
    '₹3,000 – ₹7,000',
    '₹7,000 – ₹12,000',
    '₹12,000+',
  ],
  'Website Redesign': [
    '₹5,000 – ₹10,000',
    '₹10,000 – ₹20,000',
    '₹20,000+',
  ],
};

export function formatEnquiryBrief(data: EnquiryPayload): string {
  return [
    `Project Enquiry for ${STUDIO_CONFIG.name}`,
    '====================================',
    `Client Name: ${data.name}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone}`,
    `Business: ${data.businessName || 'Not specified'}`,
    `Service: ${data.projectType}`,
    `Budget: ${data.budgetRange}`,
    '',
    'Project Scope & Details:',
    data.projectDetails,
  ].join('\n');
}
