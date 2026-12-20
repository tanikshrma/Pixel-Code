export interface ServiceItem {
  number: string;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  detailedDescription: string;
  idealFor: string;
  deliverables: string[];
  ctaLabel: string;
  contactServiceValue: string;
  iconKey:
    | 'monitor'
    | 'code'
    | 'layers'
    | 'shopping-bag'
    | 'zap'
    | 'smartphone';
}

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    slug: 'website-design',
    title: 'Website Design',
    shortTitle: 'Website Design',
    description:
      'Modern, intuitive, and visually engaging website experiences tailored to your brand.',
    detailedDescription:
      'We craft bespoke visual systems that balance clarity, hierarchy, and unmistakable brand character. From wireframes and typography systems to polished high-fidelity interfaces, every layout is designed to build instant trust and guide visitors smoothly toward action.',
    idealFor: 'Growing brands, founders, studios, and businesses launching a new digital presence.',
    deliverables: [
      'Discovery & visual direction',
      'Information architecture & wireframing',
      'Custom desktop & mobile UI design',
      'Design system, typography & color tokens',
    ],
    ctaLabel: 'Start a Design Project',
    contactServiceValue: 'Website Design',
    iconKey: 'monitor',
  },
  {
    number: '02',
    slug: 'website-development',
    title: 'Website Development',
    shortTitle: 'Website Development',
    description:
      'Responsive, fast, and functional websites built with clean, modern web technologies.',
    detailedDescription:
      'Great design deserves dependable engineering. We build production-ready websites with semantic markup, smooth subtle interactions, fast load performance, SEO foundations, and clean codebases that remain straightforward to maintain and scale.',
    idealFor: 'Businesses seeking custom-coded marketing sites, portals, or multi-page platforms.',
    deliverables: [
      'Modern React / Next.js front-end build',
      'Contact forms, integrations & API wiring',
      'Performance & Core Web Vitals optimization',
      'Technical SEO metadata & deployment setup',
    ],
    ctaLabel: 'Plan Your Build',
    contactServiceValue: 'Website Development',
    iconKey: 'code',
  },
  {
    number: '03',
    slug: 'wordpress-development',
    title: 'WordPress Development',
    shortTitle: 'WordPress Development',
    description:
      'Flexible, custom-styled WordPress websites built to be effortless for your team to manage.',
    detailedDescription:
      'When your team wants full editorial independence without sacrificing visual polish, we deliver streamlined WordPress builds. Clean page structures, custom styling, fast assets, and intuitive editing workflows let you publish updates confidently without relying on bloated templates.',
    idealFor: 'Service businesses, blogs, organizations, and teams updating content regularly.',
    deliverables: [
      'Custom theme styling & block layouts',
      'Easy-to-edit CMS content architecture',
      'Speed, security & backup configuration',
      'Editor walkthrough & handover support',
    ],
    ctaLabel: 'Discuss WordPress Setup',
    contactServiceValue: 'WordPress Development',
    iconKey: 'layers',
  },
  {
    number: '04',
    slug: 'landing-page-design',
    title: 'Landing Page Design',
    shortTitle: 'Landing Page Design',
    description:
      'Conversion-focused landing pages engineered for product launches, events, and campaigns.',
    detailedDescription:
      'Whether you are promoting a seasonal event, launching a service, or capturing leads from paid campaigns, we structure every headline, proof point, and call-to-action to minimize friction and convert visitor attention into real inquiries or registrations.',
    idealFor: 'Event campaigns, ad funnels, product launches, and workshop registrations.',
    deliverables: [
      'Conversion-first section strategy',
      'High-impact visual storytelling & hero design',
      'Registration, booking, or lead-capture forms',
      'Fast launch-ready deployment & analytics hooks',
    ],
    ctaLabel: 'Launch a Campaign Page',
    contactServiceValue: 'Landing Page Design',
    iconKey: 'zap',
  },
  {
    number: '05',
    slug: 'ecommerce-website-development',
    title: 'E-commerce Website Development',
    shortTitle: 'E-commerce Development',
    description:
      'Online stores designed around clear product discovery and smooth checkout experiences.',
    detailedDescription:
      'We build calm, trustworthy online storefronts that put your products front and center. Thoughtful category navigation, clear product storytelling, mobile-friendly carts, and seamless checkout integration help turn browsers into repeat customers.',
    idealFor: 'D2C brands, wellness & healthcare stores, artisans, and retail businesses selling online.',
    deliverables: [
      'Storefront UI & product catalogue structure',
      'Search, filtering, wishlist & cart flows',
      'Shopify or checkout platform integration',
      'Mobile-first product & checkout optimization',
    ],
    ctaLabel: 'Build Your Online Store',
    contactServiceValue: 'E-commerce Solutions',
    iconKey: 'shopping-bag',
  },
  {
    number: '06',
    slug: 'responsive-website-design',
    title: 'Responsive Website Design',
    shortTitle: 'Responsive Design',
    description:
      'Fluid, mobile-first layouts crafted to look sharp and feel effortless on every screen size.',
    detailedDescription:
      'Your audience moves seamlessly between phones, tablets, laptops, and wide desktop displays. We design and refine every breakpoint intentionally—adjusting spacing, typography scale, image framing, and touch targets so nothing feels cramped, clipped, or neglected.',
    idealFor: 'New builds and existing websites struggling with mobile usability or layout overflow.',
    deliverables: [
      'Mobile-first breakpoint architecture',
      'Fluid typography & touch-friendly navigation',
      'Cross-device QA & layout overflow fixes',
      'Responsive media sizing & image optimization',
    ],
    ctaLabel: 'Upgrade Responsiveness',
    contactServiceValue: 'Responsive Website Design',
    iconKey: 'smartphone',
  },
];
