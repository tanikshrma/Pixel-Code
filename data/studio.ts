export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Discover',
    description: 'Understanding your business, goals, and audience.',
  },
  {
    number: '02',
    title: 'Design',
    description: 'Creating a thoughtful visual direction and website structure.',
  },
  {
    number: '03',
    title: 'Develop',
    description: 'Turning designs into responsive, functional websites.',
  },
  {
    number: '04',
    title: 'Launch',
    description: 'Testing, refining, and delivering the final website.',
  },
];

export interface WhyPoint {
  number: string;
  title: string;
  description: string;
}

export const WHY_WORK_WITH_US: WhyPoint[] = [
  {
    number: '01',
    title: 'Design That Makes Sense',
    description:
      'Every visual decision serves clarity, navigation, and the story your business needs to tell.',
  },
  {
    number: '02',
    title: 'Built Around Your Business',
    description:
      'No cookie-cutter agency templates. Layouts and structure are shaped around your real goals and audience.',
  },
  {
    number: '03',
    title: 'Responsive Across Devices',
    description:
      'Tested thoughtfully from compact mobile screens up to wide studio monitors so every visitor gets a smooth experience.',
  },
  {
    number: '04',
    title: 'Focused on Quality & Performance',
    description:
      'Clean code, optimized assets, and careful polish before anything goes live.',
  },
];

export interface CommitmentItem {
  number: string;
  title: string;
  description: string;
  highlight: string;
}

export const FREELANCE_COMMITMENTS: CommitmentItem[] = [
  {
    number: '01',
    title: 'Direct One-on-One Work',
    description:
      'You speak directly with the person designing and coding your website—no account managers, no delays, and clear updates at every stage.',
    highlight: 'Zero Middlemen',
  },
  {
    number: '02',
    title: 'Upfront Scope & Pricing',
    description:
      'Before anything starts, we agree on pages, features, timeline, and budget in writing so there are no surprises later.',
    highlight: 'Transparent Process',
  },
  {
    number: '03',
    title: 'Live Work You Can Inspect',
    description:
      'Instead of empty promises, judge the craft directly—browse live websites across events, e-commerce, hospitality, and community brands.',
    highlight: 'Proof Over Promises',
  },
  {
    number: '04',
    title: 'Post-Launch Support',
    description:
      'After your site goes live, you get thorough mobile and desktop checks plus support for small fixes and smooth handover.',
    highlight: 'Reliable Handover',
  },
];
