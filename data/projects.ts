export type ProjectFilterGroup =
  | 'All'
  | 'Event & Campaign'
  | 'Art & Community'
  | 'Political & Personal'
  | 'Healthcare & E-com'
  | 'Restaurant & Hospitality'
  | 'Astrology & Spiritual';

export type VisualTheme =
  | 'felix-paris'
  | 'felix-doggie'
  | 'felix-carnival'
  | 'felix-dandiya'
  | 'felix-shinobi'
  | 'felix-raas'
  | 'marichi'
  | 'koastal-club'
  | 'koastal-zostel'
  | 'jj-singh'
  | 'lakish'
  | 'jyotish-now'
  | 'royal-haveli';

export interface ProjectItem {
  slug: string;
  index: string;
  title: string;
  category: string;
  filterGroup: Exclude<ProjectFilterGroup, 'All'> | string;
  clientBrand: string;
  isFelixPlaza: boolean;
  shortDescription: string;
  overview: string;
  focusAreas: string[];
  deliverables: string[];
  /** Verified live website URL — opens in a new tab when provided */
  liveUrl: string | null;
  domain: string;
  /** Drop real project screenshot into this path to replace the preview thumbnail */
  screenshotSlotPath: string;
  imageSrc?: string;
  imageWidth?: number;
  imageHeight?: number;
  isFullPageScreenshot?: boolean;
  accentTone: string;
  visualTheme: VisualTheme | string;
}

export const PROJECTS: ProjectItem[] = [
  // 01. FELIX PLAZA – EVENTS & CAMPAIGN LANDING PAGES
  {
    slug: 'paris-lights-christmas-nights',
    index: '01',
    title: 'Paris Lights Christmas Nights',
    category: 'Event & Campaign Websites',
    filterGroup: 'Event & Campaign',
    clientBrand: 'Felix Plaza',
    isFelixPlaza: true,
    shortDescription:
      'Festive Christmas campaign landing page featuring complimentary entry pass booking, curated holiday highlights, event schedules, and weekend carnival showcases.',
    overview:
      'Designed and developed for Felix Plaza, Paris Lights & Christmas Nights brings a warm crimson-and-gold holiday celebration to life online. The landing page pairs a festive illustrated hero with an inline complimentary entry pass reservation form, Santa & Santarina meet-and-greet spotlights, curated activity highlights, date-based event filters, and Christmas Carnival weekend schedules.',
    focusAreas: [
      'Cohesive festive crimson, evergreen, and warm gold visual identity across every section',
      'Inline complimentary entry pass reservation form with guest count and activity selection',
      'Date-filtered event lineup and dedicated Christmas Carnival weekend showcase',
    ],
    deliverables: ['Event Landing Page', 'Reservation Form UI', 'Responsive Web Development'],
    liveUrl: 'https://pl-christmas-felix.vercel.app',
    domain: 'pl-christmas-felix.vercel.app',
    screenshotSlotPath: 'public/images/paris-lights-christmas-nights.webp',
    imageSrc: '/images/paris-lights-christmas-nights.webp',
    imageWidth: 1440,
    imageHeight: 3797,
    isFullPageScreenshot: true,
    accentTone: '#C8292F',
    visualTheme: 'felix-paris',
  },
  {
    slug: 'christmas-doggie-bazaar',
    index: '02',
    title: 'Christmas Doggie Bazaar',
    category: 'Event & Campaign Websites',
    filterGroup: 'Event & Campaign',
    clientBrand: 'Felix Plaza',
    isFelixPlaza: true,
    shortDescription:
      'Holiday pet festival landing page for Felix Plaza × Doggie Bazaar with complimentary pass reservations, event highlights, rides, and festive stall showcases.',
    overview:
      'Created for Felix Plaza’s Christmas Party with Furry Friends in collaboration with Doggie Bazaar, this festive campaign page blends playful holiday warmth with clear event registration. Visitors can reserve complimentary passes with guest and pet counts, preview the featured event card, and explore merry rides, gourmet dog treats, activities, and pet merchandise stalls.',
    focusAreas: [
      'Warm festive burgundy, cream, and evergreen holiday art direction for pet families',
      'Streamlined reservation form capturing guests, pets, activity interests, and WhatsApp updates',
      'Clean highlight grid covering Merry Rides, Christmas Treats, Exciting Activities, and Festive Stalls',
    ],
    deliverables: ['Campaign Landing Page', 'Pet Registration UI', 'Front-End Development'],
    liveUrl: 'https://felix-doggie-bazaar-lp.vercel.app/',
    domain: 'felix-doggie-bazaar-lp.vercel.app',
    screenshotSlotPath: 'public/images/christmas-doggie-bazaar.webp',
    imageSrc: '/images/christmas-doggie-bazaar.webp',
    imageWidth: 1440,
    imageHeight: 2343,
    isFullPageScreenshot: true,
    accentTone: '#9E1F24',
    visualTheme: 'felix-doggie',
  },
  {
    slug: 'christmas-carnival',
    index: '03',
    title: 'Christmas Carnival',
    category: 'Event & Campaign Websites',
    filterGroup: 'Event & Campaign',
    clientBrand: 'Felix Plaza',
    isFelixPlaza: true,
    shortDescription:
      'Festive holiday shopping and carnival landing page with live countdown timer, complimentary entry pass registration, and structured event details.',
    overview:
      'Built for Felix Plaza in Sector 82A, Gurugram, the Christmas Carnival landing page captures a joyful winter market atmosphere in rich crimson, evergreen, and gold. It opens with a live event countdown timer, illustrated cabin and reindeer visuals, an inline complimentary pass reservation form, and organized carnival date and timing cards.',
    focusAreas: [
      'Illustrated festive hero anchored by a live countdown timer and crisp holiday typography',
      'Side-by-side reservation form and emerald carnival details panel for rapid mobile conversions',
      'Cohesive seasonal styling aligned across the entire Felix Plaza campaign suite',
    ],
    deliverables: ['Festival Website', 'Countdown & Registration UI', 'Responsive Development'],
    liveUrl: 'https://felix-christmas-carnival.vercel.app',
    domain: 'felix-christmas-carnival.vercel.app',
    screenshotSlotPath: 'public/images/christmas-carnival.webp',
    imageSrc: '/images/christmas-carnival.webp',
    imageWidth: 1440,
    imageHeight: 3272,
    isFullPageScreenshot: true,
    accentTone: '#1F513B',
    visualTheme: 'felix-carnival',
  },
  {
    slug: 'dandiya-festival',
    index: '04',
    title: 'Dandiya Festival',
    category: 'Event & Campaign Websites',
    filterGroup: 'Event & Campaign',
    clientBrand: 'Felix Plaza',
    isFelixPlaza: true,
    shortDescription:
      'Nav-Utsav cultural festival registration page featuring complimentary entry pass booking, venue directions, timings, and festive highlight cards.',
    overview:
      'Designed for Felix Plaza’s grand Nav-Utsav Dandiya Festival in Sector 82A, Gurugram, this landing page pairs traditional patterned maroon textures and bright marquee artwork with clear event utility. Visitors can reserve digital entry passes in seconds, preview the festival banner, view timings and Google Maps directions, and browse Dandiya, Flea Market, Food, and Fun highlights.',
    focusAreas: [
      'Ornamental marquee hero layered over subtle deep maroon cultural motif patterns',
      'Instant digital entry pass registration form with attendee count and WhatsApp opt-in',
      'Structured event logistics panel covering dates, timings, directions, parking, and security',
    ],
    deliverables: ['Cultural Festival Portal', 'Digital Pass Registration UI', 'Responsive Development'],
    liveUrl: 'https://felix-plaza-dandiya-festival.vercel.app',
    domain: 'felix-plaza-dandiya-festival.vercel.app',
    screenshotSlotPath: 'public/images/dandiya-festival.webp',
    imageSrc: '/images/dandiya-festival.webp',
    imageWidth: 1440,
    imageHeight: 1913,
    isFullPageScreenshot: true,
    accentTone: '#D9932B',
    visualTheme: 'felix-dandiya',
  },
  {
    slug: 'shinobi-experience',
    index: '05',
    title: 'Shinobi Experience',
    category: 'Event & Campaign Websites',
    filterGroup: 'Event & Campaign',
    clientBrand: 'Felix Plaza',
    isFelixPlaza: true,
    shortDescription:
      'Dark, high-energy Naruto Saga meet-and-greet event landing page for Felix Plaza with complimentary pass booking and curated ninja activity cards.',
    overview:
      'Built for Felix Plaza’s Ultimate Shinobi Experience (Naruto Saga Meet & Greet) in Sector 82A, Gurugram, this dark cinematic campaign page combines dramatic ember lighting and crisp white-and-amber typography with a fast complimentary entry pass reservation form and a numbered gathering breakdown across Workshops, Fun Games, Self Defence, and Exciting Challenges.',
    focusAreas: [
      'High-impact dark anime event visual direction with warm golden amber CTAs',
      'Inline complimentary reservation flow featuring guest count and WhatsApp update toggle',
      'Structured 4-card gathering overview highlighting workshops, games, self defence, and challenges',
    ],
    deliverables: ['Event Landing Page', 'Registration Form UI', 'Campaign Design'],
    liveUrl: 'https://felix-plaza-shinobi-landing.vercel.app/',
    domain: 'felix-plaza-shinobi-landing.vercel.app',
    screenshotSlotPath: 'public/images/shinobi-experience.webp',
    imageSrc: '/images/shinobi-experience.webp',
    imageWidth: 1440,
    imageHeight: 2190,
    isFullPageScreenshot: true,
    accentTone: '#F5B942',
    visualTheme: 'felix-shinobi',
  },
  {
    slug: 'raas-rhythm',
    index: '06',
    title: 'Raas Rhythm',
    category: 'Event & Campaign Websites',
    filterGroup: 'Event & Campaign',
    clientBrand: 'Felix Plaza',
    isFelixPlaza: true,
    shortDescription:
      'Bhajan Jamming live music landing page for Felix Plaza featuring Team Rahasya, event details, and complimentary entry pass booking.',
    overview:
      'Designed for Felix Plaza’s Raas Rhythm evening of devotion and live music in Sector 82A, Gurugram (featuring Team Rahasya), this deep emerald-and-gold campaign page pairs classical geometric linework with a prominent complimentary entry pass reservation form and featured artist spotlight.',
    focusAreas: [
      'Deep emerald green, ivory, and antique gold visual identity rooted in devotional warmth',
      'Clean side-by-side complimentary pass reservation form and featured artist showcase',
      'Concise event logistics including date, venue, and headline performer details in the hero',
    ],
    deliverables: ['Event Landing Page', 'Reservation Form UI', 'Responsive Web Development'],
    liveUrl: 'https://raas-rhythm-registration-felix.vercel.app',
    domain: 'raas-rhythm-registration-felix.vercel.app',
    screenshotSlotPath: 'public/images/raas-rhythm.webp',
    imageSrc: '/images/raas-rhythm.webp',
    imageWidth: 1440,
    imageHeight: 2322,
    isFullPageScreenshot: true,
    accentTone: '#1B4D35',
    visualTheme: 'felix-raas',
  },

  // 02. E-COMMERCE & HEALTHCARE
  {
    slug: 'marichi-healthcare',
    index: '07',
    title: 'Marichi Healthcare',
    category: 'E-commerce / Healthcare Website',
    filterGroup: 'Healthcare & E-com',
    clientBrand: 'Marichi Healthcare',
    isFelixPlaza: false,
    shortDescription:
      'Classical Ayurveda e-commerce storefront featuring formulation search, category navigation, wishlist, cart, and pan-India Shopify checkout.',
    overview:
      'Marichi Healthcare presents classical Ayurvedic formulations in a calm, trustworthy online storefront. Pairing deep botanical green and warm cream surfaces, it includes live product search, structured category browsing, bestsellers, wishlist and bag flows, order tracking, and transparent trust highlights for direct pan-India orders.',
    focusAreas: [
      'Calm botanical palette of deep forest green and warm sand reinforcing purity and trust',
      'Full e-commerce shopping UX with search bar, category menus, wishlist, bag, and track order',
      'Clear product storytelling highlighting classical Ayurveda formulations and direct Shopify checkout',
    ],
    deliverables: ['E-commerce Storefront', 'Product Catalogue UI', 'Responsive Web Development'],
    liveUrl: 'https://marichi-healthcare.vercel.app',
    domain: 'marichi-healthcare.vercel.app',
    screenshotSlotPath: 'public/images/marichi-healthcare.webp',
    imageSrc: '/images/marichi-healthcare.webp',
    imageWidth: 1440,
    imageHeight: 5471,
    isFullPageScreenshot: true,
    accentTone: '#1A4329',
    visualTheme: 'marichi',
  },

  // 03. ART & CREATIVE COMMUNITY WEBSITES
  {
    slug: 'koastal-art-club',
    index: '08',
    title: 'Koastal Art Club',
    category: 'Art Club / Community Websites',
    filterGroup: 'Art & Community',
    clientBrand: 'Koastal Art Club',
    isFelixPlaza: false,
    shortDescription:
      'Editorial coastal art workshop website created for Koastal Art Club × Marquis Beach Resort, showcasing sessions, schedules, gallery, and spot booking.',
    overview:
      'Crafted for Koastal Art Club’s coastal workshops in Goa, this warm editorial website blends deep evergreen serif typography, sunlit sand neutrals, and terracotta accents. Visitors can explore weekly Wednesday & Saturday workshops, browse the gallery, inquire about private sessions, and book their creative spot right from the hero.',
    focusAreas: [
      'Sunlit coastal editorial identity pairing deep forest green, cream, and warm terracotta',
      'Clear navigation across Workshops, Schedule, Gallery, Private Workshops, and Contact',
      'Beginner-friendly workshop storytelling tailored for resort guests and travelers',
    ],
    deliverables: ['Community Website', 'Art Direction', 'Workshop Booking Experience'],
    liveUrl: 'https://koastal.vercel.app',
    domain: 'koastal.vercel.app',
    screenshotSlotPath: 'public/images/koastal-art-club.webp',
    imageSrc: '/images/koastal-art-club.webp',
    imageWidth: 1440,
    imageHeight: 9493,
    isFullPageScreenshot: true,
    accentTone: '#1F5A4B',
    visualTheme: 'koastal-club',
  },
  {
    slug: 'koastal-x-zostel',
    index: '09',
    title: 'Koastal X Zostel – Landing Page',
    category: 'Art Club / Community Websites',
    filterGroup: 'Art & Community',
    clientBrand: 'Koastal × Zostel',
    isFelixPlaza: false,
    shortDescription:
      'Collaborative Art & Craft Workshop booking page by Zostel and Koastal Art Club with coastal editorial styling and inline spot reservation.',
    overview:
      'A co-branded landing page uniting Zostel and Koastal Art Club for weekly beginner-friendly Art & Craft Workshops by Koyal Moulisha. Designed in airy sea-glass blue, warm sand, and terracotta script typography, it makes checking schedules and booking a workshop spot effortless on any screen.',
    focusAreas: [
      'Soft coastal wash backdrop paired with dark teal serif and warm terracotta script accents',
      'Clear session details highlighting weekly Friday schedule and included workshop materials',
      'Split reservation form and artisan studio preview card for frictionless signups',
    ],
    deliverables: ['Co-Branded Landing Page', 'Workshop Booking UI', 'Visual Identity'],
    liveUrl: 'https://zostel-koastal-art-club-registratio.vercel.app',
    domain: 'zostel-koastal-art-club-registratio.vercel.app',
    screenshotSlotPath: 'public/images/koastal-x-zostel.webp',
    imageSrc: '/images/koastal-x-zostel.webp',
    imageWidth: 1440,
    imageHeight: 2318,
    isFullPageScreenshot: true,
    accentTone: '#D96B43',
    visualTheme: 'koastal-zostel',
  },

  // 04. POLITICAL & PERSONAL BRANDING WEBSITES
  {
    slug: 'jj-singh-politician',
    index: '10',
    title: 'J.J. Singh Political Website',
    category: 'Political / Personal Branding',
    filterGroup: 'Political & Personal',
    clientBrand: 'J.J. Singh',
    isFelixPlaza: false,
    shortDescription:
      'Multilingual civic leadership portal for Ward No. 35, Chandigarh featuring public engagement profiles, ward issues, activities, and citizen contact.',
    overview:
      'Built for J.J. Singh representing Ward No. 35 (Sectors 48, 49, 50 & 63, Chandigarh), this civic portal offers seamless switching between English, Hindi, and Punjabi. It pairs respectful leadership photography and Indian tricolor accents with organized sections for public issues, activities, photo galleries, and direct constituent outreach.',
    focusAreas: [
      'Clean multilingual public-service interface supporting English, Hindi, and Punjabi',
      'Structured navigation covering About, Ward 35, Public Issues, Activities, Gallery, and Contact',
      'Direct Share Your Concern call-to-action and accessible ward contact bar across every view',
    ],
    deliverables: ['Political Portal', 'Multilingual UI', 'Constituent Outreach Flow'],
    liveUrl: 'https://jj-singh-politician.vercel.app',
    domain: 'jj-singh-politician.vercel.app',
    screenshotSlotPath: 'public/images/jj-singh-politician.webp',
    imageSrc: '/images/jj-singh-politician.webp',
    imageWidth: 1440,
    imageHeight: 9971,
    isFullPageScreenshot: true,
    accentTone: '#136A34',
    visualTheme: 'jj-singh',
  },
  {
    slug: 'lakish-political-landing',
    index: '11',
    title: 'Lakish Political Landing Page',
    category: 'Political / Personal Branding',
    filterGroup: 'Political & Personal',
    clientBrand: 'Lakish',
    isFelixPlaza: false,
    shortDescription:
      'Multilingual municipal campaign website for Ward No. 32, Chandigarh featuring polling countdown, election info, public updates, and citizen concern submission.',
    overview:
      'Designed for Lakish’s municipal corporation campaign in Ward No. 32 (Sectors 44 & 51, Chandigarh), this high-clarity civic portal supports English, Hindi, and Punjabi languages. It features a live polling day countdown, candidate and symbol highlights, civic priority marquee, ward information, voting guides, and direct concern submission.',
    focusAreas: [
      'High-contrast deep navy, saffron, and gold campaign styling with crisp multilingual switching',
      'Hero polling countdown card, candidate alliance details, and election symbol visibility',
      'Dedicated flows for Share Your Concern, Public Updates, Ward Information, and Voting Info',
    ],
    deliverables: ['Campaign Website', 'Multilingual UI', 'Civic Engagement Portal'],
    liveUrl: 'https://www.lakishk.in/',
    domain: 'www.lakishk.in',
    screenshotSlotPath: 'public/images/lakish-political-landing.webp',
    imageSrc: '/images/lakish-political-landing.webp',
    imageWidth: 1440,
    imageHeight: 13626,
    isFullPageScreenshot: true,
    accentTone: '#F97316',
    visualTheme: 'lakish',
  },

  // 05. ASTROLOGY & SPIRITUAL WEBSITE
  {
    slug: 'jyotish-now',
    index: '12',
    title: 'Jyotish Now',
    category: 'Astrology / Spiritual',
    filterGroup: 'Astrology & Spiritual',
    clientBrand: 'Jyotish Now',
    isFelixPlaza: false,
    shortDescription:
      'Vedic astrology and spiritual consultation platform featuring personalized Kundli calculators, service cards, zodiac guides, videos, and testimonials.',
    overview:
      'Jyotish Now brings Vedic astrological wisdom into a structured, trustworthy digital platform. Built with deep maroon and warm gold accents, it features an authoritative hero, categorized consultation service cards, an interactive free Kundli calculator, Sade Sati & Match Making report tools, zodiac sign explorer, embedded YouTube cosmic wisdom videos, and client testimonials.',
    focusAreas: [
      'Deep maroon, ivory, and warm gold visual identity reinforcing authority and trust',
      'Comprehensive service grid covering horoscope analysis, Kundli, Vastu, and career guidance',
      'Interactive Free Kundli calculator, zodiac explorer, video library, and consultation booking',
    ],
    deliverables: ['Spiritual Web Platform', 'Kundli Calculator UI', 'Consultation Booking Flow'],
    liveUrl: 'https://jyotishnow.com',
    domain: 'jyotishnow.com',
    screenshotSlotPath: 'public/images/jyotish-now.webp',
    imageSrc: '/images/jyotish-now.webp',
    imageWidth: 1440,
    imageHeight: 10479,
    isFullPageScreenshot: true,
    accentTone: '#8B1E1E',
    visualTheme: 'jyotish-now',
  },

  // 06. RESTAURANT & HOSPITALITY WEBSITE
  {
    slug: 'royal-haveli',
    index: '13',
    title: 'Royal Haveli',
    category: 'Restaurant / Hospitality',
    filterGroup: 'Restaurant & Hospitality',
    clientBrand: 'Royal Haveli',
    isFelixPlaza: false,
    shortDescription:
      'Fine Indian dining and heritage restaurant website featuring warm champagne-gold typography, brand storytelling, menu discovery, and table booking.',
    overview:
      'A dark, atmospheric dining website crafted for Royal Haveli to celebrate the royal flavors of India. Framed by its illuminated heritage storefront photography, clean champagne-gold serif typography, and focused Home / Menu / Contact navigation, the experience guides guests directly to Discover Menu and Book a Table.',
    focusAreas: [
      'Dark luxury hospitality aesthetic pairing moody storefront imagery with champagne gold accents',
      'Effortless navigation centered on menu exploration, restaurant story, and instant table booking',
      'Refined editorial spacing across dining story, culinary highlights, and guest inquiries',
    ],
    deliverables: ['Restaurant Website', 'Table Booking Experience', 'Menu Presentation'],
    liveUrl: 'https://royalhavelisj.com',
    domain: 'royalhavelisj.com',
    screenshotSlotPath: 'public/images/royal-haveli.webp',
    imageSrc: '/images/royal-haveli.webp',
    imageWidth: 1440,
    imageHeight: 6543,
    isFullPageScreenshot: true,
    accentTone: '#D5BC94',
    visualTheme: 'royal-haveli',
  },
];

export const PROJECT_FILTERS: { label: string; group: ProjectFilterGroup }[] = [
  { label: `All Projects (${PROJECTS.length})`, group: 'All' },
  {
    label: `Felix Plaza Events (${PROJECTS.filter((p) => p.filterGroup === 'Event & Campaign').length})`,
    group: 'Event & Campaign',
  },
  {
    label: `Art & Community (${PROJECTS.filter((p) => p.filterGroup === 'Art & Community').length})`,
    group: 'Art & Community',
  },
  {
    label: `Political & Personal (${PROJECTS.filter((p) => p.filterGroup === 'Political & Personal').length})`,
    group: 'Political & Personal',
  },
  {
    label: `Healthcare & E-com (${PROJECTS.filter((p) => p.filterGroup === 'Healthcare & E-com').length})`,
    group: 'Healthcare & E-com',
  },
  {
    label: `Restaurant & Hospitality (${PROJECTS.filter((p) => p.filterGroup === 'Restaurant & Hospitality').length})`,
    group: 'Restaurant & Hospitality',
  },
  {
    label: `Astrology & Spiritual (${PROJECTS.filter((p) => p.filterGroup === 'Astrology & Spiritual').length})`,
    group: 'Astrology & Spiritual',
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
