interface BrandMarkProps {
  size?: 'sm' | 'md';
  showTagline?: boolean;
}

export default function BrandMark({
  size = 'md',
  showTagline = false,
}: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      <span
        aria-hidden="true"
        className={`relative inline-flex items-center justify-center border border-white/15 bg-[#111111] font-display font-bold tracking-tighter text-[#F5F5F5] ${
          size === 'sm' ? 'h-8 w-8 text-xs' : 'h-9 w-9 text-[13px]'
        }`}
      >
        <span>P</span>
        <span className="text-[#F5B942]">C</span>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-semibold tracking-tight text-[#F5F5F5] ${
            size === 'sm' ? 'text-[15px]' : 'text-[16px]'
          }`}
        >
          Pixel <span className="text-[#F5B942]">&amp;</span> Code
        </span>
        {showTagline ? (
          <span className="mt-1 text-[11px] font-normal tracking-wide text-[#A1A1A1]">
            Think it. Design it. Build it.
          </span>
        ) : null}
      </span>
    </span>
  );
}
