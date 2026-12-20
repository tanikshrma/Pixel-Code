import { WHY_WORK_WITH_US } from '@/data/studio';
import Reveal from '@/components/Reveal';

export default function WhyWorkWithUs() {
  return (
    <section
      aria-labelledby="why-heading"
      className="border-t border-white/10 bg-[#0B0B0B] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <div className="mb-4 flex items-center gap-3 text-[12px] font-medium tracking-[0.12em] text-[#A1A1A1] uppercase">
              <span className="h-px w-6 bg-[#F5B942]" aria-hidden="true" />
              <span>Why Work With Us</span>
            </div>
            <h2
              id="why-heading"
              className="font-display text-[clamp(1.85rem,3vw,2.65rem)] leading-[1.12] font-semibold tracking-[-0.025em] text-[#F5F5F5]"
            >
              Thoughtful Craft Over Quick Templates.
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
            {WHY_WORK_WITH_US.map((item, idx) => (
              <Reveal key={item.number} delay={idx * 0.06}>
                <div className="border-t border-white/12 pt-5">
                  <span className="font-mono text-[12px] text-[#F5B942] tabular-nums">
                    {item.number}
                  </span>
                  <h3 className="mt-2.5 font-display text-[19px] font-semibold tracking-tight text-[#F5F5F5]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-[1.68] text-[#A1A1A1]">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
