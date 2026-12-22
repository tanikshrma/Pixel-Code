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
      const res = await fetch('/api/admin/media');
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
    fetch('/api/admin/media')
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
    <div className="mx-auto max-w-[1200px] px-5 py-7 sm:px-8 sm:py-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#EDEDEF]">
            Media Library
          </h1>
          <p className="mt-1 text-[14px] text-[#8E8E93]">
            <span className="font-mono tabular-nums">{media.length}</span> files
            <span className="mx-1.5 text-[#5E5E66]">·</span>
            <span className="font-mono tabular-nums">{formatSize(totalBytes)}</span> total
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 sm:flex-none sm:w-[220px]">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#5E5E66]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter files..."
              className="h-9 w-full rounded-[6px] border border-white/[0.09] bg-[#0F0F11] pr-3 pl-8 text-[13px] text-[#EDEDEF] placeholder:text-[#5E5E66] focus:border-[#F5B942]/70 focus:outline-none"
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

      {/* Gallery */}
      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-2.5">
              <div className="aspect-[16/10] animate-pulse rounded-[6px] bg-white/[0.04]" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-white/[0.04]" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-[13.5px] text-[#5E5E66]">
          No images match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => (
            <div key={item.path} className="group">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[6px] border border-white/[0.07] bg-[#141416]">
                <Image
                  src={item.path}
                  alt={item.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />

                <div className="absolute inset-0 flex items-end justify-end gap-1.5 bg-gradient-to-t from-black/75 via-transparent to-transparent p-2.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.path)}
                    aria-label={`Copy path for ${item.name}`}
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[5px] bg-[#111113]/90 px-2 text-[11.5px] font-medium text-[#EDEDEF] backdrop-blur-sm transition-colors hover:bg-[#F5B942] hover:text-[#0A0A0B]"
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
                    className="inline-flex h-7 w-7 items-center justify-center rounded-[5px] bg-[#111113]/90 text-[#EDEDEF] backdrop-blur-sm transition-colors hover:bg-white hover:text-[#0A0A0B]"
                  >
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <span
                  className="truncate text-[12.5px] font-medium text-[#D4D4D8]"
                  title={item.name}
                >
                  {item.name}
                </span>
                <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#5E5E66]">
                  {formatSize(item.size)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
