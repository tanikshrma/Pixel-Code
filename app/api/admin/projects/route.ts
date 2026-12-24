import { NextRequest, NextResponse } from 'next/server';
import { getCmsData, saveCmsData, type CmsProject } from '@/lib/cms';
import { requireAdminAuth } from '@/lib/admin-auth';
import {
  isValidHttpUrlOrEmpty,
  isValidImageSrc,
  normalizeCmsProject,
} from '@/lib/project-schema';
import {
  deleteProjectInFirestoreRest,
  listProjectsFromFirestoreRest,
  upsertProjectInFirestoreRest,
} from '@/lib/firestore-rest';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };
const READ_ONLY_FS_CODES = new Set(['EROFS', 'EACCES', 'EPERM']);

function getErrorCode(err: unknown): string | undefined {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = (err as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

function mergeAdminProjects(
  localProjects: CmsProject[],
  firestoreProjects: CmsProject[]
): CmsProject[] {
  const byKey = new Map<string, CmsProject>();
  localProjects.forEach((p, idx) => {
    const normalized = normalizeCmsProject(p, undefined, idx + 1);
    byKey.set(normalized.id || normalized.slug, normalized);
  });

  firestoreProjects.forEach((p, idx) => {
    const normalized = normalizeCmsProject(p, undefined, idx + 1);
    // Replace matching record by either id or slug so edits align seamlessly
    for (const [key, existing] of byKey.entries()) {
      if (existing.id === normalized.id || existing.slug === normalized.slug) {
        byKey.delete(key);
      }
    }
    byKey.set(normalized.id || normalized.slug, normalized);
  });

  return Array.from(byKey.values()).sort(
    (a, b) => (a.order || 0) - (b.order || 0)
  );
}

export async function GET(req: NextRequest) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const data = await getCmsData();
    const localProjects = (data.projects || []).map((p, idx) =>
      normalizeCmsProject(p, undefined, idx + 1)
    );
    let projects = [...localProjects].sort(
      (a, b) => (a.order || 0) - (b.order || 0)
    );
    let source: 'disk' | 'firestore' = 'disk';

    const firebaseIdToken = req.headers.get('x-firebase-id-token')?.trim() || '';
    if (firebaseIdToken) {
      try {
        const fsProjects = await listProjectsFromFirestoreRest(firebaseIdToken);
        if (fsProjects.length > 0) {
          projects = mergeAdminProjects(localProjects, fsProjects);
          source = 'firestore';
        }
      } catch (fsErr) {
        console.warn('[AdminProjects] Firestore GET fallback to disk:', {
          code: getErrorCode(fsErr) || 'UNKNOWN',
          message: fsErr instanceof Error ? fsErr.message : String(fsErr),
        });
      }
    }

    return NextResponse.json(
      { ok: true, projects, source },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminProjects] GET error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to fetch projects' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json(
      {
        ok: false,
        code: 'UNAUTHORIZED',
        error: 'Your admin session has expired. Please sign in again.',
      },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  let body: Partial<CmsProject>;
  try {
    body = (await req.json()) as Partial<CmsProject>;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: 'INVALID_JSON',
        error: 'Invalid project payload. Please refresh and try again.',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    if (!body.title || !body.title.trim()) {
      return NextResponse.json(
        { ok: false, code: 'VALIDATION_ERROR', error: 'Project title is required.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!isValidHttpUrlOrEmpty(body.liveUrl)) {
      return NextResponse.json(
        {
          ok: false,
          code: 'VALIDATION_ERROR',
          error: 'Live website URL must start with http:// or https://.',
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (typeof body.imageSrc === 'string' && !isValidImageSrc(body.imageSrc)) {
      return NextResponse.json(
        {
          ok: false,
          code: 'VALIDATION_ERROR',
          error: 'Project image URL must be a valid relative path or http(s) URL.',
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const data = await getCmsData();
    const existingList = data.projects || [];
    const newProject = normalizeCmsProject(
      body,
      undefined,
      existingList.length + 1
    );

    if (existingList.some((p) => p.slug === newProject.slug)) {
      newProject.slug = `${newProject.slug}-${Date.now().toString(36).slice(-4)}`;
    }

    data.projects = [...existingList, newProject];

    let diskSaved = false;
    let diskReadOnly = false;
    let diskErrorMessage = '';

    try {
      await saveCmsData(data);
      diskSaved = true;
    } catch (diskErr) {
      const code = getErrorCode(diskErr);
      if (code && READ_ONLY_FS_CODES.has(code)) {
        diskReadOnly = true;
      } else {
        diskErrorMessage =
          diskErr instanceof Error ? diskErr.message : String(diskErr);
        console.error('[AdminProjects] Disk POST save error:', diskErr);
      }
    }

    const firebaseIdToken = req.headers.get('x-firebase-id-token')?.trim() || '';
    let firestoreSaved = false;
    let firestoreErrorCode = '';
    let firestoreErrorMessage = '';

    if (firebaseIdToken) {
      try {
        await upsertProjectInFirestoreRest(newProject, firebaseIdToken);
        firestoreSaved = true;
      } catch (fsErr) {
        firestoreErrorCode = getErrorCode(fsErr) || 'FIRESTORE_WRITE_FAILED';
        firestoreErrorMessage =
          fsErr instanceof Error ? fsErr.message : String(fsErr);
        console.error('[AdminProjects] Firestore POST save error:', {
          code: firestoreErrorCode,
          message: firestoreErrorMessage,
        });
      }
    }

    if (firestoreSaved || diskSaved) {
      const persistence =
        firestoreSaved && diskSaved
          ? 'both'
          : firestoreSaved
            ? 'firestore'
            : 'disk';
      return NextResponse.json(
        {
          ok: true,
          project: newProject,
          persistence,
          message: firestoreSaved
            ? 'Project created and synced to Firestore.'
            : 'Project created.',
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    if (firestoreErrorCode === 'FIRESTORE_PERMISSION_DENIED') {
      return NextResponse.json(
        {
          ok: false,
          code: 'FIRESTORE_PERMISSION_DENIED',
          error:
            'Firestore rejected saving the project. Please publish the updated firestore.rules (including /projects/{projectId}) in Firebase Console.',
        },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    if (firestoreErrorCode === 'FIRESTORE_UNAUTHORIZED') {
      return NextResponse.json(
        {
          ok: false,
          code: 'FIRESTORE_UNAUTHORIZED',
          error:
            'Google Cloud Sync session expired. Please reconnect Google Cloud Sync and try again.',
        },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    if (firestoreErrorMessage) {
      return NextResponse.json(
        {
          ok: false,
          code: firestoreErrorCode || 'FIRESTORE_WRITE_FAILED',
          error: `Could not save project to Firestore: ${firestoreErrorMessage}`,
        },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    if (diskReadOnly && !firebaseIdToken) {
      return NextResponse.json(
        {
          ok: false,
          code: 'CLOUD_SYNC_REQUIRED',
          error:
            'Server storage is read-only in production. Click "Connect Google" above to save projects to Firestore.',
        },
        { status: 422, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        code: 'PROJECT_CREATE_FAILED',
        error: diskErrorMessage || 'Failed to create project.',
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminProjects] POST error:', error);
    return NextResponse.json(
      {
        ok: false,
        code: 'PROJECT_CREATE_ERROR',
        error:
          error instanceof Error ? error.message : 'Failed to create project.',
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(req: NextRequest) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json(
      {
        ok: false,
        code: 'UNAUTHORIZED',
        error: 'Your admin session has expired. Please sign in again.',
      },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  let body: Partial<CmsProject> & { id?: string };
  try {
    body = (await req.json()) as Partial<CmsProject> & { id?: string };
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: 'INVALID_JSON',
        error: 'Invalid project payload. Please refresh and try again.',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    if (!body.id) {
      return NextResponse.json(
        { ok: false, code: 'VALIDATION_ERROR', error: 'Project id is required.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (body.title !== undefined && !body.title.trim()) {
      return NextResponse.json(
        { ok: false, code: 'VALIDATION_ERROR', error: 'Project title cannot be empty.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!isValidHttpUrlOrEmpty(body.liveUrl)) {
      return NextResponse.json(
        {
          ok: false,
          code: 'VALIDATION_ERROR',
          error: 'Live website URL must start with http:// or https://.',
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (typeof body.imageSrc === 'string' && !isValidImageSrc(body.imageSrc)) {
      return NextResponse.json(
        {
          ok: false,
          code: 'VALIDATION_ERROR',
          error: 'Project image URL must be a valid relative path or http(s) URL.',
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const data = await getCmsData();
    const projects = [...(data.projects || [])];
    const index = projects.findIndex(
      (p) => p.id === body.id || p.slug === body.id
    );

    const updatedProject =
      index !== -1
        ? normalizeCmsProject(body, projects[index], projects[index].order || 1)
        : normalizeCmsProject(body, undefined, projects.length + 1);

    if (index !== -1) {
      projects[index] = updatedProject;
    } else {
      projects.push(updatedProject);
    }
    data.projects = projects;

    let diskSaved = false;
    let diskReadOnly = false;
    let diskErrorMessage = '';

    try {
      await saveCmsData(data);
      diskSaved = true;
    } catch (diskErr) {
      const code = getErrorCode(diskErr);
      if (code && READ_ONLY_FS_CODES.has(code)) {
        diskReadOnly = true;
      } else {
        diskErrorMessage =
          diskErr instanceof Error ? diskErr.message : String(diskErr);
        console.error('[AdminProjects] Disk PUT save error:', diskErr);
      }
    }

    const firebaseIdToken = req.headers.get('x-firebase-id-token')?.trim() || '';
    let firestoreSaved = false;
    let firestoreErrorCode = '';
    let firestoreErrorMessage = '';

    if (firebaseIdToken) {
      try {
        await upsertProjectInFirestoreRest(updatedProject, firebaseIdToken);
        firestoreSaved = true;
      } catch (fsErr) {
        firestoreErrorCode = getErrorCode(fsErr) || 'FIRESTORE_WRITE_FAILED';
        firestoreErrorMessage =
          fsErr instanceof Error ? fsErr.message : String(fsErr);
        console.error('[AdminProjects] Firestore PUT save error:', {
          code: firestoreErrorCode,
          message: firestoreErrorMessage,
        });
      }
    }

    if (firestoreSaved || diskSaved) {
      const persistence =
        firestoreSaved && diskSaved
          ? 'both'
          : firestoreSaved
            ? 'firestore'
            : 'disk';
      return NextResponse.json(
        {
          ok: true,
          project: updatedProject,
          persistence,
          message: firestoreSaved
            ? 'Project updated and synced to Firestore.'
            : 'Project updated.',
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    if (firestoreErrorCode === 'FIRESTORE_PERMISSION_DENIED') {
      return NextResponse.json(
        {
          ok: false,
          code: 'FIRESTORE_PERMISSION_DENIED',
          error:
            'Firestore rejected updating the project. Please publish the updated firestore.rules (including /projects/{projectId}) in Firebase Console.',
        },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    if (firestoreErrorCode === 'FIRESTORE_UNAUTHORIZED') {
      return NextResponse.json(
        {
          ok: false,
          code: 'FIRESTORE_UNAUTHORIZED',
          error:
            'Google Cloud Sync session expired. Please reconnect Google Cloud Sync and try again.',
        },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    if (firestoreErrorMessage) {
      return NextResponse.json(
        {
          ok: false,
          code: firestoreErrorCode || 'FIRESTORE_WRITE_FAILED',
          error: `Could not update project in Firestore: ${firestoreErrorMessage}`,
        },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    if (diskReadOnly && !firebaseIdToken) {
      return NextResponse.json(
        {
          ok: false,
          code: 'CLOUD_SYNC_REQUIRED',
          error:
            'Server storage is read-only in production. Click "Connect Google" above to save projects to Firestore.',
        },
        { status: 422, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        code: 'PROJECT_UPDATE_FAILED',
        error: diskErrorMessage || 'Failed to update project.',
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminProjects] PUT error:', error);
    return NextResponse.json(
      {
        ok: false,
        code: 'PROJECT_UPDATE_ERROR',
        error:
          error instanceof Error ? error.message : 'Failed to update project.',
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!requireAdminAuth(req)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const data = await getCmsData();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { ok: false, error: 'Missing project id' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    data.projects = (data.projects || []).filter(
      (p) => p.id !== id && p.slug !== id
    );

    let diskDeleted = false;
    try {
      await saveCmsData(data);
      diskDeleted = true;
    } catch (diskErr) {
      const code = getErrorCode(diskErr);
      if (!code || !READ_ONLY_FS_CODES.has(code)) {
        throw diskErr;
      }
    }

    const firebaseIdToken = req.headers.get('x-firebase-id-token')?.trim() || '';
    let firestoreDeleted = false;
    if (firebaseIdToken) {
      try {
        await deleteProjectInFirestoreRest(id, firebaseIdToken);
        firestoreDeleted = true;
      } catch (fsErr) {
        if (!diskDeleted) {
          return NextResponse.json(
            {
              ok: false,
              error:
                fsErr instanceof Error
                  ? fsErr.message
                  : 'Failed to delete project from Firestore.',
            },
            { status: 502, headers: NO_STORE_HEADERS }
          );
        }
      }
    }

    if (!diskDeleted && !firestoreDeleted) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Server storage is read-only in production. Connect Google Cloud Sync to delete projects in Firestore.',
        },
        { status: 422, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: true, message: 'Project deleted' },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error('[AdminProjects] DELETE error:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to delete project' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
