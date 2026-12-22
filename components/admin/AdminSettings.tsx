'use client';

import { useState } from 'react';
import { Check, Globe, Save } from 'lucide-react';
import type { CmsGlobalSettings } from '@/lib/cms';

interface AdminSettingsProps {
  settings: CmsGlobalSettings;
  onSaveSettings: (settings: CmsGlobalSettings) => Promise<void>;
}

export default function AdminSettings({
  settings,
  onSaveSettings,
}: AdminSettingsProps) {
  const [state, setState] = useState<CmsGlobalSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setSavedSuccess(false);
    await onSaveSettings(state);
    setSaving(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border border-white/10 bg-[#111111] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5B942]">
              <Globe className="h-3.5 w-3.5" />
              <span>Global Settings &amp; SEO</span>
            </div>
            <h1 className="mt-1 font-display text-[22px] font-semibold text-[#F5F5F5]">
              Brand, Contact &amp; Metadata Configuration
            </h1>
            <p className="text-[13px] text-[#A1A1A1]">
              Manage phone, email, social profiles, footer text, and SEO meta tags across the site.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {savedSuccess && (
              <span className="flex items-center gap-1.5 text-[12px] text-emerald-400 font-mono">
                <Check className="h-4 w-4" />
                <span>Settings Saved!</span>
              </span>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-2 bg-[#F5B942] px-5 py-2 text-[13px] font-semibold text-[#0B0B0B] hover:bg-[#F7C966] transition-colors disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save All Settings'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Brand & Contact Channels */}
        <div className="border border-white/10 bg-[#111111] p-6 space-y-4">
          <h2 className="font-display text-[16px] font-semibold text-[#F5F5F5] border-b border-white/10 pb-3">
            Brand Identity &amp; Contact Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] text-[#A1A1A1]">Site Name</label>
              <input
                type="text"
                value={state.siteName}
                onChange={(e) => setState({ ...state, siteName: e.target.value })}
                className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
              />
            </div>
            <div>
              <label className="block text-[12px] text-[#A1A1A1]">Tagline</label>
              <input
                type="text"
                value={state.tagline}
                onChange={(e) => setState({ ...state, tagline: e.target.value })}
                className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] text-[#A1A1A1]">
                Phone Number (Display)
              </label>
              <input
                type="text"
                value={state.phoneDisplay}
                onChange={(e) =>
                  setState({
                    ...state,
                    phoneDisplay: e.target.value,
                    phoneTel: `tel:${e.target.value.replace(/\s+/g, '')}`,
                  })
                }
                className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
              />
            </div>
            <div>
              <label className="block text-[12px] text-[#A1A1A1]">Email Address</label>
              <input
                type="email"
                value={state.email}
                onChange={(e) => setState({ ...state, email: e.target.value })}
                className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] text-[#A1A1A1]">
              Instagram URL
            </label>
            <input
              type="text"
              value={state.instagramUrl}
              onChange={(e) => setState({ ...state, instagramUrl: e.target.value })}
              className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
            />
          </div>

          <div>
            <label className="block text-[12px] text-[#A1A1A1]">
              Facebook URL
            </label>
            <input
              type="text"
              value={state.facebookUrl}
              onChange={(e) => setState({ ...state, facebookUrl: e.target.value })}
              className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
            />
          </div>
        </div>

        {/* SEO Configuration */}
        <div className="border border-white/10 bg-[#111111] p-6 space-y-4">
          <h2 className="font-display text-[16px] font-semibold text-[#F5F5F5] border-b border-white/10 pb-3">
            Search Engine Optimization (SEO)
          </h2>

          <div>
            <label className="block text-[12px] text-[#A1A1A1]">
              Default Page Title
            </label>
            <input
              type="text"
              value={state.seo?.defaultTitle || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  seo: { ...state.seo, defaultTitle: e.target.value },
                })
              }
              className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
            />
          </div>

          <div>
            <label className="block text-[12px] text-[#A1A1A1]">
              Meta Description
            </label>
            <textarea
              rows={3}
              value={state.seo?.defaultDescription || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  seo: { ...state.seo, defaultDescription: e.target.value },
                })
              }
              className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
            />
          </div>

          <div>
            <label className="block text-[12px] text-[#A1A1A1]">
              OpenGraph Preview Image Path
            </label>
            <input
              type="text"
              value={state.seo?.ogImage || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  seo: { ...state.seo, ogImage: e.target.value },
                })
              }
              className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
            />
          </div>

          <div className="pt-2 border-t border-white/10">
            <label className="block text-[12px] text-[#A1A1A1]">
              Footer Description
            </label>
            <textarea
              rows={2}
              value={state.footer?.description || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  footer: { ...state.footer, description: e.target.value },
                })
              }
              className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
