import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Moon, Sun, User as UserIcon } from 'lucide-react';
import { DropdownMenu } from '../components/ui/DropdownMenu';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import type { Role } from '../types';

const roleLabels: Record<Role, string> = {
  superAdmin: 'Super Admin',
  admin: 'Admin',
  employee: 'Employee',
};

function getPageTitle(pathname: string, role?: Role): string {
  if (pathname.startsWith('/dashboard')) return 'Dashboard';
  if (pathname.startsWith('/admins')) return 'Admins';
  if (pathname.startsWith('/employees')) return 'Employees';
  if (pathname.startsWith('/tasks')) {
    return role === 'employee' ? 'My Tasks' : 'Tasks';
  }
  if (pathname.startsWith('/profile')) return 'Profile';
  return 'Talkisam';
}

export interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const title = getPageTitle(location.pathname, user?.role);

  useEffect(() => {
    document.title = `${title} · Talkisam`;
  }, [title]);

  return (
    <header className="h-14 bg-surface border-b border-border px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="md:hidden p-1.5 text-muted hover:text-text border border-border rounded hover:bg-surface-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Menu className="h-4 w-4" />
        </button>
        <span className="text-sm font-semibold text-text truncate">{title}</span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-2 text-muted hover:text-text border border-border rounded hover:bg-surface-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>

        {user ? (
          <DropdownMenu
            align="right"
            trigger={
              <div className="flex items-center gap-2 px-2.5 py-1.5 border border-border rounded bg-surface hover:bg-surface-muted transition-colors cursor-pointer">
                <div className="text-left leading-tight hidden sm:block">
                  <div className="text-xs font-medium text-text max-w-[140px] truncate">
                    {user.name}
                  </div>
                  <div className="text-[11px] text-muted max-w-[140px] truncate">
                    {roleLabels[user.role]}
                  </div>
                </div>
                <span className="sm:hidden text-xs font-medium text-text max-w-[100px] truncate">
                  {user.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-muted shrink-0" />
              </div>
            }
            items={[
              {
                label: `${user.email} (${roleLabels[user.role]})`,
                disabled: true,
                onClick: () => undefined,
              },
              {
                label: 'Profile',
                icon: <UserIcon className="h-4 w-4" />,
                onClick: () => navigate('/profile'),
              },
              {
                label: 'Logout',
                icon: <LogOut className="h-4 w-4" />,
                danger: true,
                onClick: () => {
                  void logout().then(() => navigate('/login', { replace: true }));
                },
              },
            ]}
          />
        ) : null}
      </div>
    </header>
  );
}
