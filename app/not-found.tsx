import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#0B0B0B] text-[#F5F5F5]">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-4 pt-32 pb-20 text-center sm:px-6">
        <span className="font-mono text-xs font-semibold tracking-[0.14em] text-[#F5B942] uppercase">
          404 · Page Not Found
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-[#F5F5F5] sm:text-5xl">
          This Page Does Not Exist
        </h1>
        <p className="mt-4 max-w-md text-base text-[#A1A1A1]">
          The page you are looking for might have been moved or does not exist. Explore our projects or return to the homepage.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex min-h-[46px] items-center gap-2 bg-[#F5B942] px-6 py-2.5 text-sm font-semibold text-[#0B0B0B] transition-colors hover:bg-[#F7C966]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/work"
            className="inline-flex min-h-[46px] items-center gap-2 border border-white/20 px-6 py-2.5 text-sm font-medium text-[#F5F5F5] transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
          >
            <span>View All Projects</span>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
