'use client';

import { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import type { CmsGlobalSettings } from '@/lib/cms';
import {
  normalizeGlobalSettings,
  validateGlobalSettings,
} from '@/lib/settings-schema';
import {
  BTN_PRIMARY,
  INPUT_CLASS,
  LABEL_CLASS,
  SURFACE_CLASS,
} from './AdminPrimitives';

export interface SaveSettingsResult {
  ok: boolean;
  error?: string;
  message?: string;
}

interface AdminSettingsProps {
  settings: CmsGlobalSettings;
  emailDelivery?: { configured: boolean; host: string; port: number } | null;
  onSaveSettings: (
    settings: CmsGlobalSettings
  ) => Promise<SaveSettingsResult | void>;
}

export default function AdminSettings({
  settings,
  emailDelivery,
  onSaveSettings,
}: AdminSettingsProps) {
  const [state, setState] = useState<CmsGlobalSettings>(() =>
    normalizeGlobalSettings(settings)
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleSave = async () => {
    const normalized = normalizeGlobalSettings(state, settings);
    const validation = validateGlobalSettings(normalized);
    if (!validation.ok) {
      setFeedback({ tone: 'error', text: validation.error });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      const result = await onSaveSettings(normalized);
      if (result && !result.ok) {
        setFeedback({
          tone: 'error',
          text: result.error || 'Failed to save settings.',
        });
      } else if (result && result.ok) {
        setState(normalized);
        setFeedback({
          tone: 'success',
          text: result.message || 'Settings saved.',
        });
      }
    } catch (err) {
      setFeedback({
        tone: 'error',
        text:
          err instanceof Error && err.message
            ? err.message
            : 'Unexpected error while saving settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  const previewUrl = (state.siteUrl || 'https://pixelncode-kappa.vercel.app')
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '');

  return (
    <div className="mx-auto max-w-[960px] px-5 py-7 sm:px-8 sm:py-8">
      <div className="flex flex-col justify-between gap-4 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.025em] text-[#F4F4F6]">
            Settings &amp; SEO
          </h1>
          <p className="mt-1 text-[14px] text-[#9A9AA6]">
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

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          className={`mb-6 flex items-start gap-2.5 rounded-[10px] border px-4 py-3 text-[13px] ${
            feedback.tone === 'error'
              ? 'border-rose-500/35 bg-rose-500/10 text-rose-200'
              : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
          }`}
        >
          {feedback.tone === 'error' ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          )}
          <span className="leading-snug">{feedback.text}</span>
        </div>
      ) : null}

      <div className="space-y-6">
        {/* Brand Identity */}
        <section className={`${SURFACE_CLASS} space-y-4 p-6`}>
          <h2 className="font-display text-[15px] font-semibold text-[#F4F4F6]">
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
        <section className={`${SURFACE_CLASS} space-y-4 p-6`}>
          <h2 className="font-display text-[15px] font-semibold text-[#F4F4F6]">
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
            <div className="flex flex-col gap-1.5 border-t border-white/[0.07] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-[13px] text-[#9A9AA6]">
                Automated confirmation emails
              </div>
              <div className="text-[12.5px]">
                {emailDelivery.configured ? (
                  <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-emerald-400/12 px-2.5 py-1 font-medium text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Active via {emailDelivery.host}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#F5B942]/12 px-2.5 py-1 font-medium text-[#F5B942]">
                    <AlertCircle className="h-3.5 w-3.5" />
                    Not configured — set SMTP_USER &amp; SMTP_PASS in server env
                  </span>
                )}
              </div>
            </div>
          ) : null}
        </section>

        {/* Footer */}
        <section className={`${SURFACE_CLASS} space-y-4 p-6`}>
          <h2 className="font-display text-[15px] font-semibold text-[#F4F4F6]">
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
        <section className={`${SURFACE_CLASS} space-y-5 p-6`}>
          <h2 className="font-display text-[15px] font-semibold text-[#F4F4F6]">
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

          <div className="pt-2">
            <div className="mb-2 text-[12px] font-medium text-[#7A7A85]">
              Google search preview
            </div>
            <div className="max-w-xl rounded-[10px] bg-[#0E0E12] p-5">
              <div className="truncate text-[12px] text-[#9A9AA6]">
                {previewUrl}
              </div>
              <div className="mt-1 text-[17px] leading-snug font-medium text-[#8AB4F8]">
                {state.seo?.defaultTitle || state.siteName}
              </div>
              <p className="mt-1 line-clamp-2 text-[13px] leading-[1.5] text-[#9AA0A6]">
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
