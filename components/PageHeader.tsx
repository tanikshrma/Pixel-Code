import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Reveal from '@/components/Reveal';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  accent?: string;
  description: string;
  meta?: { label: string; value: string }[];
  action?: { label: string; href: string };
}

export default function PageHeader({
  eyebrow,
  title,
  accent,
  description,
  meta,
  action,
}: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#0B0B0B] pt-32 pb-16 lg:pt-36 lg:pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F5B942]/30 to-transparent"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="mb-5 flex items-center gap-3 text-[12px] font-medium tracking-[0.14em] text-[#A1A1A1] uppercase">
                <span className="h-px w-8 bg-[#F5B942]" aria-hidden="true" />
                <span>{eyebrow}</span>
              </div>
              <h1 className="font-display text-[clamp(2.35rem,4.8vw,4rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[#F5F5F5]">
                {title}
                {accent ? (
                  <>
                    {' '}
                    <span className="text-[#F5B942]">{accent}</span>
                  </>
                ) : null}
              </h1>
              <p className="mt-5 max-w-2xl text-[16px] leading-[1.7] text-[#B3B3B3] sm:text-[17px]">
                {description}
              </p>
            </div>

            {action ? (
              <Link
                href={action.href}
                className="inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2.5 bg-[#F5B942] px-6 py-3 text-[14px] font-semibold text-[#0B0B0B] whitespace-nowrap transition-colors hover:bg-[#F7C966] sm:w-fit"
              >
                <span>{action.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>

          {meta && meta.length > 0 ? (
            <div className="mt-12 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 sm:grid-cols-3 lg:grid-cols-4">
              {meta.map((item) => (
                <div key={item.label}>
                  <p className="font-display text-2xl font-semibold tracking-tight text-[#F5F5F5] tabular-nums sm:text-3xl">
                    {item.value}
                  </p>
                  <p className="mt-1 text-[12.5px] text-[#A1A1A1]">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
