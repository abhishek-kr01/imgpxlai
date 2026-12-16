import { ArrowLeft, Download, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import CreditBadge from '../components/shared/CreditBadge';
import Button from '../components/ui/Button';
import IconButton from '../components/ui/IconButton';

export default function EditorLayout({
  title = 'Untitled Image',
  credits = 10,
  toolRail,
  canvas,
  settingsPanel,
  onReset,
  onDownload,
}) {
  return (
    <div className="h-screen flex flex-col bg-primary-bg text-primary-text overflow-hidden">
      {/* Top Toolbar */}
      <header className="h-14 px-4 border-b border-border bg-secondary-bg flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/dashboard">
            <IconButton icon={ArrowLeft} label="Back to dashboard" variant="secondary" size="sm" />
          </Link>
          <span className="text-sm font-medium truncate">{title}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <CreditBadge credits={credits} />
          {onReset && (
            <Button variant="ghost" size="sm" onClick={onReset}>
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </Button>
          )}
          {onDownload && (
            <Button size="sm" onClick={onDownload}>
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Download</span>
            </Button>
          )}
        </div>
      </header>

      {/* 3-Column Editor Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Left Tool Rail */}
        <aside className="lg:w-16 border-b lg:border-b-0 lg:border-r border-border bg-secondary-bg p-2 flex lg:flex-col items-center gap-2 overflow-x-auto shrink-0">
          {toolRail}
        </aside>

        {/* Center Canvas */}
        <main className="flex-1 bg-primary-bg flex items-center justify-center p-4 sm:p-6 overflow-auto min-h-0">
          {canvas}
        </main>

        {/* Right Inspector / Settings Panel */}
        <aside className="lg:w-80 border-t lg:border-t-0 lg:border-l border-border bg-card-bg p-4 overflow-y-auto shrink-0 max-h-72 lg:max-h-none">
          {settingsPanel}
        </aside>
      </div>
    </div>
  );
}
