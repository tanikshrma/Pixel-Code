'use client';

import { useState } from 'react';
import type { CmsGlobalSettings } from '@/lib/cms';
import { BTN_PRIMARY, INPUT_CLASS, LABEL_CLASS } from './AdminPrimitives';

interface AdminSettingsProps {
  settings: CmsGlobalSettings;
  emailDelivery?: { configured: boolean; host: string; port: number } | null;
  onSaveSettings: (settings: CmsGlobalSettings) => Promise<void>;
}

export default function AdminSettings({
  settings,
  emailDelivery,
  onSaveSettings,
}: AdminSettingsProps) {
  const [state, setState] = useState<CmsGlobalSettings>(settings);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSaveSettings(state);
    setSaving(false);
  };

  const previewUrl = (state.siteUrl || 'https://pixelncode-kappa.vercel.app')
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '');

  return (
    <div className="mx-auto max-w-[900px] px-5 py-7 sm:px-8 sm:py-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[#EDEDEF]">
            Settings &amp; SEO
          </h1>
          <p className="mt-1 text-[14px] text-[#8E8E93]">
            Global brand details, contact channels, footer text, and search metadata.
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className={BTN_PRIMARY}
        >
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </div>

      <div className="mt-8 space-y-10">
        {/* Brand Identity */}
        <section className="space-y-4">
          <h2 className="font-display text-[15px] font-semibold text-[#EDEDEF]">
            Brand identity
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-name" className={LABEL_CLASS}>
                Studio name
              </label>
              <input
                id="set-name"
                type="text"
                value={state.siteName}
                onChange={(e) =>
                  setState({ ...state, siteName: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="set-tagline" className={LABEL_CLASS}>
                Tagline
              </label>
              <input
                id="set-tagline"
                type="text"
                value={state.tagline}
                onChange={(e) =>
                  setState({ ...state, tagline: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </section>

        {/* Contact & Social */}
        <section className="border-t border-white/[0.07] pt-9 space-y-4">
          <h2 className="font-display text-[15px] font-semibold text-[#EDEDEF]">
            Contact &amp; social links
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-phone" className={LABEL_CLASS}>
                Phone number
              </label>
              <input
                id="set-phone"
                type="text"
                value={state.phoneDisplay}
                onChange={(e) =>
                  setState({
                    ...state,
                    phoneDisplay: e.target.value,
                    phoneTel: `tel:${e.target.value.replace(/\s+/g, '')}`,
                  })
                }
                className={`${INPUT_CLASS} font-mono tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="set-email" className={LABEL_CLASS}>
                Email address
              </label>
              <input
                id="set-email"
                type="email"
                value={state.email}
                onChange={(e) => setState({ ...state, email: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-ig" className={LABEL_CLASS}>
                Instagram URL
              </label>
              <input
                id="set-ig"
                type="url"
                value={state.instagramUrl}
                onChange={(e) =>
                  setState({ ...state, instagramUrl: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="set-fb" className={LABEL_CLASS}>
                Facebook URL
              </label>
              <input
                id="set-fb"
                type="url"
                value={state.facebookUrl}
                onChange={(e) =>
                  setState({ ...state, facebookUrl: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>

          {emailDelivery ? (
            <div className="flex flex-col gap-1 border-t border-white/[0.06] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-[13px] text-[#A1A1AA]">
                Automated confirmation emails
              </div>
              <div className="text-[12.5px]">
                {emailDelivery.configured ? (
                  <span className="inline-flex items-center gap-2 text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Active via {emailDelivery.host}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-[#F5B942]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#F5B942]" />
                    Not configured — set SMTP_USER &amp; SMTP_PASS in server env
                  </span>
                )}
              </div>
            </div>
          ) : null}
        </section>

        {/* Footer */}
        <section className="border-t border-white/[0.07] pt-9 space-y-4">
          <h2 className="font-display text-[15px] font-semibold text-[#EDEDEF]">
            Footer
          </h2>
          <div>
            <label htmlFor="set-footer-desc" className={LABEL_CLASS}>
              Footer description
            </label>
            <textarea
              id="set-footer-desc"
              rows={2}
              value={state.footer?.description || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  footer: { ...state.footer, description: e.target.value },
                })
              }
              className={`${INPUT_CLASS} resize-y`}
            />
          </div>
          <div>
            <label htmlFor="set-footer-copy" className={LABEL_CLASS}>
              Copyright text
            </label>
            <input
              id="set-footer-copy"
              type="text"
              value={state.footer?.copyright || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  footer: { ...state.footer, copyright: e.target.value },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
        </section>

        {/* SEO + Live Search Preview */}
        <section className="border-t border-white/[0.07] pt-9 space-y-5">
          <h2 className="font-display text-[15px] font-semibold text-[#EDEDEF]">
            Search engine metadata
          </h2>

          <div>
            <label htmlFor="set-seo-title" className={LABEL_CLASS}>
              Default title
            </label>
            <input
              id="set-seo-title"
              type="text"
              value={state.seo?.defaultTitle || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  seo: { ...state.seo, defaultTitle: e.target.value },
                })
              }
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="set-seo-desc" className={LABEL_CLASS}>
              Meta description
            </label>
            <textarea
              id="set-seo-desc"
              rows={3}
              value={state.seo?.defaultDescription || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  seo: { ...state.seo, defaultDescription: e.target.value },
                })
              }
              className={`${INPUT_CLASS} resize-y`}
            />
          </div>

          <div>
            <label htmlFor="set-seo-og" className={LABEL_CLASS}>
              Social share image path
            </label>
            <input
              id="set-seo-og"
              type="text"
              value={state.seo?.ogImage || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  seo: { ...state.seo, ogImage: e.target.value },
                })
              }
              className={`${INPUT_CLASS} font-mono text-[13px]`}
            />
          </div>

          {/* Realistic Search Result Preview */}
          <div className="pt-2">
            <div className="mb-2 text-[12px] text-[#71717A]">
              Search preview
            </div>
            <div className="rounded-[6px] border border-white/[0.08] bg-[#111113] p-5 max-w-xl">
              <div className="text-[12px] text-[#A1A1AA] truncate">
                {previewUrl}
              </div>
              <div className="mt-1 text-[17px] leading-snug font-medium text-[#8AB4F8]">
                {state.seo?.defaultTitle || state.siteName}
              </div>
              <p className="mt-1 text-[13px] leading-[1.5] text-[#9AA0A6] line-clamp-2">
                {state.seo?.defaultDescription ||
                  'Website design and modern frontend development studio.'}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
