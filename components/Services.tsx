import Link from 'next/link';
import {
  ArrowRight,
  Code2,
  Layers,
  Monitor,
  RefreshCw,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { SERVICES, type ServiceItem } from '@/data/services';
import Reveal from '@/components/Reveal';

function ServiceIcon({ iconKey }: { iconKey: ServiceItem['iconKey'] }) {
  const props = {
    className: 'h-5 w-5 text-[#F5B942]',
    strokeWidth: 1.5,
    'aria-hidden': true as const,
  };
  switch (iconKey) {
    case 'monitor':
      return <Monitor {...props} />;
    case 'code':
      return <Code2 {...props} />;
    case 'layers':
      return <Layers {...props} />;
    case 'shopping-bag':
      return <ShoppingBag {...props} />;
    case 'zap':
      return <Zap {...props} />;
    case 'refresh':
      return <RefreshCw {...props} />;
  }
}

export default function Services() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="border-t border-white/10 bg-[#111111] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Editorial Intro */}
          <Reveal className="lg:col-span-4">
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="mb-4 flex items-center gap-3 text-[12px] font-medium tracking-[0.12em] text-[#A1A1A1] uppercase">
                  <span className="h-px w-6 bg-[#F5B942]" aria-hidden="true" />
                  <span>Services</span>
                </div>
                <h2
                  id="services-heading"
                  className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-[#F5F5F5]"
                >
                  What We Create
                </h2>
                <p className="mt-5 max-w-sm text-[15.5px] leading-[1.68] text-[#A1A1A1]">
                  From the first idea to the final launch, we build websites
                  that work beautifully.
                </p>
              </div>

              <div className="mt-8 lg:mt-12">
                <Link
                  href="#contact"
                  className="inline-flex items-center gap-2 border-b border-[#F5B942]/60 pb-1.5 text-[14px] font-medium text-[#F5F5F5] whitespace-nowrap transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
                >
                  <span>Discuss Your Scope</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Right 3x2 Hairline Service Grid */}
          <div className="grid grid-cols-1 border-t border-l border-white/10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
            {SERVICES.map((service, idx) => (
              <Reveal
                key={service.number}
                delay={idx * 0.05}
                className="h-full"
              >
                <div className="group flex h-full flex-col justify-between border-r border-b border-white/10 bg-[#111111] p-7 transition-colors duration-300 hover:bg-[#161616]">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <ServiceIcon iconKey={service.iconKey} />
                      <span className="font-mono text-[12px] text-[#7A7A7A] tabular-nums transition-colors group-hover:text-[#F5B942]">
                        {service.number}
                      </span>
                    </div>

                    <h3 className="mt-7 font-display text-[18px] font-semibold tracking-tight text-[#F5F5F5]">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-[1.65] text-[#A1A1A1]">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-8 h-px w-8 bg-white/15 transition-all duration-300 group-hover:w-14 group-hover:bg-[#F5B942]" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
