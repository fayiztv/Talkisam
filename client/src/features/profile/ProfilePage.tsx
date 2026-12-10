import { PageHeader } from '../../components/common/PageHeader';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../contexts/AuthContext';
import type { Role } from '../../types';
import { formatDate } from '../../utils/date';

const roleLabels: Record<Role, string> = {
  superAdmin: 'Super Admin',
  admin: 'Admin',
  employee: 'Employee',
};

export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) return null;

  const rows: Array<{ label: string; value: string }> = [
    { label: 'Full name', value: user.name },
    { label: 'Email', value: user.email },
    { label: 'Role', value: roleLabels[user.role] },
    { label: 'Department', value: user.department || '—' },
    { label: 'Phone', value: user.phone || '—' },
  ];

  if (user.role === 'employee') {
    rows.push({
      label: 'Manager',
      value: user.manager?.name ?? '—',
    });
  }

  rows.push({
    label: 'Member since',
    value: formatDate(user.createdAt) || '—',
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Your account details and role assignment."
        actions={
          <Badge variant={user.isActive ? 'success' : 'danger'}>
            {user.isActive ? 'Active' : 'Inactive'}
          </Badge>
        }
      />

      <div className="bg-surface border border-border rounded divide-y divide-border max-w-2xl">
        {rows.map((row) => (
          <div
            key={row.label}
            className="px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4"
          >
            <dt className="text-xs font-medium text-muted sm:w-40 shrink-0">
              {row.label}
            </dt>
            <dd className="text-sm text-text break-words">{row.value}</dd>
          </div>
        ))}
      </div>
    </div>
  );
}
