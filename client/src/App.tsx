import { Moon, Sun } from 'lucide-react';
import { useTheme } from './contexts/ThemeContext';

export function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-bg text-text flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-surface border border-border rounded p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Talkisam ERP</h1>
            <p className="text-sm text-muted">
              Design token and theme verification ({theme} mode)
            </p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-surface-muted text-text border border-border rounded hover:opacity-90 transition"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>

        <div className="p-3 bg-surface-muted border border-border rounded text-sm text-muted">
          Neutral surface, 1px border, and semantic status tokens are active.
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="px-3 py-1.5 text-sm font-medium bg-accent text-accent-fg rounded hover:opacity-90 transition"
          >
            Primary Action
          </button>
          <span className="text-xs text-success font-medium px-2 py-1 bg-success/10 rounded">
            Success
          </span>
          <span className="text-xs text-warning font-medium px-2 py-1 bg-warning/10 rounded">
            Warning
          </span>
          <span className="text-xs text-danger font-medium px-2 py-1 bg-danger/10 rounded">
            Danger
          </span>
        </div>
      </div>
    </div>
  );
}

export default App;
