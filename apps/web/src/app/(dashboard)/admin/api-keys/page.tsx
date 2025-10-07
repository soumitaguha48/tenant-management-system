import React, { useState } from 'react';
import CreateApiKey from '@/components/admin/create-api-key';

async function getApiKeys(orgId: string) {
  const base = process.env.NEXT_PUBLIC_SERVER_URL ?? '';
  const url = base ? `${base.replace(/\/$/, '')}/api/api-keys?orgId=${orgId}` : `/api/api-keys?orgId=${orgId}`;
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

export default async function ApiKeysPage() {
  const orgId = '00000000-0000-0000-0000-000000000000';
  const keys = await getApiKeys(orgId);
  const [createdKey, setCreatedKey] = useState<string | null>(null);

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">API Keys</h2>
      <CreateApiKey orgId={orgId} onCreated={(k) => setCreatedKey(k)} />
      {createdKey && (
        <div className="mt-2 p-2 border bg-green-50">Created key (copy now): <code>{createdKey}</code></div>
      )}
      <ul className="mt-4 space-y-2">
        {keys.map((k: any) => (
          <li key={k.id} className="p-2 border rounded">{k.name} — {k.lastFour} — {k.isActive ? 'active' : 'revoked'}</li>
        ))}
      </ul>
    </div>
  );
}
