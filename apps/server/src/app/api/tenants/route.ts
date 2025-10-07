import { NextResponse } from 'next/server';
import { tenantService } from '@/lib/services/tenant-service';
import { createOrganizationSchema } from '@/lib/validations';

export async function GET() {
  const list = await tenantService.list();
  return NextResponse.json({ success: true, data: list });
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = createOrganizationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: 'Invalid input', details: parsed.error.flatten() }, { status: 400 });
  }
  const created = await tenantService.create({ ...parsed.data, createdById: 'system' });
  return NextResponse.json({ success: true, data: created });
}
