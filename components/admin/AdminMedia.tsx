'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Check, Copy, ExternalLink, RefreshCw, Search } from 'lucide-react';
import { BTN_SECONDARY } from './AdminPrimitives';

interface MediaItem {
  name: string;
  path: string;
  size: number;
  extension: string;
}

export default function AdminMedia() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const fetchMedia = async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch('/api/admin/media', {
        credentials: 'same-origin',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
        cache: 'no-store',
      });
      const data = await res.json();
      if (data.ok && Array.isArray(data.media)) {
        setMedia(data.media);
      }
    } catch (err) {
      console.warn('[AdminMedia] Failed to fetch media assets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    fetch('/api/admin/media', {
      credentials: 'same-origin',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
      cache: 'no-store',
    })
      .then((r) => r.json())
      .then((d) => {
        if (!ignore && d.ok && Array.isArray(d.media)) {
          setMedia(d.media);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const handleCopy = async (path: string) => {
    await navigator.clipboard.writeText(path);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(null), 2000);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const totalBytes = media.reduce((sum, item) => sum + (item.size || 0), 0);
  const filtered = media.filter((m) =>
    m.name.toLowerCase().includes(query.toLowerCase().trim())
  );

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-7 sm:px-8 sm:py-8">
      <div className="flex flex-col justify-between gap-4 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.025em] text-[#F4F4F6]">
            Media Library
          </h1>
          <p className="mt-1 text-[14px] text-[#9A9AA6]">
            <span className="font-mono tabular-nums text-[#E4E4EA]">{media.length}</span> files
            <span className="mx-1.5 text-[#4E4E5A]">·</span>
            <span className="font-mono tabular-nums text-[#E4E4EA]">{formatSize(totalBytes)}</span> total
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 sm:flex-none sm:w-[230px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#666672]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter files..."
              className="h-9 w-full rounded-[8px] border border-white/[0.1] bg-[#0E0E12] pr-3 pl-8.5 text-[13px] text-[#F4F4F6] placeholder:text-[#666672] focus:border-[#F5B942]/75 focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => fetchMedia(true)}
            className={BTN_SECONDARY}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="rounded-[12px] border border-white/[0.08] bg-[#131317] p-5 sm:p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
        {loading ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-2.5">
                <div className="aspect-[16/10] animate-pulse rounded-[8px] bg-white/[0.05]" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-white/[0.04]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-[13.5px] text-[#7A7A85]">
            No images match &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((item) => (
              <div key={item.path} className="group">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[8px] bg-[#0E0E12]">
                  <Image
                    src={item.path}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    referrerPolicy="no-referrer"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />

                  <div className="absolute inset-0 flex items-end justify-end gap-1.5 bg-gradient-to-t from-black/80 via-transparent to-transparent p-2.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.path)}
                      aria-label={`Copy path for ${item.name}`}
                      className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[6px] bg-[#141419]/90 px-2.5 text-[11.5px] font-medium text-[#F4F4F6] backdrop-blur-sm transition-colors hover:bg-[#F5B942] hover:text-[#0C0C0E]"
                    >
                      {copiedPath === item.path ? (
                        <>
                          <Check className="h-3 w-3" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <a
                      href={item.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${item.name}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#141419]/90 text-[#F4F4F6] backdrop-blur-sm transition-colors hover:bg-white hover:text-[#0C0C0E]"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                <div className="mt-2.5 flex items-baseline justify-between gap-2">
                  <span
                    className="truncate text-[12.5px] font-medium text-[#E4E4EA]"
                    title={item.name}
                  >
                    {item.name}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#7A7A85]">
                    {formatSize(item.size)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
