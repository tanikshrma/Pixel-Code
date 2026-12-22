import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getCmsData, verifyAdminSessionToken } from '@/lib/cms';

export const dynamic = 'force-dynamic';

function checkAuth(req: NextRequest, secret: string): boolean {
  const authHeader = req.headers.get('authorization');
  const cookieToken = req.cookies.get('pxc_admin_token')?.value;
  const token = authHeader?.replace('Bearer ', '') || cookieToken;
  return verifyAdminSessionToken(token, secret);
}

export async function GET(req: NextRequest) {
  try {
    const data = await getCmsData();
    if (!checkAuth(req, data.adminUser.tokenSecret)) {
      return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    }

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
