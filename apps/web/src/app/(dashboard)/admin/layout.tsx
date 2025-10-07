import RoleBasedNav from '@/components/navigation/role-based-nav';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const role = 'admin';
  const organizationId = '00000000-0000-0000-0000-000000000000';
  return (
    <div className="flex">
      <aside className="w-60 border-r"> <RoleBasedNav role={role} organizationId={organizationId} /> </aside>
      <main className="flex-1 p-4">{children}</main>
    </div>
  );
}
