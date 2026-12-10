import { useState } from 'react';
import {
  Edit3,
  FolderOpen,
  Moon,
  MoreHorizontal,
  Plus,
  Sun,
  Trash2,
} from 'lucide-react';
import { useTheme } from './contexts/ThemeContext';
import { useToast } from './contexts/ToastContext';
import { PageHeader } from './components/common/PageHeader';
import { PriorityBadge } from './components/common/PriorityBadge';
import { SearchInput } from './components/common/SearchInput';
import { StatusBadge } from './components/common/StatusBadge';
import { Badge } from './components/ui/Badge';
import { Button } from './components/ui/Button';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { DropdownMenu } from './components/ui/DropdownMenu';
import { EmptyState } from './components/ui/EmptyState';
import { ErrorState } from './components/ui/ErrorState';
import { Field } from './components/ui/Field';
import { Input } from './components/ui/Input';
import { Modal } from './components/ui/Modal';
import { Pagination } from './components/ui/Pagination';
import { Select } from './components/ui/Select';
import { Skeleton, TableSkeleton } from './components/ui/Skeleton';
import { SlideOver } from './components/ui/SlideOver';
import { Spinner } from './components/ui/Spinner';
import { Table, TBody, TD, TH, THead, TR } from './components/ui/Table';
import { Textarea } from './components/ui/Textarea';

export function DevGallery() {
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [slideOpen, setSlideOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="min-h-screen bg-bg text-text p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <PageHeader
          title="UI Primitives Gallery"
          description="Semantic token & component kit inspection (light and dark)."
          actions={
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={toggleTheme}
                leftIcon={
                  theme === 'dark' ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )
                }
              >
                {theme === 'dark' ? 'Light' : 'Dark'}
              </Button>
              <Button
                size="sm"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => toast.success('Sample action triggered')}
              >
                New Item
              </Button>
            </>
          }
        />

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-text">Buttons & Spinners</h2>
          <div className="flex flex-wrap items-center gap-2 p-4 bg-surface border border-border rounded">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
              Small
            </Button>
            <Button loading>Loading</Button>
            <Spinner size="sm" />
            <Spinner size="md" />
            <Spinner size="lg" />
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-text">Badges</h2>
          <div className="flex flex-wrap items-center gap-2 p-4 bg-surface border border-border rounded">
            <Badge>Neutral</Badge>
            <Badge variant="accent">Accent</Badge>
            <Badge variant="info">Info</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="danger">Danger</Badge>
            <StatusBadge status="pending" />
            <StatusBadge status="in_progress" />
            <StatusBadge status="completed" />
            <PriorityBadge priority="low" />
            <PriorityBadge priority="medium" />
            <PriorityBadge priority="high" />
            <PriorityBadge priority="urgent" />
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-text">Form Controls & Search</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-surface border border-border rounded">
            <Field label="Task Title" htmlFor="gal-title" hint="3-120 characters" required>
              <Input id="gal-title" placeholder="Quarterly audit" />
            </Field>
            <Field label="With Error" htmlFor="gal-err" error="Email is required">
              <Input id="gal-err" error placeholder="name@company.com" />
            </Field>
            <Field label="Priority" htmlFor="gal-priority">
              <Select id="gal-priority" defaultValue="medium">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </Field>
            <Field label="Debounced Search" htmlFor="gal-search">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search tasks..."
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Description" htmlFor="gal-desc">
                <Textarea id="gal-desc" placeholder="Add details..." />
              </Field>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-text">
            Overlays, Dropdown & Toasts
          </h2>
          <div className="flex flex-wrap items-center gap-2 p-4 bg-surface border border-border rounded">
            <Button variant="secondary" onClick={() => setModalOpen(true)}>
              Open Modal
            </Button>
            <Button variant="secondary" onClick={() => setSlideOpen(true)}>
              Open SlideOver
            </Button>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Open ConfirmDialog
            </Button>
            <DropdownMenu
              align="left"
              trigger={
                <Button
                  variant="secondary"
                  leftIcon={<MoreHorizontal className="h-4 w-4" />}
                >
                  Actions
                </Button>
              }
              items={[
                {
                  label: 'Edit item',
                  icon: <Edit3 className="h-4 w-4" />,
                  onClick: () => toast.info('Edit clicked'),
                },
                {
                  label: 'Delete item',
                  icon: <Trash2 className="h-4 w-4" />,
                  danger: true,
                  onClick: () => toast.error('Delete clicked'),
                },
              ]}
            />
            <Button variant="ghost" size="sm" onClick={() => toast.success('Saved!')}>
              Success Toast
            </Button>
            <Button variant="ghost" size="sm" onClick={() => toast.error('Failed!')}>
              Error Toast
            </Button>
            <Button variant="ghost" size="sm" onClick={() => toast.info('Heads up')}>
              Info Toast
            </Button>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-text">Table & Pagination</h2>
          <Table>
            <THead>
              <TR className="hover:bg-transparent">
                <TH>Task</TH>
                <TH>Status</TH>
                <TH>Priority</TH>
                <TH>Assignee</TH>
              </TR>
            </THead>
            <TBody>
              <TR>
                <TD className="font-medium">Finalize Q4 payroll</TD>
                <TD>
                  <StatusBadge status="in_progress" />
                </TD>
                <TD>
                  <PriorityBadge priority="high" />
                </TD>
                <TD className="text-muted">A. Rivera</TD>
              </TR>
              <TR>
                <TD className="font-medium">Onboard design intern</TD>
                <TD>
                  <StatusBadge status="completed" />
                </TD>
                <TD>
                  <PriorityBadge priority="low" />
                </TD>
                <TD className="text-muted">M. Chen</TD>
              </TR>
            </TBody>
          </Table>
          <Pagination
            meta={{ page, limit: 10, total: 54, totalPages: 6 }}
            onPageChange={setPage}
          />
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-text">
            Skeleton, EmptyState & ErrorState
          </h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-surface border border-border rounded">
              <Skeleton className="h-9 w-9 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
            <TableSkeleton rows={2} cols={3} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <EmptyState
                icon={<FolderOpen className="h-4 w-4" />}
                title="No tasks yet"
                description="Create a task to start tracking team deliverables."
                action={<Button size="sm">Create task</Button>}
              />
              <ErrorState
                message="Unable to reach the server. Please try again."
                onRetry={() => toast.info('Retrying...')}
              />
            </div>
          </div>
        </section>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Sample Modal"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setModalOpen(false)}>Save</Button>
          </>
        }
      >
        <p className="text-sm text-muted">
          Press Esc or click the backdrop to close this dialog.
        </p>
      </Modal>

      <SlideOver
        open={slideOpen}
        onClose={() => setSlideOpen(false)}
        title="Task Details"
        footer={
          <Button variant="secondary" onClick={() => setSlideOpen(false)}>
            Close
          </Button>
        }
      >
        <p className="text-sm text-muted">
          SlideOver panel content with scroll lock and keyboard Esc support.
        </p>
      </SlideOver>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 500));
          toast.success('Confirmed');
        }}
        title="Delete task?"
        description="This action cannot be undone and removes all activity logs."
        confirmLabel="Delete"
      />
    </div>
  );
}
