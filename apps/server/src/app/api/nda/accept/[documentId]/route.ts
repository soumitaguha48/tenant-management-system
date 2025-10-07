import { NextResponse } from 'next/server';
import { ndaAcceptance } from '@/db/schema/nda-acceptance';
import { db } from '@/db';

export async function POST(req: Request) {
  const url = new URL(req.url);
  const documentId = url.pathname.split('/').pop();
  const body = await req.json();
  const { orgId, userId, ipAddress, userAgent } = body;
  if (!documentId || !orgId || !userId) return NextResponse.json({ success: false, error: 'missing required fields' }, { status: 400 });
  const res = await db.insert(ndaAcceptance).values({ organizationId: orgId, documentId, userId, acceptedAt: new Date(), ipAddress, userAgent } as any).returning();
  return NextResponse.json({ success: true, data: res });
}
