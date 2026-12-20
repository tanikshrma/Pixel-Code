import type { Metadata } from 'next';
import { PROJECTS } from '@/data/projects';
import Navbar from '@/components/Navbar';
import PageHeader from '@/components/PageHeader';
import SelectedWork from '@/components/SelectedWork';
import CtaBanner from '@/components/CtaBanner';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Our Work — Pixel & Code',
  description:
    'Explore all 13 real client website projects by Pixel & Code across event campaigns, healthcare e-commerce, art communities, political branding, astrology, and hospitality.',
  alternates: {
    canonical: '/work',
  },
  openGraph: {
    title: 'Our Work — Pixel & Code',
    description:
      'Explore all 13 real client website projects by Pixel & Code across event campaigns, healthcare e-commerce, art communities, political branding, astrology, and hospitality.',
    url: '/work',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Our Work — Pixel & Code',
    description:
      'Explore all 13 real client website projects by Pixel & Code across event campaigns, healthcare e-commerce, art communities, political branding, astrology, and hospitality.',
  },
};

export default function WorkPage() {
  const categoriesCount = new Set(PROJECTS.map((p) => p.filterGroup)).size;
  const liveCount = PROJECTS.filter((p) => Boolean(p.liveUrl)).length;

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5]">
      <Navbar />
      <main>
        <PageHeader
          eyebrow="Our Work"
          title="Built for Real Brands,"
          accent="Live on the Web."
          description="Browse our full portfolio of websites designed and developed by Pixel & Code. Filter by category, open quick previews, read case studies, or jump straight to each live site."
          meta={[
            { label: 'Projects Shipped', value: `${PROJECTS.length}` },
            { label: 'Live Deployments', value: `${liveCount}` },
            { label: 'Industries Covered', value: `${categoriesCount}` },
            { label: 'Mobile Responsive', value: '100%' },
          ]}
          action={{ label: 'Start Your Project', href: '/contact' }}
        />
        <SelectedWork showHeaderLink={false} sectionId="all-projects" />
        <CtaBanner
          eyebrow="Your Project Next"
          heading="Like what you see? Let's build"
          accentWord="yours."
          description="Share your goals and references—we will propose a clear design direction, timeline, and budget tailored to your business."
          primaryLabel="Request a Quote"
          primaryHref="/contact"
        />
      </main>
      <Footer />
    </div>
  );
}
