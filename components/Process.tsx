import { PROCESS_STEPS } from '@/data/studio';
import Reveal from '@/components/Reveal';

export default function Process() {
  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="border-t border-white/10 bg-[#111111] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-3 text-[12px] font-medium tracking-[0.12em] text-[#A1A1A1] uppercase">
              <span className="h-px w-6 bg-[#F5B942]" aria-hidden="true" />
              <span>Our Process</span>
            </div>
            <h2
              id="process-heading"
              className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-[#F5F5F5]"
            >
              From Idea to Launch
            </h2>
            <p className="mt-4 max-w-lg text-[15.5px] leading-[1.68] text-[#A1A1A1]">
              A calm, transparent four-step workflow so you always know what
              comes next.
            </p>
          </div>
        </Reveal>

        {/* Horizontal Timeline */}
        <div className="relative mt-14">
          {/* Connecting desktop hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[27px] right-0 left-0 hidden h-px bg-white/12 lg:block"
          />

          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {PROCESS_STEPS.map((step, idx) => (
              <Reveal key={step.number} delay={idx * 0.08}>
                <div className="relative flex flex-col">
                  <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-[#F5B942]/55 bg-[#111111] font-mono text-[14px] font-medium text-[#F5B942] tabular-nums">
                    {step.number}
                  </div>
                  <h3 className="mt-6 font-display text-xl font-semibold tracking-tight text-[#F5F5F5]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 max-w-[260px] text-[14.5px] leading-[1.65] text-[#A1A1A1]">
                    {step.description}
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
