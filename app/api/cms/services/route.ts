import { NextResponse } from 'next/server';
import { getCmsData } from '@/lib/cms';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await getCmsData();
    const publishedServices = (data.services || [])
      .filter((s) => s.published !== false)
      .sort((a, b) => a.order - b.order)
      .map((s) => ({
        id: s.id,
        number: s.number,
        slug: s.slug,
        title: s.title,
        shortTitle: s.shortTitle,
        description: s.description,
        detailedDescription: s.detailedDescription,
        idealFor: s.idealFor,
        deliverables: s.deliverables,
        ctaLabel: s.ctaLabel,
        contactServiceValue: s.contactServiceValue || s.title,
        iconKey: s.iconKey,
        budgetOptions: (s.budgetOptions || [])
          .filter((b) => b.enabled !== false)
          .sort((a, b) => a.order - b.order)
          .map((b) => b.label),
      }));

    return NextResponse.json({
      ok: true,
      services: publishedServices,
    });
  } catch (error) {
    console.error('[API] /api/cms/services failed:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to load services' },
      { status: 500 }
    );
  }
}
