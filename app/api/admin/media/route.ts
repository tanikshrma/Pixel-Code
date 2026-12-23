import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { requireAdminAuth } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {

    const publicImagesDir = path.join(process.cwd(), 'public', 'images');
    const items: Array<{
      name: string;
      path: string;
      size: number;
      extension: string;
    }> = [];

    function scanDir(dir: string, relPath: string) {
      if (!fs.existsSync(dir)) return;
      const files = fs.readdirSync(dir);
      for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          scanDir(fullPath, `${relPath}/${file}`);
        } else if (/\.(jpe?g|png|webp|svg|gif|avif)$/i.test(file)) {
          items.push({
            name: file,
            path: `/images${relPath ? `/${relPath}` : ''}/${file}`.replace('//', '/'),
            size: stat.size,
            extension: path.extname(file).toLowerCase(),
          });
        }
      }
    }

    scanDir(publicImagesDir, '');

    return NextResponse.json({ ok: true, media: items });
  } catch (error) {
    console.error('[AdminMedia] GET error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to list media' }, { status: 500 });
  }
}
