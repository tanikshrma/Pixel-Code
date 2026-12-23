const OUTER_BUBBLE_PATH =
  'M12 2.2A9.6 9.6 0 0 1 21.6 11.8A9.6 9.6 0 0 1 12 21.4A9.6 9.6 0 0 1 7.45 20.25L2.4 21.55L3.7 16.6A9.6 9.6 0 0 1 12 2.2Z';

const INNER_BUBBLE_PATH =
  'M12 3.85A7.95 7.95 0 0 1 19.95 11.8A7.95 7.95 0 0 1 12 19.75A7.95 7.95 0 0 1 8.15 18.75L4.7 19.65L5.6 16.2A7.95 7.95 0 0 1 12 3.85Z';

const HANDSET_PATH =
  'M16.45 13.95c-.24-.12-1.44-.71-1.66-.79-.22-.08-.39-.12-.55.12-.16.24-.62.79-.76.95-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2-.72-.64-1.21-1.44-1.35-1.68-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.31-.74-1.79-.2-.47-.4-.41-.55-.42l-.47-.01c-.16 0-.42.06-.64.3-.22.24-.85.83-.85 2.02s.87 2.35.99 2.51c.12.16 1.71 2.62 4.15 3.67.58.25 1.03.4 1.38.51.58.18 1.11.16 1.53.1.47-.07 1.44-.59 1.64-1.15.2-.56.2-1.05.14-1.15-.06-.1-.22-.16-.46-.28Z';

interface WhatsAppIconProps {
  className?: string;
  variant?: 'mono' | 'original';
}

export default function WhatsAppIcon({
  className = 'h-4 w-4',
  variant = 'mono',
}: WhatsAppIconProps) {
  if (variant === 'original') {
    return (
      <svg
        viewBox="0 0 40 40"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="wa-official-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#61FD7D" />
            <stop offset="100%" stopColor="#25D366" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="20" fill="url(#wa-official-bg)" />
        <g transform="translate(4.4 4.4) scale(1.3)">
          <path
            d={OUTER_BUBBLE_PATH}
            fill="#FFFFFF"
            stroke="#FFFFFF"
            strokeWidth="0.4"
            strokeLinejoin="round"
          />
          <path d={INNER_BUBBLE_PATH} fill="url(#wa-official-bg)" />
          <path d={HANDSET_PATH} fill="#FFFFFF" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d={`${OUTER_BUBBLE_PATH} ${INNER_BUBBLE_PATH}`}
      />
      <path d={HANDSET_PATH} />
    </svg>
  );
}
