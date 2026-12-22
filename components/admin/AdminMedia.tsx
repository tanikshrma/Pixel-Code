'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Check, Copy, ExternalLink, ImageIcon, RefreshCw } from 'lucide-react';

interface MediaItem {
  name: string;
  path: string;
  size: number;
  extension: string;
}

export default function AdminMedia() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const fetchMedia = async (showLoading = false) => {
    if (showLoading) setLoading(true);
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
    async function load() {
      try {
        const res = await fetch('/api/admin/media');
        const data = await res.json();
        if (!ignore && data.ok && Array.isArray(data.media)) {
          setMedia(data.media);
        }
      } catch (err) {
        console.warn('[AdminMedia] Failed to fetch media assets:', err);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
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
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border border-white/10 bg-[#111111] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5B942]">
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Media Assets Library</span>
            </div>
            <h1 className="mt-1 font-display text-[22px] font-semibold text-[#F5F5F5]">
              Project Screenshots &amp; Studio Media ({media.length})
            </h1>
            <p className="text-[13px] text-[#A1A1A1]">
              Browse available images, preview dimensions, and copy asset paths for portfolio projects.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchMedia(true)}
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-2 border border-white/20 bg-[#0B0B0B] px-4 py-2 text-[13px] font-medium text-[#F5F5F5] hover:border-[#F5B942] hover:text-[#F5B942] transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Media</span>
          </button>
        </div>
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="p-12 text-center text-[13px] text-[#7A7A7A]">
          Scanning media directory...
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {media.map((item) => (
            <div
              key={item.path}
              className="border border-white/10 bg-[#111111] overflow-hidden flex flex-col justify-between group hover:border-[#F5B942]/50 transition-colors"
            >
              <div className="relative aspect-video bg-[#0B0B0B] overflow-hidden">
                <Image
                  src={item.path}
                  alt={item.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 20vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="p-3">
                <div
                  className="text-[12px] font-medium text-[#F5F5F5] truncate"
                  title={item.name}
                >
                  {item.name}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] font-mono text-[#7A7A7A]">
                  <span className="uppercase">{item.extension.replace('.', '')}</span>
                  <span>{formatSize(item.size)}</span>
                </div>

                <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.path)}
                    className="inline-flex items-center gap-1 text-[11.5px] text-[#A1A1A1] hover:text-[#F5B942] cursor-pointer"
                  >
                    {copiedPath === item.path ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy Path</span>
                      </>
                    )}
                  </button>

                  <a
                    href={item.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#7A7A7A] hover:text-[#F5F5F5]"
                    title="Open full image"
                  >
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
