import Image from 'next/image';

interface BrandMarkProps {
  size?: 'sm' | 'md';
  showTagline?: boolean;
}

export default function BrandMark({
  size = 'md',
  showTagline = false,
}: BrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <Image
        src="/images/logo-transparent.png"
        alt="Pixel & Code logo"
        width={512}
        height={583}
        priority={size === 'sm'}
        referrerPolicy="no-referrer"
        className={`w-auto shrink-0 object-contain ${
          size === 'sm' ? 'h-9' : 'h-11'
        }`}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-semibold tracking-tight text-[#F5F5F5] ${
            size === 'sm' ? 'text-[15.5px]' : 'text-[17px]'
          }`}
        >
          Pixel <span className="text-[#F5B942]">&amp;</span> Code
        </span>
        {showTagline ? (
          <span
            className={`font-normal tracking-wide text-[#A1A1A1] ${
              size === 'sm' ? 'mt-1 text-[10px]' : 'mt-1.5 text-[11.5px]'
            }`}
          >
            Think it. Design it. Build it.
          </span>
        ) : null}
      </span>
    </span>
  );
}
