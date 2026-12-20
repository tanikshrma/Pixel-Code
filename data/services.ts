export interface ServiceItem {
  number: string;
  title: string;
  description: string;
  iconKey:
    | 'monitor'
    | 'code'
    | 'layers'
    | 'shopping-bag'
    | 'zap'
    | 'refresh';
}

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'Website Design',
    description: 'Modern, intuitive, and visually engaging website experiences.',
    iconKey: 'monitor',
  },
  {
    number: '02',
    title: 'Website Development',
    description:
      'Responsive, fast, and functional websites built with modern technologies.',
    iconKey: 'code',
  },
  {
    number: '03',
    title: 'WordPress Development',
    description: 'Flexible and easy-to-manage WordPress websites.',
    iconKey: 'layers',
  },
  {
    number: '04',
    title: 'E-commerce Solutions',
    description: 'Online stores designed to create smooth shopping experiences.',
    iconKey: 'shopping-bag',
  },
  {
    number: '05',
    title: 'Landing Page Design',
    description: 'Conversion-focused landing pages for businesses and campaigns.',
    iconKey: 'zap',
  },
  {
    number: '06',
    title: 'Website Redesign',
    description: 'Transform outdated websites into modern digital experiences.',
    iconKey: 'refresh',
  },
];
