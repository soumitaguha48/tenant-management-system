import React from 'react';

async function getTenants() {
  const base = process.env.NEXT_PUBLIC_SERVER_URL ?? '';
  const url = base ? `${base.replace(/\/$/, '')}/api/tenants` : '/api/tenants';
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) return [];
  let json: any;
  try {
    json = await res.json();
  } catch (err) {
    const text = await res.text().catch(() => '<failed to read body>');
    throw new Error(`Expected JSON response from ${url} but received: ${text}`);
  }
  return json.data || [];
}

export default async function TenantsPage() {
  const tenants = await getTenants();

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Tenants</h2>
      <ul className="space-y-2">
        {tenants.map((t: any) => (
          <li key={t.id} className="p-2 border rounded">{t.name} — {t.slug}</li>
        ))}
      </ul>
    </div>
  );
}
