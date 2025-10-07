"use client";
import React, { useState } from 'react';

export default function CreateApiKey({ orgId, onCreated }: { orgId: string, onCreated: (key: string) => void }) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const base = process.env.NEXT_PUBLIC_SERVER_URL ?? '';
    const url = base ? `${base.replace(/\/$/, '')}/api/api-keys` : '/api/api-keys';
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orgId, name }),
    });
    setLoading(false);
    let json: any;
    try {
      json = await res.json();
    } catch (err) {
      const text = await res.text().catch(() => '<failed to read body>');
      throw new Error(`Expected JSON response from ${url} but received: ${text}`);
    }
    if (json.success) {
      onCreated(json.data.key);
      setName('');
    }
  }

  return (
    <form onSubmit={submit} className="flex gap-2">
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Key name" className="border p-1" />
      <button disabled={loading} className="bg-blue-500 text-white px-2">Create</button>
    </form>
  );
}
