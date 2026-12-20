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

export interface TestimonialItem {
  id: string;
  quote: string;
  authorLabel: string;
  roleLabel: string;
  projectLabel: string;
  isPlaceholder: boolean;
}

/**
 * Editable placeholder entries.
 * Replace these with verified client quotes, names, and roles once collected.
 */
export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'slot-1',
    quote:
      'Replace this editable slot with a genuine quote describing the design process, communication, and final website outcome from your client.',
    authorLabel: 'Client Name (Editable Placeholder)',
    roleLabel: 'Founder / Owner · Company Name',
    projectLabel: 'Website Design & Development',
    isPlaceholder: true,
  },
  {
    id: 'slot-2',
    quote:
      'Add verified feedback from a completed e-commerce or hospitality project here once your client approves publication.',
    authorLabel: 'Client Name (Editable Placeholder)',
    roleLabel: 'Role · Business Name',
    projectLabel: 'E-commerce / Brand Website',
    isPlaceholder: true,
  },
  {
    id: 'slot-3',
    quote:
      'Use this slot to share an authentic remark on responsiveness, attention to detail, or launch support from a past engagement.',
    authorLabel: 'Client Name (Editable Placeholder)',
    roleLabel: 'Role · Organization',
    projectLabel: 'Website Redesign',
    isPlaceholder: true,
  },
];
