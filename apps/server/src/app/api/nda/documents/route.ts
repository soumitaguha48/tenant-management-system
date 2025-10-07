import { NextResponse } from 'next/server';
import { ndaDocument } from '@/db/schema/tenant';
import { db } from '@/db';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: Request) {
  const body = await req.json();
  const { orgId, fileName, originalFileName, fileSize, mimeType, fileHash, storageUrl, uploadedById } = body;
  if (!orgId || !fileName || !originalFileName || !fileSize || !mimeType || !fileHash || !storageUrl || !uploadedById) {
    return NextResponse.json({ success: false, error: 'missing required fields' }, { status: 400 });
  }
  const id = uuidv4();
  const res = await db.insert(ndaDocument).values({ id, organizationId: orgId, fileName, originalFileName, fileSize, mimeType, fileHash, storageUrl, isActive: true, uploadedAt: new Date(), uploadedById } as any).returning();
  return NextResponse.json({ success: true, data: res });
}
