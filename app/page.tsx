import { getPublishedProjects } from '@/lib/public-projects';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Services from '@/components/Services';
import FeaturedWork from '@/components/FeaturedWork';
import WhyWorkWithUs from '@/components/WhyWorkWithUs';
import ClientCommitments from '@/components/ClientCommitments';
import CtaBanner from '@/components/CtaBanner';
import Footer from '@/components/Footer';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const projects = await getPublishedProjects();

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5]">
      <Navbar />
      <main>
        <Hero />
        <About />
        <Services />
        <FeaturedWork initialProjects={projects} />
        <WhyWorkWithUs />
        <ClientCommitments />
        <CtaBanner
          eyebrow="Let's Work Together"
          heading="Have a website idea ready to"
          accentWord="bring to life?"
          description="Whether you need a brand website, an event campaign page, or an online store, I personally design and build websites made to last."
          primaryLabel="Start a Conversation"
          primaryHref="/contact"
          surface="canvas"
        />
      </main>
      <Footer />
    </div>
  );
}
