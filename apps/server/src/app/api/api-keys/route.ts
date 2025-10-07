import { NextResponse } from 'next/server';
import { apiKeyService } from '@/lib/services/api-key-service';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const orgId = url.searchParams.get('orgId');
  if (!orgId) return NextResponse.json({ success: false, error: 'orgId required' }, { status: 400 });
  const list = await apiKeyService.list(orgId);
  return NextResponse.json({ success: true, data: list });
}

export async function POST(req: Request) {
  const body = await req.json();
  const { orgId, name, description } = body;
  if (!orgId || !name) return NextResponse.json({ success: false, error: 'orgId and name required' }, { status: 400 });
  const created = await apiKeyService.create(orgId, name, description);
  return NextResponse.json({ success: true, data: created });
}

export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  if (!id) return NextResponse.json({ success: false, error: 'id required' }, { status: 400 });
  const res = await apiKeyService.revoke(id);
  return NextResponse.json({ success: true, data: res });
}
