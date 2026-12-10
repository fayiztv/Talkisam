import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../contexts/AuthContext';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const homePath = user?.role === 'employee' ? '/tasks' : '/dashboard';

  useEffect(() => {
    document.title = 'Page not found · Talkisam';
  }, []);

  return (
    <div className="min-h-screen bg-bg text-text flex items-center justify-center p-4">
      <div className="max-w-sm w-full bg-surface border border-border rounded-lg p-6 text-center space-y-4">
        <div className="mx-auto w-10 h-10 rounded bg-surface-muted text-muted flex items-center justify-center border border-border">
          <FileQuestion className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-base font-semibold text-text">Page not found</h1>
          <p className="mt-1 text-xs text-muted">
            The page you are looking for does not exist.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate(user ? homePath : '/login', { replace: true })}
        >
          Go back home
        </Button>
      </div>
    </div>
  );
}
