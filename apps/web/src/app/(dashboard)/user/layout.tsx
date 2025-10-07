import RoleBasedNav from '@/components/navigation/role-based-nav';

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const role = 'user';
  return (
    <div className="flex">
      <aside className="w-60 border-r"> <RoleBasedNav role={role} /> </aside>
      <main className="flex-1 p-4">{children}</main>
    </div>
  );
}
