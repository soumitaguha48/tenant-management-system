import { NextResponse } from 'next/server';
import { userService } from '@/lib/services/user-service';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const orgId = url.searchParams.get('orgId');
  if (!orgId) return NextResponse.json({ success: false, error: 'orgId is required' }, { status: 400 });
  const list = await userService.listByOrganization(orgId);
  return NextResponse.json({ success: true, data: list });
}

export async function POST(req: Request) {
  const body = await req.json();
  const { orgId, email, role } = body;
  if (!orgId || !email || !role) return NextResponse.json({ success: false, error: 'orgId, email, role required' }, { status: 400 });
  const res = await userService.inviteToOrganization(orgId, email, role);
  return NextResponse.json({ success: true, data: res });
}
