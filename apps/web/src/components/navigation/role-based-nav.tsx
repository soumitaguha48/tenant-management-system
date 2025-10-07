"use client";
import Link from "next/link";
import React from "react";

export default function RoleBasedNav({ role, organizationId }: { role: string; organizationId?: string | null }) {
  const common = [
    { to: "/dashboard", label: "Overview" },
  ];

  const superAdmin = [
    { to: "/dashboard/tenants", label: "Tenants" },
    { to: "/dashboard/superadmin/settings", label: "Settings" },
  ];

  const admin = [
    { to: organizationId ? `/dashboard/org/${organizationId}/users` : "/dashboard/users", label: "Users" },
    { to: organizationId ? `/dashboard/org/${organizationId}/api-keys` : "/dashboard/api-keys", label: "API Keys" },
  ];

  const user = [
    { to: "/dashboard/profile", label: "Profile" },
    { to: "/dashboard/nda", label: "NDA" },
  ];

  const items = [
    ...common,
    ...(role === "super_admin" ? superAdmin : []),
    ...(role === "admin" || role === "super_admin" ? admin : []),
    ...(role === "user" ? user : []),
  ];

  return (
    <nav className="flex flex-col gap-2 p-2">
      {items.map((it) => (
        <Link key={it.to} href={it.to as any} className="text-sm">
          {it.label}
        </Link>
      ))}
    </nav>
  );
}
