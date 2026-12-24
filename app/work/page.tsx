import type { Metadata } from 'next';
import { getPublishedProjects } from '@/lib/public-projects';
import Navbar from '@/components/Navbar';
import PageHeader from '@/components/PageHeader';
import SelectedWork from '@/components/SelectedWork';
import CtaBanner from '@/components/CtaBanner';
import Footer from '@/components/Footer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Selected Work — Pixel & Code',
  description:
    'Explore all 13 live website projects designed and developed by Tanik Sharma under Pixel & Code across event campaigns, healthcare e-commerce, art communities, civic branding, and hospitality.',
  alternates: {
    canonical: '/work',
  },
  openGraph: {
    title: 'Selected Work — Pixel & Code',
    description:
      'Explore all 13 live website projects designed and developed by Tanik Sharma under Pixel & Code across event campaigns, healthcare e-commerce, art communities, civic branding, and hospitality.',
    url: '/work',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Selected Work — Pixel & Code',
    description:
      'Explore all 13 live website projects designed and developed by Tanik Sharma under Pixel & Code across event campaigns, healthcare e-commerce, art communities, civic branding, and hospitality.',
  },
};

export default async function WorkPage() {
  const projects = await getPublishedProjects();
  const categoriesCount = new Set(projects.map((p) => p.filterGroup)).size;
  const liveCount = projects.filter((p) => Boolean(p.liveUrl)).length;

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5]">
      <Navbar />
      <main>
        <PageHeader
          eyebrow="Portfolio"
          title="Built for Real Brands,"
          accent="Live on the Web."
          description="Browse my portfolio of websites designed and developed personally under Pixel & Code. Filter by category, open quick previews, read case studies, or jump straight to each live site."
          meta={[
            { label: 'Projects Shipped', value: `${projects.length}` },
            { label: 'Live Deployments', value: `${liveCount}` },
            { label: 'Industries Covered', value: `${categoriesCount}` },
            { label: 'Mobile Responsive', value: '100%' },
          ]}
          action={{ label: 'Start Your Project', href: '/contact' }}
        />
        <SelectedWork
          showHeaderLink={false}
          sectionId="all-projects"
          initialProjects={projects}
        />
        <CtaBanner
          eyebrow="Your Project Next"
          heading="Like what you see? Let's build"
          accentWord="yours."
          description="Share your goals and references—I will propose a clear design direction, timeline, and budget tailored to your project."
          primaryLabel="Request a Quote"
          primaryHref="/contact"
        />
      </main>
      <Footer />
    </div>
  );
}
