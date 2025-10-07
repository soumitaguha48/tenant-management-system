import RoleBasedNav from '@/components/navigation/role-based-nav';

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  // In a real app you'd derive role and org from session
  const role = 'super_admin';
  return (
    <div className="flex">
      <aside className="w-60 border-r"> <RoleBasedNav role={role} /> </aside>
      <main className="flex-1 p-4">{children}</main>
    </div>
  );
}
