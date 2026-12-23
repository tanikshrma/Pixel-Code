'use client';

import { useState } from 'react';
import type { CmsPages } from '@/lib/cms';
import {
  BTN_PRIMARY,
  INPUT_CLASS,
  LABEL_CLASS,
  SURFACE_CLASS,
  ToggleSwitch,
} from './AdminPrimitives';

interface AdminPagesProps {
  pages: CmsPages;
  onSavePages: (pages: CmsPages) => Promise<void>;
}

const HOME_SECTION_LABELS: Array<{ key: string; label: string; hint: string }> = [
  { key: 'hero', label: 'Hero banner', hint: 'Main headline, description, and primary buttons' },
  { key: 'stats', label: 'Studio metrics', hint: 'Horizontal highlight numbers under the hero' },
  { key: 'featuredWork', label: 'Featured work', hint: 'Curated showcase projects on the homepage' },
  { key: 'services', label: 'Services overview', hint: 'Summary grid of your six core offerings' },
  { key: 'commitments', label: 'Why work with us', hint: 'Direct collaboration and trust points' },
  { key: 'process', label: 'Working process', hint: 'Four-step project delivery workflow' },
  { key: 'cta', label: 'Bottom call to action', hint: 'Final contact invitation banner' },
];

export default function AdminPages({ pages, onSavePages }: AdminPagesProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'about' | 'contact'>('home');
  const [state, setState] = useState<CmsPages>(pages);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSavePages(state);
    setSaving(false);
  };

  return (
    <div className="mx-auto max-w-[960px] px-5 py-7 sm:px-8 sm:py-8">
      <div className="flex flex-col justify-between gap-4 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.025em] text-[#F4F4F6]">
            Pages
          </h1>
          <p className="mt-1 text-[14px] text-[#9A9AA6]">
            Update headings, studio copy, and visible sections across your site.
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

      {/* Segmented Page Switcher */}
      <div className="mb-6 inline-flex items-center gap-1 rounded-[10px] border border-white/[0.08] bg-[#131317] p-1">
        {(
          [
            { id: 'home', label: 'Home' },
            { id: 'about', label: 'About' },
            { id: 'contact', label: 'Contact' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`h-8 cursor-pointer rounded-[7px] px-4 text-[13px] font-medium transition-colors ${
                active
                  ? 'bg-[#22222C] text-[#F4F4F6]'
                  : 'text-[#9A9AA6] hover:text-[#E4E4EA]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Home Editor */}
      {activeTab === 'home' ? (
        <div className="space-y-6">
          <section className={`${SURFACE_CLASS} space-y-5 p-6`}>
            <div>
              <h2 className="font-display text-[15px] font-semibold text-[#F4F4F6]">
                Hero content
              </h2>
              <p className="mt-0.5 text-[13px] text-[#8E8E9A]">
                First impression shown at the top of the home page.
              </p>
            </div>

            <div>
              <label htmlFor="home-eyebrow" className={LABEL_CLASS}>
                Eyebrow
              </label>
              <input
                id="home-eyebrow"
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
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="home-title-start" className={LABEL_CLASS}>
                  Headline start
                </label>
                <input
                  id="home-title-start"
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
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="home-title-accent" className={LABEL_CLASS}>
                  Headline accent
                </label>
                <input
                  id="home-title-accent"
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
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label htmlFor="home-desc" className={LABEL_CLASS}>
                Description
              </label>
              <textarea
                id="home-desc"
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
                className={`${INPUT_CLASS} resize-y`}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="home-cta-text" className={LABEL_CLASS}>
                  Primary button label
                </label>
                <input
                  id="home-cta-text"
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
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="home-cta-link" className={LABEL_CLASS}>
                  Primary button link
                </label>
                <input
                  id="home-cta-link"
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
                  className={`${INPUT_CLASS} font-mono text-[13px]`}
                />
              </div>
            </div>
          </section>

          {/* Metrics Strip */}
          <section className={`${SURFACE_CLASS} p-6`}>
            <div className="mb-4">
              <h2 className="font-display text-[15px] font-semibold text-[#F4F4F6]">
                Key statistics
              </h2>
              <p className="mt-0.5 text-[13px] text-[#8E8E9A]">
                Numbers displayed in the highlight row.
              </p>
            </div>
            <div className="divide-y divide-white/[0.06] border-y border-white/[0.07]">
              {(state.home?.stats || []).map((stat, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-3 py-3 sm:grid-cols-[1fr_180px]"
                >
                  <input
                    type="text"
                    aria-label={`Stat ${idx + 1} label`}
                    value={stat.label}
                    onChange={(e) => {
                      const updated = [...state.home.stats];
                      updated[idx] = { ...updated[idx], label: e.target.value };
                      setState({
                        ...state,
                        home: { ...state.home, stats: updated },
                      });
                    }}
                    className={INPUT_CLASS}
                  />
                  <input
                    type="text"
                    aria-label={`Stat ${idx + 1} value`}
                    value={stat.value}
                    onChange={(e) => {
                      const updated = [...state.home.stats];
                      updated[idx] = { ...updated[idx], value: e.target.value };
                      setState({
                        ...state,
                        home: { ...state.home, stats: updated },
                      });
                    }}
                    className={`${INPUT_CLASS} font-mono tabular-nums text-[#F5B942]`}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Section Visibility Toggles */}
          <section className={`${SURFACE_CLASS} p-6`}>
            <div className="mb-4">
              <h2 className="font-display text-[15px] font-semibold text-[#F4F4F6]">
                Section visibility
              </h2>
              <p className="mt-0.5 text-[13px] text-[#8E8E9A]">
                Control which sections are displayed on the homepage.
              </p>
            </div>

            <div className="divide-y divide-white/[0.06] border-y border-white/[0.07]">
              {HOME_SECTION_LABELS.map((sec) => {
                const visible =
                  state.home?.sectionsVisibility?.[sec.key] !== false;
                return (
                  <div
                    key={sec.key}
                    className="flex items-center justify-between gap-4 py-3.5"
                  >
                    <div>
                      <div className="text-[13.5px] font-medium text-[#EDEDEF]">
                        {sec.label}
                      </div>
                      <div className="text-[12.5px] text-[#71717A]">
                        {sec.hint}
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={visible}
                      label={`Toggle ${sec.label}`}
                      onChange={(next) =>
                        setState({
                          ...state,
                          home: {
                            ...state.home,
                            sectionsVisibility: {
                              ...(state.home.sectionsVisibility || {}),
                              [sec.key]: next,
                            },
                          },
                        })
                      }
                    />
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      ) : null}

      {/* About Editor */}
      {activeTab === 'about' ? (
        <div className={`${SURFACE_CLASS} space-y-5 p-6`}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="about-title" className={LABEL_CLASS}>
                Title
              </label>
              <input
                id="about-title"
                type="text"
                value={state.about?.title || ''}
                onChange={(e) =>
                  setState({
                    ...state,
                    about: { ...state.about, title: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="about-accent" className={LABEL_CLASS}>
                Accent line
              </label>
              <input
                id="about-accent"
                type="text"
                value={state.about?.accent || ''}
                onChange={(e) =>
                  setState({
                    ...state,
                    about: { ...state.about, accent: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="about-intro" className={LABEL_CLASS}>
              Introduction
            </label>
            <textarea
              id="about-intro"
              rows={3}
              value={state.about?.intro || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  about: { ...state.about, intro: e.target.value },
                })
              }
              className={`${INPUT_CLASS} resize-y`}
            />
          </div>

          <div>
            <label htmlFor="about-story" className={LABEL_CLASS}>
              Studio story
            </label>
            <textarea
              id="about-story"
              rows={4}
              value={state.about?.story || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  about: { ...state.about, story: e.target.value },
                })
              }
              className={`${INPUT_CLASS} resize-y`}
            />
          </div>

          <div>
            <label htmlFor="about-mission" className={LABEL_CLASS}>
              Mission statement
            </label>
            <textarea
              id="about-mission"
              rows={3}
              value={state.about?.mission || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  about: { ...state.about, mission: e.target.value },
                })
              }
              className={`${INPUT_CLASS} resize-y`}
            />
          </div>
        </div>
      ) : null}

      {/* Contact Editor */}
      {activeTab === 'contact' ? (
        <div className={`${SURFACE_CLASS} space-y-5 p-6`}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-title" className={LABEL_CLASS}>
                Title
              </label>
              <input
                id="contact-title"
                type="text"
                value={state.contact?.title || ''}
                onChange={(e) =>
                  setState({
                    ...state,
                    contact: { ...state.contact, title: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="contact-accent" className={LABEL_CLASS}>
                Accent line
              </label>
              <input
                id="contact-accent"
                type="text"
                value={state.contact?.accent || ''}
                onChange={(e) =>
                  setState({
                    ...state,
                    contact: { ...state.contact, accent: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-desc" className={LABEL_CLASS}>
              Description
            </label>
            <textarea
              id="contact-desc"
              rows={3}
              value={state.contact?.description || ''}
              onChange={(e) =>
                setState({
                  ...state,
                  contact: { ...state.contact, description: e.target.value },
                })
              }
              className={`${INPUT_CLASS} resize-y`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-phone" className={LABEL_CLASS}>
                Phone number
              </label>
              <input
                id="contact-phone"
                type="text"
                value={state.contact?.phone || ''}
                onChange={(e) =>
                  setState({
                    ...state,
                    contact: { ...state.contact, phone: e.target.value },
                  })
                }
                className={`${INPUT_CLASS} font-mono tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="contact-email" className={LABEL_CLASS}>
                Email address
              </label>
              <input
                id="contact-email"
                type="email"
                value={state.contact?.email || ''}
                onChange={(e) =>
                  setState({
                    ...state,
                    contact: { ...state.contact, email: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
