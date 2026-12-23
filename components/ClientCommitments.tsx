import Link from 'next/link';
import { ArrowRight, CheckCircle2, Eye, MessageSquare, ShieldCheck } from 'lucide-react';
import { FREELANCE_COMMITMENTS } from '@/data/studio';
import Reveal from '@/components/Reveal';

const COMMITMENT_ICONS = [MessageSquare, ShieldCheck, Eye, CheckCircle2];

export default function ClientCommitments() {
  return (
    <section
      aria-labelledby="commitments-heading"
      className="border-t border-white/10 bg-[#111111] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-4 flex items-center gap-3 text-[12px] font-medium tracking-[0.12em] text-[#A1A1A1] uppercase">
                <span className="h-px w-6 bg-[#F5B942]" aria-hidden="true" />
                <span>How I Earn Trust</span>
              </div>
              <h2
                id="commitments-heading"
                className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-[#F5F5F5]"
              >
                Real Standards, <span className="text-[#F5B942]">Not Fake Reviews.</span>
              </h2>
              <p className="mt-4 max-w-xl text-[15.5px] leading-[1.7] text-[#A1A1A1]">
                I believe trust is built through clear 1-on-1 communication,
                live work you can click through, and delivering personally on
                every promise.
              </p>
            </div>

            <Link
              href="/work"
              className="inline-flex w-fit items-center gap-2 border-b border-[#F5B942]/60 pb-1.5 text-[14px] font-medium text-[#F5F5F5] whitespace-nowrap transition-colors hover:border-[#F5B942] hover:text-[#F5B942]"
            >
              <span>Inspect Live Projects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FREELANCE_COMMITMENTS.map((item, idx) => {
            const Icon = COMMITMENT_ICONS[idx % COMMITMENT_ICONS.length];
            return (
              <Reveal key={item.number} delay={idx * 0.05} className="h-full">
                <div className="flex h-full flex-col justify-between border border-white/10 bg-[#0B0B0B] p-6 transition-colors duration-200 hover:border-[#F5B942]/40">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex h-10 w-10 items-center justify-center border border-[#F5B942]/35 bg-[#111111]">
                        <Icon
                          className="h-4 w-4 text-[#F5B942]"
                          strokeWidth={1.7}
                          aria-hidden="true"
                        />
                      </div>
                      <span className="font-mono text-[11px] tracking-[0.08em] text-[#7A7A7A] uppercase tabular-nums">
                        {item.highlight}
                      </span>
                    </div>

                    <h3 className="mt-6 font-display text-[18px] font-semibold tracking-tight text-[#F5F5F5]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-[1.68] text-[#A1A1A1]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-7 h-px w-8 bg-[#F5B942]/45" />
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
