import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import SelectedWork from '@/components/SelectedWork';
import Services from '@/components/Services';
import About from '@/components/About';
import Process from '@/components/Process';
import WhyWorkWithUs from '@/components/WhyWorkWithUs';
import Testimonials from '@/components/Testimonials';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5]">
      <Navbar />
      <main>
        <Hero />
        <SelectedWork />
        <Services />
        <About />
        <Process />
        <WhyWorkWithUs />
        <Testimonials />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
