'use client';

import { useState } from 'react';
import { Check, Save, Sliders } from 'lucide-react';
import type { CmsPages } from '@/lib/cms';

interface AdminPagesProps {
  pages: CmsPages;
  onSavePages: (pages: CmsPages) => Promise<void>;
}

export default function AdminPages({ pages, onSavePages }: AdminPagesProps) {
  const [activeSubTab, setActiveSubTab] = useState<'home' | 'about' | 'contact'>('home');
  const [state, setState] = useState<CmsPages>(pages);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setSavedSuccess(false);
    await onSavePages(state);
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
              <Sliders className="h-3.5 w-3.5" />
              <span>Page Content Editor</span>
            </div>
            <h1 className="mt-1 font-display text-[22px] font-semibold text-[#F5F5F5]">
              Website Copy &amp; Section Visibility
            </h1>
            <p className="text-[13px] text-[#A1A1A1]">
              Edit hero headlines, company mission, stats, and visibility toggles across public pages.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {savedSuccess && (
              <span className="flex items-center gap-1.5 text-[12px] text-emerald-400 font-mono">
                <Check className="h-4 w-4" />
                <span>Saved to CMS!</span>
              </span>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex cursor-pointer items-center gap-2 bg-[#F5B942] px-5 py-2 text-[13px] font-semibold text-[#0B0B0B] hover:bg-[#F7C966] transition-colors disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-3">
        {(['home', 'about', 'contact'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveSubTab(tab)}
            className={`px-4 py-2 text-[13px] font-medium border uppercase tracking-wider font-mono transition-colors cursor-pointer ${
              activeSubTab === tab
                ? 'border-[#F5B942] bg-[#161616] text-[#F5B942]'
                : 'border-white/10 bg-[#111111] text-[#A1A1A1] hover:text-[#F5F5F5]'
            }`}
          >
            {tab === 'home'
              ? 'Home Page (/)'
              : tab === 'about'
              ? 'About Page (/about)'
              : 'Contact Page (/contact)'}
          </button>
        ))}
      </div>

      {/* Home Editor */}
      {activeSubTab === 'home' && (
        <div className="space-y-6">
          <div className="border border-white/10 bg-[#111111] p-6 space-y-4">
            <h2 className="font-display text-[16px] font-semibold text-[#F5F5F5] border-b border-white/10 pb-3">
              Home Hero Section
            </h2>

            <div>
              <label className="block text-[12px] text-[#A1A1A1]">Eyebrow Label</label>
              <input
                type="text"
                value={state.home?.hero?.eyebrow || ''}
                onChange={(e) =>
                  setState({
                    ...state,
                    home: {
                      ...state.home,
                      hero: { ...state.home.hero, eyebrow: e.target.value },
                    },
                  })
                }
                className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] text-[#A1A1A1]">
                  Headline (White Text)
                </label>
                <input
                  type="text"
                  value={state.home?.hero?.titleStart || ''}
                  onChange={(e) =>
                    setState({
                      ...state,
                      home: {
                        ...state.home,
                        hero: { ...state.home.hero, titleStart: e.target.value },
                      },
                    })
                  }
                  className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                />
              </div>

              <div>
                <label className="block text-[12px] text-[#A1A1A1]">
                  Headline Highlight (Gold Text)
                </label>
                <input
                  type="text"
                  value={state.home?.hero?.titleHighlight || ''}
                  onChange={(e) =>
                    setState({
                      ...state,
                      home: {
                        ...state.home,
                        hero: {
                          ...state.home.hero,
                          titleHighlight: e.target.value,
                        },
                      },
                    })
                  }
                  className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] text-[#A1A1A1]">
                Hero Subheading / Description
              </label>
              <textarea
                rows={3}
                value={state.home?.hero?.description || ''}
                onChange={(e) =>
                  setState({
                    ...state,
                    home: {
                      ...state.home,
                      hero: { ...state.home.hero, description: e.target.value },
                    },
                  })
                }
                className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-[12px] text-[#A1A1A1]">
                  Primary CTA Label
                </label>
                <input
                  type="text"
                  value={state.home?.hero?.primaryCtaText || ''}
                  onChange={(e) =>
                    setState({
                      ...state,
                      home: {
                        ...state.home,
                        hero: {
                          ...state.home.hero,
                          primaryCtaText: e.target.value,
                        },
                      },
                    })
                  }
                  className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                />
              </div>
              <div>
                <label className="block text-[12px] text-[#A1A1A1]">
                  Primary CTA Link
                </label>
                <input
                  type="text"
                  value={state.home?.hero?.primaryCtaLink || ''}
                  onChange={(e) =>
                    setState({
                      ...state,
                      home: {
                        ...state.home,
                        hero: {
                          ...state.home.hero,
                          primaryCtaLink: e.target.value,
                        },
                      },
                    })
                  }
                  className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
                />
              </div>
            </div>
          </div>

          {/* Stats Editor */}
          <div className="border border-white/10 bg-[#111111] p-6 space-y-4">
            <h2 className="font-display text-[16px] font-semibold text-[#F5F5F5] border-b border-white/10 pb-3">
              Homepage Statistics Counter
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(state.home?.stats || []).map((stat, idx) => (
                <div key={idx} className="border border-white/10 bg-[#0B0B0B] p-3.5">
                  <label className="block text-[11px] font-mono text-[#7A7A7A] uppercase">
                    Stat #{idx + 1} Label
                  </label>
                  <input
                    type="text"
                    value={stat.label}
                    onChange={(e) => {
                      const updated = [...state.home.stats];
                      updated[idx].label = e.target.value;
                      setState({
                        ...state,
                        home: { ...state.home, stats: updated },
                      });
                    }}
                    className="mt-1 w-full border border-white/15 bg-[#111111] px-2.5 py-1.5 text-[12.5px] text-[#F5F5F5]"
                  />
                  <label className="block text-[11px] font-mono text-[#7A7A7A] uppercase mt-2">
                    Value
                  </label>
                  <input
                    type="text"
                    value={stat.value}
                    onChange={(e) => {
                      const updated = [...state.home.stats];
                      updated[idx].value = e.target.value;
                      setState({
                        ...state,
                        home: { ...state.home, stats: updated },
                      });
                    }}
                    className="mt-1 w-full border border-white/15 bg-[#111111] px-2.5 py-1.5 text-[12.5px] font-mono font-semibold text-[#F5B942]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* About Editor */}
      {activeSubTab === 'about' && (
        <div className="border border-white/10 bg-[#111111] p-6 space-y-4">
          <h2 className="font-display text-[16px] font-semibold text-[#F5F5F5] border-b border-white/10 pb-3">
            About Page Content
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] text-[#A1A1A1]">Header Title</label>
              <input
                type="text"
                value={state.about?.title || ''}
                onChange={(e) =>
                  setState({
                    ...state,
                    about: { ...state.about, title: e.target.value },
                  })
                }
                className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
              />
            </div>
            <div>
              <label className="block text-[12px] text-[#A1A1A1]">Header Accent</label>
              <input
                type="text"
                value={state.about?.accent || ''}
                onChange={(e) =>
                  setState({
                    ...state,
                    about: { ...state.about, accent: e.target.value },
                  })
                }
                className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] text-[#A1A1A1]">Studio Introduction</label>
            <textarea
              rows={3}
              value={state.about?.intro || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  about: { ...state.about, intro: e.target.value },
                })
              }
              className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
            />
          </div>

          <div>
            <label className="block text-[12px] text-[#A1A1A1]">Brand Story &amp; Origin</label>
            <textarea
              rows={4}
              value={state.about?.story || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  about: { ...state.about, story: e.target.value },
                })
              }
              className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
            />
          </div>

          <div>
            <label className="block text-[12px] text-[#A1A1A1]">Our Mission</label>
            <textarea
              rows={3}
              value={state.about?.mission || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  about: { ...state.about, mission: e.target.value },
                })
              }
              className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
            />
          </div>
        </div>
      )}

      {/* Contact Editor */}
      {activeSubTab === 'contact' && (
        <div className="border border-white/10 bg-[#111111] p-6 space-y-4">
          <h2 className="font-display text-[16px] font-semibold text-[#F5F5F5] border-b border-white/10 pb-3">
            Contact Page Settings &amp; Info
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] text-[#A1A1A1]">Contact Title</label>
              <input
                type="text"
                value={state.contact?.title || ''}
                onChange={(e) =>
                  setState({
                    ...state,
                    contact: { ...state.contact, title: e.target.value },
                  })
                }
                className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
              />
            </div>
            <div>
              <label className="block text-[12px] text-[#A1A1A1]">Contact Accent</label>
              <input
                type="text"
                value={state.contact?.accent || ''}
                onChange={(e) =>
                  setState({
                    ...state,
                    contact: { ...state.contact, accent: e.target.value },
                  })
                }
                className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] text-[#A1A1A1]">Description</label>
            <textarea
              rows={2}
              value={state.contact?.description || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  contact: { ...state.contact, description: e.target.value },
                })
              }
              className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] text-[#A1A1A1]">Phone Display</label>
              <input
                type="text"
                value={state.contact?.phone || ''}
                onChange={(e) =>
                  setState({
                    ...state,
                    contact: { ...state.contact, phone: e.target.value },
                  })
                }
                className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
              />
            </div>
            <div>
              <label className="block text-[12px] text-[#A1A1A1]">Email Address</label>
              <input
                type="email"
                value={state.contact?.email || ''}
                onChange={(e) =>
                  setState({
                    ...state,
                    contact: { ...state.contact, email: e.target.value },
                  })
                }
                className="mt-1 w-full border border-white/15 bg-[#0B0B0B] px-3 py-2 text-[13px] text-[#F5F5F5]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
