import { useEffect, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import {
  CheckSquare,
  LayoutDashboard,
  Shield,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { Role } from '../types';
import { cn } from '../utils/cn';

interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
}

const navByRole: Record<Role, NavItem[]> = {
  superAdmin: [
    {
      label: 'Dashboard',
      to: '/dashboard',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      label: 'Admins',
      to: '/admins',
      icon: <Shield className="h-4 w-4" />,
    },
    {
      label: 'Employees',
      to: '/employees',
      icon: <Users className="h-4 w-4" />,
    },
    {
      label: 'Tasks',
      to: '/tasks',
      icon: <CheckSquare className="h-4 w-4" />,
    },
  ],
  admin: [
    {
      label: 'Dashboard',
      to: '/dashboard',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      label: 'Employees',
      to: '/employees',
      icon: <Users className="h-4 w-4" />,
    },
    {
      label: 'Tasks',
      to: '/tasks',
      icon: <CheckSquare className="h-4 w-4" />,
    },
  ],
  employee: [
    {
      label: 'My Tasks',
      to: '/tasks',
      icon: <CheckSquare className="h-4 w-4" />,
    },
    {
      label: 'Profile',
      to: '/profile',
      icon: <UserIcon className="h-4 w-4" />,
    },
  ],
};

export interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const { user } = useAuth();
  const items = user ? navByRole[user.role] : [];

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onClose]);

  const navContent = (
    <div className="flex flex-col h-full bg-surface border-r border-border w-[240px]">
      <div className="h-14 px-4 flex items-center justify-between border-b border-border shrink-0">
        <span className="text-sm font-semibold tracking-tight text-text">
          Talkisam
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="md:hidden p-1 text-muted hover:text-text rounded hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Primary" className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 px-3 py-2 text-sm rounded-r border-l-2 transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                isActive
                  ? 'border-accent bg-surface-muted text-text font-medium'
                  : 'border-transparent text-muted hover:text-text hover:bg-surface-muted/60'
              )
            }
          >
            <span className="shrink-0">{item.icon}</span>
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block shrink-0">{navContent}</aside>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 flex md:hidden bg-bg/80 backdrop-blur-[1px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              onClose();
            }
          }}
        >
          <aside className="h-full">{navContent}</aside>
        </div>
      ) : null}
    </>
  );
}
